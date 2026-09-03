from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import defaultdict

from ..database import get_db
from .. import models

router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.get("")
def get_insights(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    insights = []
    idx = 1

    low_attendance = [s for s in students if s.attendance < 70]
    if low_attendance:
        insights.append({
            "id": idx,
            "icon": "AlertTriangle",
            "severity": "High",
            "title": "Attendance risk threshold crossed",
            "body": (
                f"{len(low_attendance)} students have attendance below 70%, a band that shows a "
                "significantly higher probability of underperformance."
            ),
            "action": f"Review the {len(low_attendance)} students below the threshold in At-Risk Students.",
            "timestamp": "just now",
        })
        idx += 1

    by_dept = defaultdict(list)
    for s in students:
        if s.predictions:
            by_dept[s.department].append(s.predictions[-1].predicted_score)
    if by_dept:
        best_dept = max(by_dept, key=lambda d: sum(by_dept[d]) / len(by_dept[d]))
        avg_score = sum(by_dept[best_dept]) / len(by_dept[best_dept])
        insights.append({
            "id": idx,
            "icon": "TrendingUp",
            "severity": "Positive",
            "title": f"{best_dept} leading the cohort",
            "body": f"{best_dept} students average a {avg_score:.1f}% predicted score, the strongest of any department.",
            "action": f"Share what's working in {best_dept} with other department coordinators.",
            "timestamp": "just now",
        })
        idx += 1

    near_threshold = [
        s for s in students
        if s.predictions and 50 <= s.predictions[-1].predicted_score < 60
    ]
    if near_threshold:
        insights.append({
            "id": idx,
            "icon": "Target",
            "severity": "Opportunity",
            "title": f"{len(near_threshold)} students could improve with intervention",
            "body": (
                f"{len(near_threshold)} students sit within one band of a stronger outcome and could "
                "improve with targeted academic support."
            ),
            "action": "Generate an intervention plan for this group.",
            "timestamp": "just now",
        })
        idx += 1

    critical = [s for s in students if s.predictions and s.predictions[-1].risk_level == "Critical"]
    if critical:
        insights.append({
            "id": idx,
            "icon": "AlertOctagon",
            "severity": "Critical",
            "title": f"{len(critical)} students flagged critical",
            "body": f"{len(critical)} students are currently in the critical risk band based on the latest predictions.",
            "action": "Escalate to department heads today.",
            "timestamp": "just now",
        })
        idx += 1

    return {"source": "live", "data": insights}
