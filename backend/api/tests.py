import json
import tempfile
from pathlib import Path

from django.conf import settings
from django.test import Client, SimpleTestCase

from .loader import store


class ApiTestCase(SimpleTestCase):
    def setUp(self):
        self.client = Client()


class MetaTests(ApiTestCase):
    def test_meta_shape(self):
        response = self.client.get("/api/meta")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["license"], "CC BY 4.0")
        self.assertEqual(data["snapshot_date"], "2026-12-19")
        self.assertIn("siat.stat.uz", data["source"])
        keys = {s["key"] for s in data["series"]}
        for key in (
            "registered",
            "operating",
            "new",
            "inactive",
            "liquidated",
            "operating_monthly",
            "operating_monthly_with_farms",
        ):
            self.assertIn(key, keys)
        for series in data["series"]:
            for field in ("siat_id", "code", "name_en", "reference", "periods", "url"):
                self.assertIn(field, series)


class RegionsTests(ApiTestCase):
    def test_regions(self):
        response = self.client.get("/api/regions")
        self.assertEqual(response.status_code, 200)
        regions = response.json()
        self.assertEqual(len(regions), 15)
        self.assertEqual(
            regions[0],
            {"code": "1700", "name_en": "Republic of Uzbekistan", "level": "republic"},
        )
        self.assertEqual(
            regions[1],
            {"code": "1703", "name_en": "Andijan region", "level": "region"},
        )
        self.assertEqual({r["level"] for r in regions}, {"republic", "region"})


class RegionAnnualTests(ApiTestCase):
    def test_republic_annual(self):
        response = self.client.get("/api/regions/1700/annual")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["code"], "1700")
        self.assertEqual(data["name_en"], "Republic of Uzbekistan")
        series = data["series"]
        self.assertEqual(
            list(series),
            ["registered", "operating", "inactive", "new", "liquidated"],
        )
        self.assertEqual(series["registered"]["siat_id"], 257)
        self.assertEqual(series["operating"]["siat_id"], 256)
        self.assertEqual(series["inactive"]["siat_id"], 3370)
        self.assertEqual(series["new"]["siat_id"], 259)
        self.assertEqual(series["liquidated"]["siat_id"], 3371)
        self.assertEqual(series["registered"]["reference"], "stock as of 1 January")
        self.assertEqual(series["liquidated"]["reference"], "flow, January-December")

        years = [p["year"] for p in series["registered"]["points"]]
        self.assertEqual(years, sorted(years))
        self.assertEqual(years[0], 2010)
        self.assertEqual(years[-1], 2026)

        registered = {p["year"]: p["value"] for p in series["registered"]["points"]}
        inactive = {p["year"]: p["value"] for p in series["inactive"]["points"]}
        liquidated = {p["year"]: p["value"] for p in series["liquidated"]["points"]}
        self.assertEqual(registered[2023], 627475)
        self.assertEqual(registered[2024], 688345)
        self.assertEqual(inactive[2023], 35104)
        self.assertEqual(inactive[2024], 203321)
        self.assertEqual(liquidated[2024], 37708)
        self.assertEqual(liquidated[2025], 142811)

    def test_region_annual(self):
        response = self.client.get("/api/regions/1703/annual")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["name_en"], "Andijan region")

    def test_every_region_has_all_five_series(self):
        codes = [r["code"] for r in self.client.get("/api/regions").json()]
        self.assertEqual(len(codes), 15)
        for code in codes:
            response = self.client.get(f"/api/regions/{code}/annual")
            self.assertEqual(response.status_code, 200)
            series = response.json()["series"]
            self.assertEqual(
                list(series),
                ["registered", "operating", "inactive", "new", "liquidated"],
            )
            for key, block in series.items():
                self.assertTrue(block["points"], f"{code} {key} has no points")
                for point in block["points"]:
                    self.assertIsInstance(point["year"], int)
                    self.assertTrue(point["value"] is None or isinstance(point["value"], int))

    def test_unknown_code(self):
        response = self.client.get("/api/regions/9999/annual")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "unknown region code"})


class NationalMonthlyTests(ApiTestCase):
    def test_monthly(self):
        response = self.client.get("/api/national/monthly")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(
            data["series"],
            {"operating_excl_farms": 2138, "operating_incl_farms": 2148},
        )
        points = data["points"]
        self.assertEqual(points[0]["month"], "2022-01")
        self.assertEqual(points[0]["as_of"], "2022-01-01")
        self.assertEqual(points[-1]["month"], "2026-12")
        self.assertEqual(points[-1]["as_of"], "2026-12-01")

        by_month = {p["month"]: p for p in points}
        self.assertEqual(by_month["2026-01"]["operating_excl_farms"], 474899)
        self.assertEqual(by_month["2026-08"]["operating_incl_farms"], 601276)
        self.assertEqual(by_month["2026-11"]["operating_excl_farms"], 559291)
        self.assertEqual(by_month["2026-11"]["operating_incl_farms"], 660392)
        self.assertEqual(by_month["2026-11"]["farms_gap"], 101101)
        self.assertEqual(by_month["2026-12"]["operating_excl_farms"], 571716)
        self.assertEqual(by_month["2026-12"]["operating_incl_farms"], 678323)
        self.assertEqual(by_month["2026-12"]["farms_gap"], 106607)
        for point in points:
            self.assertEqual(
                point["farms_gap"],
                point["operating_incl_farms"] - point["operating_excl_farms"],
            )


class RegionDistrictsTests(ApiTestCase):
    def test_default_year_is_latest_operating_year(self):
        response = self.client.get("/api/regions/1703/districts")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["region_code"], "1703")
        self.assertEqual(data["year"], 2026)
        self.assertEqual(
            data["series"], {"operating": 2044, "registered": 2046, "new": 2049}
        )
        districts = data["districts"]
        self.assertTrue(districts)
        self.assertTrue(all(d["soato"].startswith("1703") for d in districts))
        self.assertTrue(all(len(d["soato"]) == 7 for d in districts))
        by_soato = {d["soato"]: d for d in districts}
        andijan_city = by_soato["1703401"]
        self.assertEqual(andijan_city["name_en"], "Andijan city")
        self.assertEqual(andijan_city["name_uz"], "Andijon shahri")
        self.assertEqual(andijan_city["operating"], 6112)
        self.assertEqual(andijan_city["registered"], 10975)
        self.assertIsNone(andijan_city["new"])
        self.assertTrue(all(d["new"] is None for d in districts))

    def test_year_with_new_data(self):
        response = self.client.get("/api/regions/1703/districts?year=2025")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["year"], 2025)
        self.assertTrue(all(d["new"] is not None for d in data["districts"]))

    def test_every_region_default_year(self):
        regions = self.client.get("/api/regions").json()
        region_codes = [r["code"] for r in regions if r["level"] == "region"]
        self.assertEqual(len(region_codes), 14)
        for code in region_codes:
            response = self.client.get(f"/api/regions/{code}/districts")
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(data["year"], 2026)
            self.assertTrue(data["districts"])
            self.assertTrue(all(d["soato"].startswith(code) for d in data["districts"]))

    def test_unknown_code(self):
        response = self.client.get("/api/regions/9999/districts")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "unknown region code"})

    def test_invalid_or_unavailable_year(self):
        response = self.client.get("/api/regions/1703/districts?year=abc")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json(), {"error": "invalid year"})

        response = self.client.get("/api/regions/1703/districts?year=1990")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "no data for this year"})


class ChangelogTests(ApiTestCase):
    def test_changelog_passthrough(self):
        source = json.loads(
            (Path(settings.DATA_DIR) / "definition-log.json").read_text(encoding="utf-8")
        )
        response = self.client.get("/api/changelog")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), source)
        self.assertEqual(list(response.json()), list(source))
        ids = [e["id"] for e in response.json()["entries"]]
        self.assertIn("BK-001", ids)
        self.assertIn("BK-004", ids)
        valid_status = {"confirmed", "reported", "observed", "data-quality"}
        for entry in response.json()["entries"]:
            self.assertIn(entry["status"], valid_status)


class ReportedFiguresTests(ApiTestCase):
    def test_missing_file_returns_404(self):
        # Claude R commits data/reported-figures.json; until then the endpoint says so.
        if (Path(settings.DATA_DIR) / "reported-figures.json").exists():
            self.skipTest("reported-figures.json already in data/")
        response = self.client.get("/api/reported-figures")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"error": "reported figures not yet available"})

    def test_file_served_as_is(self):
        figures = [
            {
                "value": 474899,
                "as_of": "2026-01-01",
                "outlet": "IntelliNews",
                "url": "https://example.invalid/a",
                "matched_series": 2138,
                "match_note": "operating, excluding farms and dehkan farms",
                "definition_stated_in_article": False,
            }
        ]
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            (tmp_path / "siat").mkdir()
            for name in (
                "catalog.json",
                "enterprise_counts_regional_annual.csv",
                "operating_monthly_national.csv",
                "districts_annual.csv",
            ):
                src = Path(settings.DATA_DIR) / "siat" / name
                (tmp_path / "siat" / name).write_bytes(src.read_bytes())
            (tmp_path / "definition-log.json").write_bytes(
                (Path(settings.DATA_DIR) / "definition-log.json").read_bytes()
            )
            (tmp_path / "reported-figures.json").write_text(
                json.dumps(figures), encoding="utf-8"
            )
            try:
                store.load(tmp_path)
                response = self.client.get("/api/reported-figures")
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json(), figures)
            finally:
                store.load(settings.DATA_DIR)
