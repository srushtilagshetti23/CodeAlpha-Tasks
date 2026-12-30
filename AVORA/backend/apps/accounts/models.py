from django.db import models

# Create your models here.

from django.db import models
from django.contrib.auth.models import User


class AccountProfile(models.Model):

    ACCOUNT_TYPES = [
        ('customer', 'Customer'),
        ('business', 'Business'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='account_profile'
    )

    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPES,
        default='customer'
    )

    def __str__(self):
        return f"{self.user.username} - {self.account_type}"
