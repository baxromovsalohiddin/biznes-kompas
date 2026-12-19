"""Write one real API response per endpoint into backend/fixtures/.

Usage: python backend/manage.py generate_fixtures
"""
import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.test import Client

FIXTURES = [
    ("meta.json", "/api/meta"),
    ("regions.json", "/api/regions"),
    ("region_annual_1700.json", "/api/regions/1700/annual"),
    ("national_monthly.json", "/api/national/monthly"),
    ("region_districts_1703_2026.json", "/api/regions/1703/districts?year=2026"),
    ("changelog.json", "/api/changelog"),
    ("reported_figures.json", "/api/reported-figures"),
    ("sectors.json", "/api/sectors"),
]


class Command(BaseCommand):
    help = "Write one real response per API endpoint into backend/fixtures/"

    def handle(self, *args, **options):
        out_dir = Path(settings.BASE_DIR) / "fixtures"
        out_dir.mkdir(parents=True, exist_ok=True)
        client = Client()
        for filename, url in FIXTURES:
            response = client.get(url)
            if response.status_code != 200:
                self.stderr.write(
                    f"SKIP {filename}: {url} returned {response.status_code} "
                    f"({response.content.decode()})"
                )
                continue
            data = json.loads(response.content)
            (out_dir / filename).write_text(
                json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
            )
            self.stdout.write(f"wrote {filename} ({url})")
