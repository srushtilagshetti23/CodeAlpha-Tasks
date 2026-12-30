
from django.db.models import Avg, Count
from django.shortcuts import get_object_or_404

from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes
)
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Product, Review
from apps.accounts.models import AccountProfile


def is_business_user(user):
    return AccountProfile.objects.filter(
        user=user,
        account_type='business'
    ).exists()


@api_view(['GET'])
@permission_classes([AllowAny])
def product_list(request):

    products = Product.objects.all().order_by('-created_at')
    data = []

    for product in products:
        rating_data = product.reviews.aggregate(
            average=Avg('rating'),
            total=Count('id')
        )

        data.append({
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "price": product.price,
            "image": request.build_absolute_uri(
                product.image.url
            ) if product.image else None,
            "stock": product.stock,
            "available": product.stock > 0,
            "average_rating": round(
                float(rating_data['average'] or 0), 1
            ),
            "review_count": rating_data['total']
        })

    return Response(data)


@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def add_product(request):

    if not is_business_user(request.user):
        return Response(
            {"error": "Only business accounts can add products."},
            status=status.HTTP_403_FORBIDDEN
        )

    name = request.data.get('name', '').strip()
    description = request.data.get('description', '').strip()
    price = request.data.get('price')
    stock = request.data.get('stock', 0)
    image = request.FILES.get('image')

    if not name or price is None:
        return Response(
            {"error": "Product name and price are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        price = float(price)
        stock = int(stock)

        if price <= 0 or stock < 0:
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {"error": "Enter a valid price and stock."},
            status=status.HTTP_400_BAD_REQUEST
        )

    product = Product.objects.create(
        owner=request.user,
        name=name,
        description=description,
        price=price,
        stock=stock,
        image=image
    )

    return Response(
        {
            "message": "Product added successfully.",
            "id": product.id
        },
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def business_products(request):

    if not is_business_user(request.user):
        return Response(
            {"error": "Business account required."},
            status=status.HTTP_403_FORBIDDEN
        )

    products = Product.objects.filter(
        owner=request.user
    ).order_by('-created_at')

    data = []

    for product in products:
        data.append({
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "price": product.price,
            "image": request.build_absolute_uri(
                product.image.url
            ) if product.image else None,
            "stock": product.stock
        })

    return Response(data)


@api_view(['PUT', 'PATCH', 'DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def manage_product(request, product_id):

    if not is_business_user(request.user):
        return Response(
            {"error": "Business account required."},
            status=status.HTTP_403_FORBIDDEN
        )

    product = get_object_or_404(
        Product,
        id=product_id,
        owner=request.user
    )

    if request.method == 'DELETE':
        product.delete()
        return Response(
            {"message": "Product deleted successfully."},
            status=status.HTTP_200_OK
        )

    name = request.data.get('name', product.name).strip()
    description = request.data.get(
        'description', product.description
    ).strip()
    price = request.data.get('price', product.price)
    stock = request.data.get('stock', product.stock)

    try:
        price = float(price)
        stock = int(stock)

        if not name or price <= 0 or stock < 0:
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {"error": "Enter valid product details."},
            status=status.HTTP_400_BAD_REQUEST
        )

    product.name = name
    product.description = description
    product.price = price
    product.stock = stock

    if 'image' in request.FILES:
        product.image = request.FILES['image']

    product.save()

    return Response({
        "message": "Product updated successfully."
    })


@api_view(['GET', 'POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([AllowAny])
def product_reviews(request, product_id):

    product = get_object_or_404(Product, id=product_id)

    if request.method == 'GET':

        reviews = product.reviews.select_related('user').all()

        rating_data = reviews.aggregate(
            average=Avg('rating'),
            total=Count('id')
        )

        breakdown = {}

        for number in range(1, 6):
            breakdown[str(number)] = reviews.filter(
                rating=number
            ).count()

        review_list = []

        for review in reviews:
            review_list.append({
                "id": review.id,
                "username": review.user.username,
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at
            })

        return Response({
            "average_rating": round(
                float(rating_data['average'] or 0), 1
            ),
            "review_count": rating_data['total'],
            "rating_breakdown": breakdown,
            "reviews": review_list
        })

    if not request.user.is_authenticated:
        return Response(
            {"error": "Please login to submit a review."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    rating = request.data.get('rating')
    comment = request.data.get('comment', '').strip()

    try:
        rating = int(rating)

        if rating < 1 or rating > 5:
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {"error": "Rating must be between 1 and 5."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not comment:
        return Response(
            {"error": "Please write a review."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(comment) > 1000:
        return Response(
            {"error": "Review cannot exceed 1000 characters."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if Review.objects.filter(
        product=product,
        user=request.user
    ).exists():
        return Response(
            {"error": "You have already reviewed this product."},
            status=status.HTTP_400_BAD_REQUEST
        )

    review = Review.objects.create(
        product=product,
        user=request.user,
        rating=rating,
        comment=comment
    )

    return Response(
        {
            "message": "Review submitted successfully.",
            "review": {
                "id": review.id,
                "username": review.user.username,
                "rating": review.rating,
                "comment": review.comment,
                "created_at": review.created_at
            }
        },
        status=status.HTTP_201_CREATED
    )
