from django.shortcuts import render
from django.http import JsonResponse
from django.db.models import Sum, Count
from .models import OrderItem, Order
from django.db.models.functions import ExtractHour, ExtractMonth


def index(request):
    return render(request, "index.html")


# Q1
def q1(request):
    return render(request, "q1.html")

def q1_data(request):
    data = (
        OrderItem.objects
        .values("product__ma_hang", "product__ten_hang", "product__ma_nhom", "product__ten_nhom")
        .annotate(sl=Sum("sl"), thanhtien=Sum("thanhtien"))
        .order_by("-thanhtien")
    )
    return JsonResponse(list(data), safe=False)


# Q2
def q2(request):
    return render(request, "q2.html")

def q2_data(request):
    data = (
        OrderItem.objects
        .values("product__ma_nhom", "product__ten_nhom")
        .annotate(sumSL=Sum("sl"), sumTien=Sum("thanhtien"))
        .order_by("-sumTien")
    )
    return JsonResponse(list(data), safe=False)


# Q3
def q3(request):
    return render(request, "q3.html")

def q3_data(request):
    data = (
        OrderItem.objects
        .values("order__ngay")
        .annotate(sl=Sum("sl"), thanhtien=Sum("thanhtien"))
        .order_by("order__ngay")
    )
    return JsonResponse(list(data), safe=False)


# Q4
def q4(request):
    return render(request, "q4.html")

def q4_data(request):
    qs = (
        OrderItem.objects
        .values("order__ngay")
        .annotate(sumSL=Sum("sl"), sumTien=Sum("thanhtien"))
    )

    weekday_data = {}
    for row in qs:
        wd = row["order__ngay"].weekday()   # 0=Mon..6=Sun
        wd = (wd + 1) % 7                   # đổi thành JS convention (0=Sun..6=Sat)
        if wd not in weekday_data:
            weekday_data[wd] = {"sumSL": 0, "sumTien": 0, "days": set()}
        weekday_data[wd]["sumSL"] += row["sumSL"]
        weekday_data[wd]["sumTien"] += row["sumTien"]
        weekday_data[wd]["days"].add(row["order__ngay"])

    result = []
    for wd, v in weekday_data.items():
        day_count = len(v["days"])
        result.append({
            "weekday": wd,
            "avgSL": v["sumSL"] / day_count if day_count else 0,
            "avgTien": v["sumTien"] / day_count if day_count else 0,
        })
    return JsonResponse(result, safe=False)


# Q5
def q5(request):
    return render(request, "q5.html")

def q5_data(request):
    qs = (
        OrderItem.objects
        .values("order__ngay")
        .annotate(sumSL=Sum("sl"), sumTien=Sum("thanhtien"))
    )

    day_data = {}
    for row in qs:
        ngay = row.get("order__ngay")
        if not ngay:
            continue
        day = ngay.day
        if day not in day_data:
            day_data[day] = {"sumSL": 0.0, "sumTien": 0.0, "dates": set()}
        day_data[day]["sumSL"] += float(row.get("sumSL") or 0)
        day_data[day]["sumTien"] += float(row.get("sumTien") or 0)
        day_data[day]["dates"].add(str(ngay))

    result = []
    for d, v in day_data.items():
        days_count = len(v["dates"]) or 1
        result.append({
            "day": d,
            "avgSL": v["sumSL"] / days_count,
            "avgTien": v["sumTien"] / days_count
        })

    result.sort(key=lambda x: x["day"])
    return JsonResponse(result, safe=False)


# Q6
def q6(request):
    return render(request, "q6.html")

def q6_data(request):
    data = (
        OrderItem.objects
        .filter(order__created_at__isnull=False)
        .annotate(hour=ExtractHour("order__created_at"))
        .values("hour")
        .annotate(
            sumSL=Sum("sl"),
            sumTien=Sum("thanhtien"),
            day_count=Count("order__created_at__date", distinct=True),
        )
        .order_by("hour")
    )

    result = []
    for row in data:
        day_count = row["day_count"] or 1
        result.append({
            "hour": row["hour"],
            "khunggio": f"{row['hour']:02d}:00-{row['hour']:02d}:59",
            "avgSL": row["sumSL"] / day_count,
            "avgDoanhThu": row["sumTien"] / day_count,
        })
    return JsonResponse(result, safe=False)


# Q7
def q7(request):
    return render(request, "q7.html")

def q7_data(request):
    total_orders = Order.objects.values("order_id").distinct().count()
    data = (
        OrderItem.objects
        .values("product__ma_nhom", "product__ten_nhom")
        .annotate(soDonBan=Count("order__order_id", distinct=True))
    )

    result = []
    for row in data:
        nhom = f"[{row['product__ma_nhom']}] {row['product__ten_nhom']}"
        xacsuat = round(row["soDonBan"] / total_orders * 100, 1) if total_orders else 0
        result.append({"nhom": nhom, "soDonBan": row["soDonBan"], "xacsuat": xacsuat})
    return JsonResponse(result, safe=False)


# Q8
def q8(request):
    return render(request, "q8.html")

def q8_data(request):
    total_by_month = (
        Order.objects
        .annotate(month=ExtractMonth("ngay"))
        .values("month")
        .annotate(total=Count("order_id", distinct=True))
    )
    total_map = {row["month"]: row["total"] for row in total_by_month}

    data = (
        OrderItem.objects
        .annotate(month=ExtractMonth("order__ngay"))
        .values("month", "product__ma_nhom", "product__ten_nhom")
        .annotate(soDonBan=Count("order__order_id", distinct=True))
    )

    month_names = [
        "Tháng 01","Tháng 02","Tháng 03","Tháng 04","Tháng 05","Tháng 06",
        "Tháng 07","Tháng 08","Tháng 09","Tháng 10","Tháng 11","Tháng 12"
    ]

    result = []
    for row in data:
        month = row["month"]
        nhom = f"[{row['product__ma_nhom']}] {row['product__ten_nhom']}"
        total = total_map.get(month, 1)
        xacsuat = round(row["soDonBan"] / total * 100, 1) if total else 0
        result.append({
            "month": month,
            "thang": month_names[month-1],
            "nhom": nhom,
            "soDonBan": row["soDonBan"],
            "xacsuat": xacsuat,
        })
    return JsonResponse(result, safe=False)


# Q9
def q9(request):
    return render(request, "q9.html")

def q9_data(request):
    orders_by_group = (
        OrderItem.objects
        .values("product__ma_nhom", "product__ten_nhom")
        .annotate(total=Count("order__order_id", distinct=True))
    )
    total_map = {
        f"[{row['product__ma_nhom']}] {row['product__ten_nhom']}": row["total"]
        for row in orders_by_group
    }

    orders_by_item = (
        OrderItem.objects
        .values("product__ma_nhom", "product__ten_nhom", "product__ma_hang", "product__ten_hang")
        .annotate(soDon=Count("order__order_id", distinct=True))
    )

    result = []
    for row in orders_by_item:
        nhom = f"[{row['product__ma_nhom']}] {row['product__ten_nhom']}"
        hang = f"[{row['product__ma_hang']}] {row['product__ten_hang']}"
        total = total_map.get(nhom, 1)
        xacsuat = row["soDon"] / total * 100 if total else 0
        result.append({"nhom": nhom, "hang": hang, "soDon": row["soDon"], "xacsuat": round(xacsuat, 1)})
    return JsonResponse(result, safe=False)


# Q10
def q10(request):
    return render(request, "q10.html")

def q10_data(request):
    rows = (
        OrderItem.objects
        .select_related("order", "product")
        .values(
            "order__order_id",
            "product__ma_nhom", "product__ten_nhom",
            "product__ma_hang", "product__ten_hang",
            "order__created_at",
        )
    )

    data = []
    for r in rows:
        data.append({
            "maDon": r["order__order_id"],
            "maNhom": r["product__ma_nhom"],
            "tenNhom": r["product__ten_nhom"],
            "maHang": r["product__ma_hang"],
            "tenHang": r["product__ten_hang"],
            "date": r["order__created_at"].strftime("%Y-%m-%d %H:%M:%S") if r["order__created_at"] else None
        })
    return JsonResponse(data, safe=False)


# Q11
def q11(request):
    return render(request, "q11.html")

def q11_data(request):
    purchases = (
        Order.objects
        .values("customer__ma_kh")
        .annotate(lan_mua=Count("order_id", distinct=True))
    )

    distribution = {}
    for p in purchases:
        lan = p["lan_mua"]
        distribution[lan] = distribution.get(lan, 0) + 1

    result = [{"lan_mua": lan, "so_khach": count} for lan, count in sorted(distribution.items())]
    return JsonResponse(result, safe=False)


# Q12
def q12(request):
    return render(request, "q12.html")

def q12_data(request):
    data = (
        OrderItem.objects
        .values("order__customer__ma_kh")
        .annotate(tong=Sum("thanhtien"))
        .order_by("order__customer__ma_kh")
    )

    result = [
        {"maKH": row["order__customer__ma_kh"], "tong": float(row["tong"] or 0)}
        for row in data
    ]
    return JsonResponse(result, safe=False)
