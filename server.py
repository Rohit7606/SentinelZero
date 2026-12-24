"""Independent synthetic feature exercise. No transfer or account data."""
import random
from typing import Annotated

import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from sklearn.ensemble import IsolationForest
from starlette.middleware.trustedhost import TrustedHostMiddleware

app = FastAPI(title="SentinelZero lab", docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1"])
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8741"],
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def invalid_sample(request, exc):
    # Never echo a submitted value, including non-finite JSON numbers.
    return JSONResponse(status_code=422, content={"detail": "Invalid synthetic feature vector"})


class Features(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)
    typing_speed: Annotated[float, Field(ge=0, le=5000)]
    amount_ratio: Annotated[float, Field(gt=0, le=1)]
    paste_count: Annotated[int, Field(ge=0, le=100)]
    backspace_count: Annotated[int, Field(ge=0, le=100)]
    time_to_click: Annotated[float, Field(ge=0, le=3600)]


def generate_mock_data(seed=42):
    """Original three synthetic groups in order. No fraud labels."""
    rng = random.Random(seed)
    data = []

    for _ in range(1000):
        data.append([
            rng.uniform(100, 300),
            rng.uniform(0.01, 0.5),
            0,
            rng.randint(0, 2),
            rng.uniform(10, 60)
        ])

    for _ in range(50):
        data.append([
            10,
            rng.uniform(0.8, 1.0),
            1,
            0,
            rng.uniform(2, 5)
        ])

    for _ in range(50):
        data.append([
            rng.uniform(500, 900),
            rng.uniform(0.7, 1.0),
            0,
            rng.randint(5, 10),
            rng.uniform(60, 120)
        ])

    return np.array(data)


def train():
    observations = generate_mock_data()
    return IsolationForest(n_estimators=100, contamination=0.1, random_state=42).fit(observations)


model = train()


@app.post("/analyze_risk")
def analyze(data: Features):
    row = [[data.typing_speed, data.amount_ratio, data.paste_count,
            data.backspace_count, data.time_to_click]]
    score = float(model.decision_function(row)[0])
    return {"classification": "outlier" if score < 0 else "inlier",
            "score": score, "synthetic": True}


@app.get("/network_topology")
def get_topology():
    # Independent teaching fixture. No graph is inferred from requests.
    return {
        "nodes": [
            {"id": 1, "label": "Sender A", "group": "victim"},
            {"id": 2, "label": "Sender B", "group": "victim"},
            {"id": 3, "label": "Sender C", "group": "victim"},

            {"id": 4, "label": "Relay 888", "group": "mule"},
            {"id": 5, "label": "Relay 999", "group": "mule"},

            {"id": 6, "label": "Destination", "group": "kingpin"}
        ],
        "edges": [
            # Money flowing from Senders to Mules
            {"from": 1, "to": 4, "value": 50000},  # Sender A -> Mule 888
            {"from": 2, "to": 4, "value": 20000},  # Sender B -> Mule 888
            {"from": 3, "to": 5, "value": 75000},  # Sender C -> Mule 999

            # Money consolidating to the Kingpin
            {"from": 4, "to": 6, "value": 70000},  # Mule 888 -> Kingpin
            {"from": 5, "to": 6, "value": 75000}   # Mule 999 -> Kingpin
        ]
    }
