from django.urls import path

from . import views

urlpatterns = [
    path("meta", views.meta, name="meta"),
    path("regions", views.regions, name="regions"),
    path("regions/<str:code>/annual", views.region_annual, name="region-annual"),
    path("regions/<str:code>/districts", views.region_districts, name="region-districts"),
    path("national/monthly", views.national_monthly, name="national-monthly"),
    path("changelog", views.changelog, name="changelog"),
    path("reported-figures", views.reported_figures, name="reported-figures"),
    path("sectors", views.sectors, name="sectors"),
    path("analyze", views.analyze_view, name="analyze"),
]
