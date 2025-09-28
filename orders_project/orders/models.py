from django.db import models

class Customer(models.Model):
    ma_kh = models.CharField(max_length=20, unique=True)
    ten_kh = models.CharField(max_length=200)

    def __str__(self):
        return f"[{self.ma_kh}] {self.ten_kh}"


class Product(models.Model):
    ma_hang = models.CharField(max_length=20, unique=True)
    ten_hang = models.CharField(max_length=200)
    ma_nhom = models.CharField(max_length=20)
    ten_nhom = models.CharField(max_length=200)

    def __str__(self):
        return f"[{self.ma_hang}] {self.ten_hang}"


class Order(models.Model):
    order_id = models.CharField(max_length=50, unique=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE)
    ngay = models.DateField()
    created_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Order {self.order_id}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    sl = models.PositiveIntegerField()
    thanhtien = models.DecimalField(max_digits=15, decimal_places=2)

# Create your models here.
