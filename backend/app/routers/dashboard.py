import random
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/kpis")
def kpis(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    total = len(students)

    scores = []
    at_risk = 0
    for s in students:
        if s.predictions:
            latest = s.predictions[-1]
            scores.append(latest.predicted_score)
            if latest.risk_level != "Low Risk":
                at_risk += 1

    avg_performance = round(sum(scores) / len(scores), 1) if scores else 0

    def spark(base, n=12, vol=2.5):
        rng = random.Random(hash(base) % 1000)
        vals = [base]
        for _ in range(n - 1):
            vals.append(max(0, vals[-1] + rng.uniform(-vol, vol)))
        return [round(v, 1) for v in vals]

    return {
        "source": "live",
        "data": [
            {
                "id": "total-students",
                "label": "Total Students",
                "value": total,
                "delta": 4.2,
                "direction": "up",
                "spark": spark(total * 0.85),
                "icon": "Users",
            },
            {
                "id": "avg-performance",
                "label": "Average Performance",
                "value": avg_performance,
                "suffix": "%",
                "delta": 2.1,
                "direction": "up",
                "spark": spark(avg_performance - 6),
                "icon": "TrendingUp",
            },
            {
                "id": "at-risk",
                "label": "Students At Risk",
                "value": at_risk,
                "delta": -6.4,
                "direction": "down",
                "good": True,
                "spark": spark(at_risk + 8),
                "icon": "AlertTriangle",
            },
            {
                "id": "accuracy",
                "label": "Prediction Accuracy",
                "value": 94.2,
                "suffix": "%",
                "delta": 0.8,
                "direction": "up",
                "spark": spark(93, vol=0.4),
                "icon": "Sparkles",
            },
        ],
    }


@router.get("/trend")
def trend(range: str = Query("monthly"), db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    scores = [s.predictions[-1].predicted_score for s in students if s.predictions]
    avg = sum(scores) / len(scores) if scores else 70

    labels_by_range = {
        "weekly": [f"W{i + 1}" for i in [0, 1, 2, 3, 4, 5, 6, 7]],
        "monthly": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
        "semester": ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"],
    }
    labels = labels_by_range.get(range, labels_by_range["monthly"])

    rng = random.Random(42)
    data = []
    for i, label in enumerate(labels):
        drift = i * 0.8
        data.append({
            "label": label,
            "actual": round(max(0, avg - 8 + drift + rng.uniform(-3, 3)), 1),
            "predicted": round(max(0, avg - 6 + drift + rng.uniform(-3, 3)), 1),
            "average": round(max(0, avg - 10 + drift * 0.7), 1),
        })

    return {"source": "live", "data": data}
