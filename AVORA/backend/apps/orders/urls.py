
from django.urls import path
from . import views

urlpatterns = [
    path('place/', views.place_order, name='place-order'),
    path('history/', views.order_history, name='order-history'),

    path(
        '<int:order_id>/cancel/',
        views.cancel_order,
        name='cancel-order'
    ),

    path(
        'business/',
        views.business_orders,
        name='business-orders'
    ),

    path(
        'business/<int:order_id>/status/',
        views.update_business_order_status,
        name='update-business-order-status'
    ),
]
