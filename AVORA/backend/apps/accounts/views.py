
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token

from .models import AccountProfile


@api_view(['POST'])
def register_user(request):

    username = request.data.get('username', '').strip()
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '')
    account_type = request.data.get('account_type', '').lower().strip()

    if not username or not email or not password or not account_type:
        return Response(
            {"error": "All fields are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if account_type not in ['customer', 'business']:
        return Response(
            {"error": "Select a valid account type"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(username) > 150:
        return Response(
            {"error": "Username must be 150 characters or fewer"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(password) < 8:
        return Response(
            {"error": "Password must be at least 8 characters"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        validate_email(email)
    except ValidationError:
        return Response(
            {"error": "Enter a valid email address"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username__iexact=username).exists():
        return Response(
            {"error": "Username already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "Email already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password
    )

    AccountProfile.objects.create(
        user=user,
        account_type=account_type
    )

    return Response(
        {
            "message": "Registration successful",
            "username": user.username,
            "account_type": account_type
        },
        status=status.HTTP_201_CREATED
    )


@api_view(['POST'])
def login_user(request):

    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')

    user = authenticate(
        username=username,
        password=password
    )

    if user is None:
        return Response(
            {"error": "Invalid username or password"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    profile, created = AccountProfile.objects.get_or_create(
        user=user,
        defaults={'account_type': 'customer'}
    )

    token, created = Token.objects.get_or_create(user=user)

    return Response({
        "message": "Login successful",
        "token": token.key,
        "username": user.username,
        "email": user.email,
        "account_type": profile.account_type
    }, status=status.HTTP_200_OK)
