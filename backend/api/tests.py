import json
import os
import tempfile
from pathlib import Path
from unittest.mock import patch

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


class ItLaunchpadTests(ApiTestCase):
    def test_it_launchpad_get(self):
        response = self.client.get("/api/it-launchpad")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("summary", data)
        self.assertIn("team_planning", data)
        self.assertIn("tax_benefits", data)
        self.assertIn("sources", data)
        self.assertEqual(data["is_pro"], False)
        self.assertGreater(data["summary"]["recommended_team_size"], 0)

    def test_it_launchpad_post_budget(self):
        payload = {
            "budget": 30000,
            "currency": "USD",
            "district_code": "1726269",
            "runway_months": 6,
            "unlock_code": "KOMPAS-2026",
        }
        response = self.client.post(
            "/api/it-launchpad",
            data=json.dumps(payload),
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["is_pro"], True)
        self.assertIsNotNone(data["cashflow_12m"])
        self.assertEqual(len(data["cashflow_12m"]), 12)
        self.assertGreater(data["team_planning"]["total_team_members"], 0)
        self.assertGreater(len(data["sources"]), 0)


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


class SectorsTests(ApiTestCase):
    def test_sectors_endpoint(self):
        response = self.client.get("/api/sectors")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(
            set(data),
            {"sector_operating", "sector_inactive", "sector_liquidated"},
        )
        self.assertEqual(data["sector_operating"]["siat_id"], 697)
        self.assertEqual(data["sector_inactive"]["siat_id"], 3374)
        self.assertEqual(data["sector_liquidated"]["siat_id"], 3375)
        sections = data["sector_operating"]["sections"]
        self.assertEqual(len(sections), 21)
        self.assertEqual(sections[0]["code"], "A")
        self.assertTrue(sections[0]["name_uz"])
        self.assertTrue(sections[0]["name_ru"])
        total_2026 = sum(s["values"]["2026"] for s in sections)
        self.assertEqual(total_2026, 474899)
        self.assertEqual(data["sector_inactive"]["years"][-1], 2026)
        self.assertEqual(data["sector_liquidated"]["years"][-1], 2025)


class AnalyzeTests(ApiTestCase):
    URL = "/api/analyze"

    def post(self, body):
        return self.client.post(
            self.URL, data=json.dumps(body), content_type="application/json"
        )

    def test_requires_post(self):
        response = self.client.get(self.URL)
        self.assertEqual(response.status_code, 405)
        self.assertEqual(response.json()["code"], "method_not_allowed")

    def test_invalid_inputs(self):
        response = self.post({"query": "kafe", "region_code": "9999"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "unknown_region")

        response = self.post({"query": "kafe", "region_code": "1700"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "unknown_region")

        response = self.post({"query": "x", "region_code": "1726"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "invalid_query")

        response = self.post({"query": "kafe", "region_code": "1726", "unlock_code": 5})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "invalid_unlock_code")

    def test_free_check_without_groq_key(self):
        with patch.dict(os.environ, {"GROQ_API_KEY": ""}, clear=False):
            response = self.post(
                {"query": "Kafe va restoran ochmoqchiman", "region_code": "1726", "lang": "uz"}
            )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["sector"]["code"], "I")
        self.assertEqual(data["sector"]["series"]["sector_operating"]["siat_id"], 697)
        self.assertEqual(data["sector"]["series"]["sector_inactive"]["siat_id"], 3374)
        self.assertEqual(data["sector"]["series"]["sector_liquidated"]["siat_id"], 3375)
        self.assertEqual(data["region"]["code"], "1726")
        self.assertFalse(data["ai"]["available"])
        self.assertEqual(data["ai"]["error"], "not_configured")
        self.assertFalse(data["similarity"]["is_official_statistic"])
        self.assertEqual(data["similarity"]["weights"]["ai"], "unavailable")
        self.assertEqual(data["similarity"]["used"], ["sector", "region"])
        expected = round(
            (data["similarity"]["components"]["sector"] + data["similarity"]["components"]["region"]) / 2
        )
        self.assertEqual(data["similarity"]["score"], expected)
        self.assertFalse(data["unlocked"])
        self.assertIsNone(data["full"])
        self.assertEqual(data["sector_match"]["matched_by"], "keywords")

    def test_unlock_rejects_bad_code_and_missing_ai(self):
        from .ai import AiUnavailable

        with patch.dict(os.environ, {"BK_DEMO_CODE": "KOMPAS-2026"}, clear=False), patch(
            "api.analysis.chat_json", side_effect=AiUnavailable("no key")
        ):
            response = self.post(
                {"query": "kafe", "region_code": "1726", "unlock_code": "WRONG"}
            )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "invalid_unlock_code")

        with patch.dict(os.environ, {"BK_DEMO_CODE": "KOMPAS-2026"}, clear=False), patch(
            "api.analysis.chat_json", side_effect=AiUnavailable("no key")
        ):
            response = self.post(
                {"query": "kafe", "region_code": "1726", "unlock_code": "KOMPAS-2026"}
            )
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["code"], "ai_unavailable")

    def test_full_analysis_with_valid_code(self):
        free_reply = {
            "sector_code": "I",
            "ai_score": 74,
            "summary": "AI qisqacha xulosa.",
        }
        full_reply = {
            "headline": "Yaxshi imkoniyat.",
            "market": "Bozor izohi.",
            "region": "Hudud izohi.",
            "risks": ["Xavf 1", "Xavf 2"],
            "opportunities": ["Imkoniyat 1"],
            "action_plan": ["Qadam 1", "Qadam 2", "Qadam 3"],
            "data_caveats": "Cheklov izohi.",
        }
        calls = []

        def fake_chat(messages, max_tokens=900):
            calls.append(messages)
            if "business_fit_free_check" in messages[1]["content"]:
                return free_reply
            return full_reply

        with patch("api.analysis.chat_json", side_effect=fake_chat), patch.dict(
            os.environ, {"BK_DEMO_CODE": "TEST-CODE"}, clear=False
        ):
            free = self.post({"query": "IT startap", "region_code": "1703", "lang": "en"})
            self.assertEqual(free.status_code, 200)
            fresh = free.json()
            self.assertTrue(fresh["ai"]["available"])
            self.assertEqual(fresh["ai"]["score"], 74)
            self.assertEqual(len(fresh["similarity"]["used"]), 3)
            self.assertEqual(
                fresh["similarity"]["score"],
                round(
                    (
                        fresh["similarity"]["components"]["sector"]
                        + fresh["similarity"]["components"]["region"]
                        + 74
                    )
                    / 3
                ),
            )

            with patch.dict(os.environ, {"BK_DEMO_CODE": "TEST-CODE"}, clear=False):
                unlocked = self.post(
                    {
                        "query": "IT startap",
                        "region_code": "1703",
                        "lang": "en",
                        "unlock_code": "TEST-CODE",
                    }
                )
        self.assertEqual(unlocked.status_code, 200)
        data = unlocked.json()
        self.assertTrue(data["unlocked"])
        self.assertEqual(data["full"], full_reply)
        self.assertEqual(len(calls), 3)
        self.assertIn("697", calls[2][1]["content"])
        self.assertIn("business_full_analytics", calls[2][1]["content"])


class AiParsingTests(SimpleTestCase):
    def test_extract_json_plain_fenced_and_embedded(self):
        from .ai import AiError, _extract_json

        self.assertEqual(_extract_json('{"a": 1}'), {"a": 1})
        self.assertEqual(_extract_json('```json\n{"a": 2}\n```'), {"a": 2})
        self.assertEqual(_extract_json('prefix {"a": 3} suffix'), {"a": 3})
        with self.assertRaises(AiError):
            _extract_json("no json here")
        with self.assertRaises(AiError):
            _extract_json("[1, 2, 3]")
