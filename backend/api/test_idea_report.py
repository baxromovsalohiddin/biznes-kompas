from django.test import SimpleTestCase

from .idea_report import TAGS, build_report, parse_idea


class IdeaReportTests(SimpleTestCase):
    def test_parse(self):
        self.assertEqual(parse_idea("coffee shop in Chilanzar"), {"type": "cafe", "district": "1726294", "matched_terms": ["coffee"]})
        self.assertEqual(parse_idea("Chilonzor tumanida sartaroshxona")["type"], "beauty")
        self.assertEqual(parse_idea("аптека в Юнусабаде")["district"], "1726266")

    def test_every_item_tagged_and_unknowns_empty(self):
        r = build_report("coffee shop in Chilanzar")
        self.assertEqual(r["status"], "ok")
        ids = [s["id"] for s in r["sections"]]
        for want in ("district", "rivals", "rent", "utilities", "staff", "budget", "tax", "registration", "licences", "support", "next", "warnings"):
            self.assertIn(want, ids)
        for s in r["sections"]:
            for i in s["items"]:
                self.assertIn(i["tag"], TAGS)
                if i["tag"] == "unknown":
                    self.assertIsNone(i["value"], i["label"]) if i["label"] != "Conflict in the rules" else None
        self.assertFalse(r["headline"]["startup_complete"])
        self.assertFalse(r["headline"]["monthly_includes_utilities"])

    def test_user_inputs_flow_into_budget(self):
        r = build_report("cafe", "cafe", "1726287", {"area_m2": 80, "rent_usd_m2": 20, "usd_to_soum": 12000, "kwh": 1000,
                                                    "fit_out": 1e8, "equipment": 1e8, "initial_stock": 1e7, "reserve_months": 2,
                                                    "monthly_revenue": 1e8, "gross_margin": 0.6, "cash": 5e8})
        rent = next(i for s in r["sections"] if s["id"] == "rent" for i in s["items"] if i["label"] == "Rent per month")
        self.assertEqual(rent["value"], 80 * 20 * 12000)
        self.assertTrue(r["headline"]["startup_complete"])
        self.assertTrue(r["headline"]["monthly_includes_utilities"])
        self.assertIsNotNone(r["headline"]["break_even"])

    def test_needs_type_or_district(self):
        self.assertEqual(build_report("something odd")["status"], "need_type")
        self.assertEqual(build_report("grocery")["status"], "need_district")

    def test_api(self):
        res = self.client.post("/api/idea/report", {"query": "Barbershop in Yunusabad"}, content_type="application/json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["type"]["key"], "beauty")
        bad = self.client.post("/api/idea/report", {"query": "cafe in Chilanzar", "inputs": {"area_m2": -1}}, content_type="application/json")
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(self.client.get("/api/idea/options").status_code, 200)


class IdeaReportLanguageTests(SimpleTestCase):
    def test_uz_and_ru(self):
        for lang, title in (("uz", "Ijara"), ("ru", "Аренда")):
            r = build_report("coffee shop in Chilanzar", lang=lang)
            self.assertEqual(r["lang"], lang)
            self.assertIn(title, [s["title"] for s in r["sections"]])
            rent = next(s for s in r["sections"] if s["id"] == "rent")
            self.assertNotIn("Rent per month", [i["label"] for i in rent["items"]])
        en = build_report("coffee shop in Chilanzar")
        ru = build_report("кофейня в Чиланзаре", lang="ru")
        # numbers do not change with language
        self.assertEqual(en["headline"], ru["headline"])
