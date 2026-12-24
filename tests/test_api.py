import unittest

import numpy as np
from fastapi.testclient import TestClient

from evaluate import evaluate
from server import app, generate_mock_data, model, train

client = TestClient(app, base_url="http://127.0.0.1:8000")
sample = dict(typing_speed=180, amount_ratio=.2, paste_count=0,
              backspace_count=1, time_to_click=30)


class LabTests(unittest.TestCase):
    def test_scores(self):
        for row in (sample, dict(sample, typing_speed=10, paste_count=1,
                                 amount_ratio=.9, time_to_click=3)):
            response = client.post("/analyze_risk", json=row)
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(set(data), {"score", "classification", "synthetic"})
            self.assertTrue(data["synthetic"])
            self.assertEqual(data["classification"], "outlier" if data["score"] < 0 else "inlier")

    def test_invalid(self):
        for body in [{}, dict(sample, account="example"), dict(sample, amount_ratio=0),
                     dict(sample, amount_ratio=1.1), dict(sample, typing_speed=-1),
                     dict(sample, paste_count=0.5), dict(sample, backspace_count=True),
                     dict(sample, time_to_click="4"), dict(sample, time_to_click=3601)]:
            self.assertEqual(client.post("/analyze_risk", json=body).status_code, 422)

    def test_nonfinite(self):
        import json
        for value in (float("inf"), float("nan")):
            response = client.post("/analyze_risk", headers={"Content-Type": "application/json"},
                                   content=json.dumps(dict(sample, amount_ratio=value)))
            self.assertEqual(response.status_code, 422)

    def test_seed(self):
        a = generate_mock_data()
        self.assertEqual(a.shape, (1100, 5))
        np.testing.assert_array_equal(a, generate_mock_data())
        self.assertFalse(np.array_equal(a, generate_mock_data(2026)))

    def test_repeat_fit(self):
        rows = generate_mock_data(2026)[::10]
        np.testing.assert_allclose(model.decision_function(rows),
                                   train().decision_function(rows), atol=1e-10)

    def test_separate_evaluation(self):
        self.assertEqual(evaluate(), {"reference": (14, 1000), "rapid paste": (50, 50),
                                      "slow corrections": (50, 50)})

    def test_topology_is_static(self):
        first = client.get("/network_topology").json()
        self.assertEqual((len(first["nodes"]), len(first["edges"])), (6, 5))
        client.post("/analyze_risk", json=sample)
        self.assertEqual(client.get("/network_topology").json(), first)

    def test_origins(self):
        for origin, allowed in [("http://127.0.0.1:8741", True), ("http://127.0.0.1:8742", False)]:
            r = client.options("/analyze_risk", headers={"Origin": origin,
                               "Access-Control-Request-Method": "POST",
                               "Access-Control-Request-Headers": "content-type"})
            self.assertEqual(r.headers.get("access-control-allow-origin") == origin, allowed)
