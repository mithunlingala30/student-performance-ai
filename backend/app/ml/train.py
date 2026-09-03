"""
Trains the student-performance prediction model.

This is a REAL trained scikit-learn model (not a hardcoded formula) — run
`python -m app.ml.train` to regenerate `model.joblib`. It's trained on a
synthetic-but-structured dataset so behaviour is sensible out of the box;
swap `generate_synthetic_dataset()` for a loader over your real
historical student records to retrain on real data.

Features (in order): attendance, internal_marks, assignment_completion,
previous_gpa, study_hours
Target: final_score (0-100)
"""
import os
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.joblib")
FEATURES = ["attendance", "internal_marks", "assignment_completion", "previous_gpa", "study_hours"]

# Relative importance used to *generate* the synthetic dataset — matches the
# product spec's stated weighting (Attendance 25%, Internal Marks 30%,
# Assignment 15%, Previous GPA 20%, Study Hours 10%). The trained model's
# actual learned feature_importances_ will differ slightly since it has to
# infer this from noisy data, which is what makes it a genuine model rather
# than a restated formula.
TRUE_WEIGHTS = {
    "attendance": 0.25,
    "internal_marks": 0.30,
    "assignment_completion": 0.15,
    "previous_gpa": 0.20,  # previous_gpa is 0-10, scaled to 0-100 below
    "study_hours": 0.10,   # study_hours is 0-20, scaled to 0-100 below
}


def generate_synthetic_dataset(n=6000, seed=42):
    rng = np.random.default_rng(seed)

    attendance = np.clip(rng.normal(72, 16, n), 30, 100)
    internal_marks = np.clip(rng.normal(68, 15, n), 20, 100)
    assignment_completion = np.clip(rng.normal(70, 18, n), 10, 100)
    previous_gpa = np.clip(rng.normal(6.8, 1.5, n), 3, 10)
    study_hours = np.clip(rng.normal(11, 5, n), 0, 25)

    previous_gpa_scaled = previous_gpa * 10       # -> 0-100
    study_hours_scaled = study_hours / 25 * 100    # -> 0-100

    score = (
        attendance * TRUE_WEIGHTS["attendance"]
        + internal_marks * TRUE_WEIGHTS["internal_marks"]
        + assignment_completion * TRUE_WEIGHTS["assignment_completion"]
        + previous_gpa_scaled * TRUE_WEIGHTS["previous_gpa"]
        + study_hours_scaled * TRUE_WEIGHTS["study_hours"]
    )
    # realistic noise + a couple of mild non-linear interactions so a
    # tree-based model has something real to learn
    score += rng.normal(0, 5, n)
    score += np.where(attendance < 50, -6, 0)  # steep penalty for very low attendance
    score += np.where((internal_marks > 85) & (assignment_completion > 85), 3, 0)
    score = np.clip(score, 0, 100)

    return pd.DataFrame({
        "attendance": attendance,
        "internal_marks": internal_marks,
        "assignment_completion": assignment_completion,
        "previous_gpa": previous_gpa,
        "study_hours": study_hours,
        "final_score": score,
    })


def train_and_save():
    df = generate_synthetic_dataset()
    X = df[FEATURES]
    y = df["final_score"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(
        n_estimators=300,
        max_depth=8,
        min_samples_leaf=5,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    print(f"Trained model — MAE: {mae:.2f} points, R²: {r2:.3f}")

    joblib.dump({"model": model, "features": FEATURES}, MODEL_PATH)
    print(f"Saved model to {MODEL_PATH}")
    return model


if __name__ == "__main__":
    train_and_save()
