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
        for want in ("district", "nearby", "rent", "utilities", "staff", "budget", "tax", "registration", "licences", "support", "next"):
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
            self.assertNotIn("Rent per month at the average rate", [i["label"] for i in rent["items"]])
        en = build_report("coffee shop in Chilanzar")
        ru = build_report("кофейня в Чиланзаре", lang="ru")
        # numbers do not change with language
        self.assertEqual(en["headline"], ru["headline"])


class RentInputTests(SimpleTestCase):
    def test_average_when_skipped_and_exact_when_given(self):
        r = build_report("cafe in Yakkasaray")
        self.assertEqual(r["headline"]["rent_basis"], "average_district")
        rent = next(s for s in r["sections"] if s["id"] == "rent")
        self.assertTrue(any(i.get("average") for i in rent["items"]))
        self.assertEqual(build_report("cafe in Chilanzar")["headline"]["rent_basis"], "average_city")
        r2 = build_report("cafe in Chilanzar", raw_inputs={"rent_month": 9_000_000})
        self.assertEqual(r2["headline"]["rent_basis"], "user_total")
        self.assertEqual(r2["headline"]["rent_month"], 9_000_000)


class CompareTests(SimpleTestCase):
    def test_compare_all_districts(self):
        res = self.client.post("/api/idea/compare", {"type": "cafe"}, content_type="application/json")
        self.assertEqual(res.status_code, 200)
        rows = res.json()["rows"]
        self.assertEqual(len(rows), 12)
        yak = next(r for r in rows if r["code"] == "1726287")
        self.assertEqual(yak["rent_basis"], "average_district")
        self.assertEqual(self.client.post("/api/idea/compare", {"type": "nope"}, content_type="application/json").status_code, 400)

    def test_support_items_say_who_and_where(self):
        r = build_report("cafe", "cafe", "1726294")
        sup = next(s for s in r["sections"] if s["id"] == "support")
        self.assertGreater(len(sup["items"]), 10)
        for i in sup["items"]:
            self.assertIn(i["kind"], ("tax", "loan", "guarantee", "interest", "grant", "space", "rules", "obligation", "info", "other"))
            self.assertTrue(i["where"])
            self.assertTrue(i["types"])
            self.assertTrue(i.get("url"), i["label"])
        self.assertTrue(any(i["label"] == "Catering VAT refund" for i in sup["items"]))

    def test_benefits_catalog(self):
        from .idea_report import data
        res = self.client.get("/api/idea/benefits?lang=uz")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        items = body["sections"][0]["items"]
        self.assertEqual(len(items), len(data()["measures"]))
        self.assertTrue(all(i["tashkent_fit"] in ("yes", "no", "unclear") for i in items))
        self.assertIn("Barcha imtiyozlar", body["sections"][0]["title"])
