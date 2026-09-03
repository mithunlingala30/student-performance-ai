from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..schemas import PredictionRequest
from ..ml.predict import run_prediction

router = APIRouter(prefix="/api/predictions", tags=["predictions"])


@router.post("/run")
def run(payload: PredictionRequest, db: Session = Depends(get_db)):
    features = {
        "attendance": payload.attendance,
        "internal_marks": payload.internalMarks,
        "assignment_completion": payload.assignmentCompletion,
        "previous_gpa": payload.previousGpa,
        "study_hours": payload.studyHours,
    }
    result = run_prediction(features)

    # Persist this prediction if it's tied to a real student in the roster.
    if payload.studentId:
        student = db.query(models.Student).filter(models.Student.id == payload.studentId).first()
        if student:
            db.add(models.Prediction(
                student_id=student.id,
                predicted_score=result["predictedScore"],
                predicted_gpa=result["predictedGpa"],
                category=result["category"],
                risk_level=result["riskLevel"],
                confidence=result["confidence"],
                factors=result["factors"],
            ))
            db.commit()

    return {"source": "live", "data": result}
