from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),

    path("q1/", views.q1, name="q1"),
    path("q1/data/", views.q1_data, name="q1_data"),

    path("q2/", views.q2, name="q2"),
    path("q2/data/", views.q2_data, name="q2_data"),

    path("q3/", views.q3, name="q3"),
    path("q3/data/", views.q3_data, name="q3_data"),

    path("q4/", views.q4, name="q4"),
    path("q4/data/", views.q4_data, name="q4_data"),

    path("q5/", views.q5, name="q5"),
    path("q5/data/", views.q5_data, name="q5_data"),

    path("q6/", views.q6, name="q6"),
    path("q6/data/", views.q6_data, name="q6_data"),

    path("q7/", views.q7, name="q7"),
    path("q7/data/", views.q7_data, name="q7_data"),

    path("q8/", views.q8, name="q8"),
    path("q8/data/", views.q8_data, name="q8_data"),

    path("q9/", views.q9, name="q9"),
    path("q9/data/", views.q9_data, name="q9_data"),

    path("q10/", views.q10, name="q10"),
    path("q10/data/", views.q10_data, name="q10_data"),

    path("q11/", views.q11, name="q11"),
    path("q11/data/", views.q11_data, name="q11_data"),
    path("q12/", views.q12, name="q12"),
    path("q12/data/", views.q12_data, name="q12_data"),
]
