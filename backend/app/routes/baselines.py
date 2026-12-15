"""Baseline records and traditional-vs-adaptive comparison endpoints."""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import BaselineRecord, ChildProfile, TherapySession
from app.schemas.baselines import BaselineCreateRequest
from app.services.analytics_service import compute_baseline_comparison, compute_session_analytics

router = APIRouter(prefix="/api/baselines", tags=["baselines"])


@router.get("")
def list_baselines(child_id: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(BaselineRecord)
    if child_id:
        q = q.filter(BaselineRecord.child_id == child_id)
    rows = q.order_by(BaselineRecord.created_at.desc()).all()

    results = []
    for b in rows:
        match_session = (
            db.query(TherapySession)
            .filter(
                TherapySession.child_id == b.child_id,
                TherapySession.active_objective_id == b.objective_id,
                TherapySession.status.in_(["completed", "stopped"]),
            )
            .order_by(TherapySession.started_at.desc())
            .first()
        )
        sa = compute_session_analytics(db, match_session.id) if match_session else None
        results.append(compute_baseline_comparison(b, match_session, sa))
    return results


@router.post("", status_code=201)
def create_baseline(req: BaselineCreateRequest, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, req.child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")

    rec = BaselineRecord(
        participant_id=child.participant_id,
        **req.model_dump(),
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)

    match_session = (
        db.query(TherapySession)
        .filter(
            TherapySession.child_id == rec.child_id,
            TherapySession.active_objective_id == rec.objective_id,
            TherapySession.status.in_(["completed", "stopped"]),
        )
        .order_by(TherapySession.started_at.desc())
        .first()
    )
    sa = compute_session_analytics(db, match_session.id) if match_session else None
    return compute_baseline_comparison(rec, match_session, sa)
