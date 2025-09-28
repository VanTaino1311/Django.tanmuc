import csv
from django.core.management.base import BaseCommand
from orders.models import Customer, Product, Order, OrderItem
from django.utils.dateparse import parse_datetime


class Command(BaseCommand):
    help = "Import data from data_ggsheet.csv"

    def add_arguments(self, parser):
        parser.add_argument("--file", type=str, required=True)

    def handle(self, *args, **options):
        file_path = options["file"]
        with open(file_path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)

            count = 0
            for row in reader:
                # Customer
                customer, _ = Customer.objects.get_or_create(
                    ma_kh=row["Mã khách hàng"],
                    defaults={"ten_kh": row["Tên khách hàng"]}
                )

                # Product
                product, _ = Product.objects.get_or_create(
                    ma_hang=row["Mã mặt hàng"],
                    defaults={
                        "ten_hang": row["Tên mặt hàng"],
                        "ma_nhom": row["Mã nhóm hàng"],
                        "ten_nhom": row["Tên nhóm hàng"],
                    }
                )

                # Parse datetime
                dt = parse_datetime(row["Thời gian tạo đơn"])

                # Order
                order, _ = Order.objects.get_or_create(
                    order_id=row["Mã đơn hàng"],
                    defaults={
                        "customer": customer,
                        "ngay": dt.date() if dt else None,   # chỉ lưu ngày
                        "created_at": dt                     # lưu full datetime
                    }
                )

                # OrderItem
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    sl=int(row["SL"]),
                    thanhtien=float(row["Thành tiền"]),
                )

                count += 1

        self.stdout.write(self.style.SUCCESS(f"✅ Import thành công {count} dòng từ {file_path}"))
