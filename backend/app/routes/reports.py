"""Session report generation, retrieval, observation editing, and therapist approval."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import LearningObservation, SessionReport
from app.schemas.reports import GenerateReportRequest, ObservationReviewRequest, ReportApproveRequest
from app.services.report_service import approve_report, generate_or_refresh_report

router = APIRouter(tags=["reports"])


def _serialize_report(r: SessionReport) -> dict:
    return {
        "id": r.id,
        "session_id": r.session_id,
        "child_id": r.child_id,
        "participant_id": r.participant_id,
        "therapist_name": r.therapist_name,
        "summary_metrics": r.summary_metrics,
        "observations": r.observations,
        "recommendations": r.recommendations,
        "therapist_comments": r.therapist_comments,
        "approval_status": r.approval_status,
        "approved_at": r.approved_at.isoformat() if r.approved_at else None,
        "created_at": r.created_at.isoformat(),
    }


@router.get("/api/reports")
def list_reports(db: Session = Depends(get_db)):
    rows = db.query(SessionReport).order_by(SessionReport.created_at.desc()).all()
    return [_serialize_report(r) for r in rows]


@router.post("/api/reports/generate", status_code=201)
def generate_report(req: GenerateReportRequest, db: Session = Depends(get_db)):
    try:
        rep = generate_or_refresh_report(
            db,
            session_id=req.session_id,
            therapist_name=req.therapist_name,
            therapist_comments=req.therapist_comments,
        )
        return _serialize_report(rep)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.get("/api/reports/{report_id}")
def get_report(report_id: str, db: Session = Depends(get_db)):
    rep = db.get(SessionReport, report_id)
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found")
    return _serialize_report(rep)


@router.post("/api/reports/{report_id}/approve")
def approve_session_report(report_id: str, req: ReportApproveRequest, db: Session = Depends(get_db)):
    try:
        rep = approve_report(
            db,
            report_id=report_id,
            approve=req.approve,
            therapist_name=req.therapist_name,
            therapist_comments=req.therapist_comments,
            recommendations=req.recommendations,
        )
        return _serialize_report(rep)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/api/observations/{observation_id}/review")
def review_observation(observation_id: str, req: ObservationReviewRequest, db: Session = Depends(get_db)):
    obs = db.get(LearningObservation, observation_id)
    if not obs:
        raise HTTPException(status_code=404, detail="Observation not found")
    obs.therapist_status = req.therapist_status
    if req.therapist_edited_text is not None:
        obs.therapist_edited_text = req.therapist_edited_text
    db.commit()
    db.refresh(obs)

    # Refresh any matching report observations cleanly
    rep = db.query(SessionReport).filter(SessionReport.session_id == obs.session_id).first()
    if rep:
        updated = []
        for item in rep.observations or []:
            if item.get("id") == obs.id:
                item = {
                    **item,
                    "observation": obs.therapist_edited_text or obs.observation_text,
                    "status": obs.therapist_status,
                }
            updated.append(item)
        rep.observations = updated
        db.commit()

    return {
        "id": obs.id,
        "therapist_status": obs.therapist_status,
        "observation_text": obs.therapist_edited_text or obs.observation_text,
    }
