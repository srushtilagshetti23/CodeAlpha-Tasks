
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Cart
from apps.products.models import Product


@api_view(['GET', 'POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_list(request):

    # GET: View logged-in user's cart
    if request.method == 'GET':
        cart = Cart.objects.filter(user=request.user)

        data = [
            {
                "id": item.id,
                "product": item.product.name,
                "price": item.product.price,
                "quantity": item.quantity
            }
            for item in cart
        ]

        return Response(data)

    # POST: Add product to cart
    elif request.method == 'POST':
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)

        if not product_id:
            return Response(
                {"error": "Product ID is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not str(quantity).isdigit() or int(quantity) < 1:
            return Response(
                {"error": "Quantity must be at least 1"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            product = Product.objects.get(id=product_id)
        except (Product.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Product not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        item = Cart.objects.create(
            user=request.user,
            product=product,
            quantity=int(quantity)
        )

        return Response(
            {"message": "Added to cart", "id": item.id},
            status=status.HTTP_201_CREATED
        )

    # DELETE: Remove item from logged-in user's cart
    elif request.method == 'DELETE':
        item_id = request.data.get('id')

        if not item_id:
            return Response(
                {"error": "Cart item ID is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        deleted, _ = Cart.objects.filter(
            id=item_id,
            user=request.user
        ).delete()

        if deleted == 0:
            return Response(
                {"error": "Cart item not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({"message": "Cart item deleted"})
