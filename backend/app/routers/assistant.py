from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..schemas import AssistantMessageRequest

router = APIRouter(prefix="/api/assistant", tags=["assistant"])


def _students_at_risk(db: Session):
    students = db.query(models.Student).all()
    return [s for s in students if s.predictions and s.predictions[-1].risk_level != "Low Risk"]


@router.post("/message")
def message(payload: AssistantMessageRequest, db: Session = Depends(get_db)):
    text = payload.message.lower()

    if "at-risk" in text or "at risk" in text or "fail" in text:
        at_risk = _students_at_risk(db)
        reply = (
            f"I identified {len(at_risk)} students with a high probability of underperformance. "
            "The strongest risk factors across this group are low attendance, declining internal marks, "
            "and incomplete assignments."
        )
    elif "why" in text and ("underperform" in text or "risk" in text):
        reply = (
            "Underperformance in this cohort is most often driven by attendance below 70%, "
            "assignment completion under 60%, and fewer than 8 study hours per week — usually "
            "in combination rather than any single factor alone."
        )
    elif "predict" in text and "class" in text:
        students = db.query(models.Student).all()
        scores = [s.predictions[-1].predicted_score for s in students if s.predictions]
        avg = sum(scores) / len(scores) if scores else 0
        reply = f"The class is currently predicted to average {avg:.1f}% this term, based on the latest model run across all {len(students)} students."
    elif "intervention" in text:
        at_risk = _students_at_risk(db)
        reply = (
            f"For the {len(at_risk)} flagged students, I'd suggest: attendance check-ins for anyone under 70%, "
            "assignment completion nudges mid-week, and a short academic counseling session for anyone in the "
            "High Risk or Critical band."
        )
    elif "semester" in text or "analyze" in text:
        reply = (
            "This semester's predictions look broadly stable versus last term, with the largest movement "
            "coming from attendance-driven shifts in the lower-performing bands. Check the Analytics page "
            "for the full department breakdown."
        )
    else:
        reply = (
            "I can help with at-risk students, why a specific student is underperforming, class-level "
            "predictions, intervention strategies, or a semester analysis — try one of the suggested prompts."
        )

    return {"source": "live", "data": {"text": reply}}
