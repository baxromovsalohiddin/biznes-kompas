from django.urls import path

from . import views, planner

urlpatterns = [
    path("idea/options", views.idea_options, name="idea-options"),
    path("idea/report", views.idea_report_view, name="idea-report"),
    path("idea/benefits", views.idea_benefits_view, name="idea-benefits"),
    path("idea/compare", views.idea_compare_view, name="idea-compare"),
    path("it-plan", planner.plan, name="it-plan"),
    path("meta", views.meta, name="meta"),
    path("regions", views.regions, name="regions"),
    path("regions/<str:code>/annual", views.region_annual, name="region-annual"),
    path("regions/<str:code>/districts", views.region_districts, name="region-districts"),
    path("national/monthly", views.national_monthly, name="national-monthly"),
    path("changelog", views.changelog, name="changelog"),
    path("reported-figures", views.reported_figures, name="reported-figures"),
    path("sectors", views.sectors, name="sectors"),
    path("analyze", views.analyze_view, name="analyze"),
    path("it-launchpad", views.it_launchpad_view, name="it-launchpad"),
]
