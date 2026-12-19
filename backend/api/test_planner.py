import os
from unittest.mock import patch
from django.test import SimpleTestCase
from .planner import PROFILES, RATE, estimate


class PlannerTests(SimpleTestCase):
    def test_scenarios(self):
        totals = set()
        for track in PROFILES:
            p = estimate(dict(track=track, budget=25000))
            self.assertAlmostEqual(p["total"], sum(p["initial"].values()) + 6*sum(p["monthly"].values()))
            self.assertAlmostEqual(p["balance"], 25000-p["total"])
            totals.add(p["total"])
        self.assertEqual(len(totals), len(PROFILES))

    def test_currency_and_office(self):
        p = estimate(dict(budget=25000))
        self.assertEqual(p, estimate(dict(budget=25000*RATE, currency="UZS")))
        office = estimate(dict(budget=1, office="1726269", teams=2))
        self.assertEqual(office["runway"], 0)
        self.assertEqual(office["count"], 2*p["count"])
        self.assertGreater(office["start"], 2*p["start"])

    def post(self, **data):
        return self.client.post("/api/it-plan", data, content_type="application/json")

    def test_validation(self):
        for payload in [dict(budget=0), dict(budget="nan"), dict(budget=1,track="unknown"),
                        dict(budget=20,months=0), dict(budget=2,teams=-1)]:
            self.assertEqual(self.post(**payload).status_code, 400)

    @patch.dict(os.environ, BK_AI_PROVIDER="claude")
    def test_offline(self):
        self.assertFalse(self.post(budget=100).json()["ai"])
        self.assertEqual(self.post(budget=100, advice=True).status_code, 503)

    @patch.dict(os.environ, BK_AI_PROVIDER="groq", GROQ_API_KEY="test")
    def test_advice(self):
        with patch.dict("api.planner.PROVIDERS", groq=lambda messages: {"tip": "Test"}):
            self.assertEqual(self.post(budget=100, advice=True).json()["tip"], "Test")

    def test_budget_comparisons(self):
        small = self.post(budget=1000).json()
        large = self.post(budget=50000).json()
        self.assertEqual(len(large["places"]), len(large["districts"]) + 1)
        self.assertEqual(len(large["tracks"]), len(PROFILES))
        self.assertTrue(all(row["balance"] < 0 for row in small["places"]))
        self.assertGreater(large["places"][1]["balance"], 0)
        for key in ("places", "tracks"):
            totals = [row["total"] for row in large[key]]
            self.assertEqual(totals, sorted(totals))
            for row in large[key]:
                self.assertAlmostEqual(row["balance"] + row["total"], 50000)
        office = large["places"][1]
        selected = self.post(budget=50000, office=office["office"]).json()
        self.assertEqual(selected["total"], office["total"])
