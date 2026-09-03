import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..schemas import ReportRequest

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.post("/generate")
def generate(payload: ReportRequest, db: Session = Depends(get_db)):
    query = db.query(models.Student)
    department = payload.filters.get("department")
    if department and department != "All":
        query = query.filter(models.Student.department == department)
    students = query.all()

    scores = [s.predictions[-1].predicted_score for s in students if s.predictions]
    at_risk = [s for s in students if s.predictions and s.predictions[-1].risk_level != "Low Risk"]

    summary = {
        "studentCount": len(students),
        "averageScore": round(sum(scores) / len(scores), 1) if scores else 0,
        "atRiskCount": len(at_risk),
    }

    return {
        "source": "live",
        "data": {
            "status": "ready",
            "reportId": f"RPT-{uuid.uuid4().hex[:8].upper()}",
            "type": payload.type,
            "filters": payload.filters,
            "summary": summary,
        },
    }
