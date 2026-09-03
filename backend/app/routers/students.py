from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional

from ..database import get_db
from .. import models

router = APIRouter(prefix="/api/students", tags=["students"])


def _serialize(student: models.Student):
    latest_prediction = (
        student.predictions[-1] if student.predictions else None
    )
    recommended_action = "Continue current plan"
    if latest_prediction:
        risk = latest_prediction.risk_level
        recommended_action = {
            "Critical": "Immediate faculty intervention",
            "High Risk": "Schedule academic counseling",
            "Medium Risk": "Monitor attendance weekly",
            "Low Risk": "Continue current plan",
        }.get(risk, "Continue current plan")

    return {
        "id": student.id,
        "name": student.name,
        "department": student.department,
        "year": student.year,
        "attendance": student.attendance,
        "assignmentCompletion": student.assignment_completion,
        "currentScore": student.internal_marks,
        "previousGpa": student.previous_gpa,
        "studyHours": student.study_hours,
        "gpa": round(student.previous_gpa, 1),
        "predictedScore": latest_prediction.predicted_score if latest_prediction else None,
        "riskLevel": latest_prediction.risk_level if latest_prediction else None,
        "confidence": latest_prediction.confidence if latest_prediction else None,
        "recommendedAction": recommended_action,
    }


@router.get("")
def list_students(
    department: Optional[str] = Query(None),
    year: Optional[int] = Query(None),
    risk: Optional[str] = Query(None, alias="riskLevel"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Student)
    if department and department != "All":
        query = query.filter(models.Student.department == department)
    if year:
        query = query.filter(models.Student.year == year)
    if search:
        query = query.filter(models.Student.name.ilike(f"%{search}%"))

    students = [_serialize(s) for s in query.all()]
    if risk and risk != "All":
        students = [s for s in students if s["riskLevel"] == risk]

    return {"source": "live", "data": students}


@router.get("/at-risk")
def at_risk_students(db: Session = Depends(get_db)):
    students = [_serialize(s) for s in db.query(models.Student).all()]
    at_risk = [s for s in students if s["riskLevel"] and s["riskLevel"] != "Low Risk"]
    return {"source": "live", "data": at_risk}


@router.get("/{student_id}")
def get_student(student_id: str, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    recommendations = (
        db.query(models.Recommendation)
        .filter(models.Recommendation.student_id == student_id)
        .order_by(desc(models.Recommendation.created_at))
        .all()
    )
    data = _serialize(student)
    data["recommendations"] = [r.recommendation for r in recommendations]
    return {"source": "live", "data": data}
