
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from django.db import transaction
from decimal import Decimal

from apps.cart.models import Cart
from apps.accounts.models import AccountProfile
from .models import Order, OrderItem


def is_business_user(user):
    try:
        return user.account_profile.account_type == 'business'
    except AccountProfile.DoesNotExist:
        return False


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def place_order(request):

    full_name = request.data.get('full_name', '').strip()
    address = request.data.get('address', '').strip()
    phone = request.data.get('phone', '').strip()

    if not full_name or not address or not phone:
        return Response(
            {"error": "All delivery details are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    payment_method = request.data.get('payment_method', 'COD')

    if payment_method != 'COD':
        return Response(
            {"error": "Only Cash on Delivery is available"},
            status=status.HTTP_400_BAD_REQUEST
        )

    with transaction.atomic():

        cart_items = list(
            Cart.objects.filter(user=request.user)
            .select_related('product')
            .select_for_update()
        )

        if not cart_items:
            return Response(
                {"error": "Your cart is empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in cart_items:
            if item.quantity > item.product.stock:
                return Response(
                    {"error": f"Insufficient stock for {item.product.name}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        total_amount = sum(
            (
                item.product.price * item.quantity
                for item in cart_items
            ),
            Decimal('0.00')
        )

        order = Order.objects.create(
            user=request.user,
            full_name=full_name,
            address=address,
            phone=phone,
            total_amount=total_amount,
            payment_method='COD'
        )

        for item in cart_items:

            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )

            item.product.stock -= item.quantity
            item.product.save(update_fields=['stock'])

        Cart.objects.filter(user=request.user).delete()

    return Response(
        {
            "message": "Order placed successfully",
            "order_id": order.id,
            "total_amount": str(total_amount),
            "payment_method": order.payment_method,
            "status": order.status
        },
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_history(request):

    orders = (
        Order.objects.filter(user=request.user)
        .order_by('-created_at')
        .prefetch_related('items__product')
    )

    data = []

    for order in orders:

        items = []

        for item in order.items.all():
            items.append({
                "product": item.product.name,
                "quantity": item.quantity,
                "price": str(item.price)
            })

        data.append({
            "order_id": order.id,
            "full_name": order.full_name,
            "address": order.address,
            "phone": order.phone,
            "total_amount": str(order.total_amount),
            "payment_method": order.payment_method,
            "status": order.status,
            "created_at": order.created_at,
            "items": items
        })

    return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, order_id):

    with transaction.atomic():

        try:
            order = Order.objects.select_for_update().get(
                id=order_id,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        if order.status not in ['Pending', 'Processing']:
            return Response(
                {"error": "This order can no longer be cancelled"},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in order.items.select_related('product').all():
            item.product.stock += item.quantity
            item.product.save(update_fields=['stock'])

        order.status = 'Cancelled'
        order.save(update_fields=['status'])

    return Response({
        "message": "Order cancelled successfully",
        "order_id": order.id,
        "status": order.status
    })


# BUSINESS ORDERS

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def business_orders(request):

    if not is_business_user(request.user):
        return Response(
            {"error": "Only business accounts can view these orders."},
            status=status.HTTP_403_FORBIDDEN
        )

    orders = (
        Order.objects.filter(items__product__owner=request.user)
        .distinct()
        .order_by('-created_at')
        .prefetch_related('items__product')
    )

    data = []

    for order in orders:

        business_items = order.items.filter(
            product__owner=request.user
        ).select_related('product')

        items = []

        for item in business_items:
            items.append({
                "product_id": item.product.id,
                "product": item.product.name,
                "quantity": item.quantity,
                "price": str(item.price),
                "subtotal": str(item.price * item.quantity)
            })

        data.append({
            "order_id": order.id,
            "customer": order.full_name,
            "address": order.address,
            "phone": order.phone,
            "total_amount": str(order.total_amount),
            "payment_method": order.payment_method,
            "status": order.status,
            "created_at": order.created_at,
            "items": items
        })

    return Response(data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_business_order_status(request, order_id):

    if not is_business_user(request.user):
        return Response(
            {"error": "Only business accounts can update order status."},
            status=status.HTTP_403_FORBIDDEN
        )

    new_status = request.data.get('status')

    allowed_statuses = [
        'Pending',
        'Processing',
        'Shipped',
        'Delivered'
    ]

    if new_status not in allowed_statuses:
        return Response(
            {"error": "Invalid order status."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        order = Order.objects.get(
            id=order_id,
            items__product__owner=request.user
        )
    except Order.DoesNotExist:
        return Response(
            {"error": "Order not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    if order.status == 'Cancelled':
        return Response(
            {"error": "Cancelled orders cannot be updated."},
            status=status.HTTP_400_BAD_REQUEST
        )

    order.status = new_status
    order.save(update_fields=['status'])

    return Response({
        "message": "Order status updated successfully.",
        "order_id": order.id,
        "status": order.status
    })
