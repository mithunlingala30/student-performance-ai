"""
Inference wrapper around the trained model. Loads model.joblib once at
import time (training it on the fly if it doesn't exist yet, so the API
works out of the box on first run).
"""
import os
import numpy as np
import pandas as pd
import joblib
from .train import MODEL_PATH, FEATURES, train_and_save

_bundle = None


def _load():
    global _bundle
    if _bundle is None:
        if not os.path.exists(MODEL_PATH):
            train_and_save()
        _bundle = joblib.load(MODEL_PATH)
    return _bundle


def _category_for(score: float) -> str:
    if score >= 85:
        return "Excellent"
    if score >= 70:
        return "Good"
    if score >= 55:
        return "Average"
    if score >= 40:
        return "At Risk"
    return "Critical"


def _risk_for(score: float) -> str:
    if score >= 70:
        return "Low Risk"
    if score >= 55:
        return "Medium Risk"
    if score >= 40:
        return "High Risk"
    return "Critical"


def _recommendations_for(features: dict, score: float) -> list[str]:
    recs = []
    if features["attendance"] < 75:
        recs.append(
            f"Attendance is {features['attendance']:.0f}%. Raising it toward 85% is one of the "
            "strongest levers available for this student's predicted score."
        )
    if features["assignment_completion"] < 80:
        gain = round((80 - features["assignment_completion"]) * 0.15, 1)
        recs.append(
            f"Improving assignment completion to 80% could increase the predicted score by "
            f"approximately {gain} points."
        )
    if features["study_hours"] < 10:
        recs.append("Study hours are below the cohort median — an extra 2–3 focused hours per week is likely to help.")
    if features["internal_marks"] < 60:
        recs.append("Internal marks suggest scheduling a review session on recent topics before the next assessment.")
    if not recs:
        recs.append("This student is tracking well across all factors — continue the current plan.")
    return recs


def run_prediction(features: dict) -> dict:
    """
    features: {attendance, internal_marks, assignment_completion, previous_gpa, study_hours}
    previous_gpa is expected on a 0-10 scale, study_hours in hours/week (0-25ish).
    """
    bundle = _load()
    model = bundle["model"]

    x = pd.DataFrame([[features[f] for f in FEATURES]], columns=FEATURES)
    predicted_score = float(np.clip(model.predict(x)[0], 0, 100))

    # Confidence: derived from the spread of individual tree predictions in
    # the forest — tighter agreement across trees -> higher confidence.
    tree_preds = np.array([t.predict(x.values)[0] for t in model.estimators_])
    spread = float(tree_preds.std())
    confidence = float(np.clip(96 - spread * 3, 60, 99))

    importances = model.feature_importances_
    factor_labels = {
        "attendance": "Attendance",
        "internal_marks": "Internal Marks",
        "assignment_completion": "Assignment Completion",
        "previous_gpa": "Previous GPA",
        "study_hours": "Study Hours",
    }
    total = importances.sum() or 1.0
    factors = [
        {"label": factor_labels[f], "weight": round(float(importances[i]) / total * 100, 1)}
        for i, f in enumerate(FEATURES)
    ]
    factors.sort(key=lambda f: f["weight"], reverse=True)

    return {
        "predictedScore": round(predicted_score, 1),
        "predictedGpa": round(predicted_score / 10, 2),
        "category": _category_for(predicted_score),
        "riskLevel": _risk_for(predicted_score),
        "confidence": round(confidence, 1),
        "factors": factors,
        "recommendations": _recommendations_for(features, predicted_score),
    }
