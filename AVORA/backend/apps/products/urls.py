
from django.urls import path
from . import views

urlpatterns = [
    # Customer product listing
    path('', views.product_list, name='product-list'),

    # Business product management
    path('add/', views.add_product, name='add-product'),
    path('my-products/', views.business_products, name='business-products'),
    path(
        '<int:product_id>/manage/',
        views.manage_product,
        name='manage-product'
    ),

    # Customer reviews
    path(
        '<int:product_id>/reviews/',
        views.product_reviews,
        name='product-reviews'
    ),
]
