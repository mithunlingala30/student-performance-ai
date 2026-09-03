"""
Seeds the database with a realistic student roster on first run.
Run directly with `python -m app.seed`, or it's called automatically from
main.py's startup event if the students table is empty.
"""
import random
from .database import SessionLocal, engine, Base
from . import models
from .ml.predict import run_prediction

DEPARTMENTS = ["CSE", "ECE", "EEE", "Mechanical", "Civil"]
FIRST_NAMES = ["Rahul", "Priya", "Arjun", "Sneha", "Vikram", "Ananya", "Karan", "Divya",
               "Rohan", "Meera", "Aditya", "Kavya", "Nikhil", "Ishita", "Sanjay"]
LAST_NAMES = ["Kumar", "Sharma", "Reddy", "Iyer", "Patel", "Nair", "Singh", "Rao", "Gupta", "Menon"]


def seed(n=120):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(models.Student).count() > 0:
            print("Students already seeded, skipping.")
            return

        rng = random.Random(7)
        for i in range(n):
            name = f"{FIRST_NAMES[i % len(FIRST_NAMES)]} {LAST_NAMES[(i * 3) % len(LAST_NAMES)]}"
            department = DEPARTMENTS[i % len(DEPARTMENTS)]
            year = (i % 4) + 1
            attendance = round(rng.uniform(45, 100), 1)
            assignment_completion = round(rng.uniform(35, 100), 1)
            internal_marks = round(rng.uniform(30, 98), 1)
            previous_gpa = round(rng.uniform(4.5, 9.8), 2)
            study_hours = round(rng.uniform(2, 22), 1)

            student = models.Student(
                id=f"STU{1000 + i}",
                name=name,
                department=department,
                year=year,
                attendance=attendance,
                assignment_completion=assignment_completion,
                internal_marks=internal_marks,
                previous_gpa=previous_gpa,
                study_hours=study_hours,
            )
            db.add(student)
            db.flush()

            result = run_prediction({
                "attendance": attendance,
                "internal_marks": internal_marks,
                "assignment_completion": assignment_completion,
                "previous_gpa": previous_gpa,
                "study_hours": study_hours,
            })

            db.add(models.Prediction(
                student_id=student.id,
                predicted_score=result["predictedScore"],
                predicted_gpa=result["predictedGpa"],
                category=result["category"],
                risk_level=result["riskLevel"],
                confidence=result["confidence"],
                factors=result["factors"],
            ))
            for rec in result["recommendations"]:
                priority = "high" if result["riskLevel"] in ("High Risk", "Critical") else "normal"
                db.add(models.Recommendation(student_id=student.id, recommendation=rec, priority=priority))

        db.commit()
        print(f"Seeded {n} students with predictions.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
