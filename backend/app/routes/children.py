"""Child profile management, consent, skill profiles, export & privacy deletion."""

from typing import List
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import ChildProfile, ConsentRecord, QuestionAttempt, SkillProfile, TherapySession
from app.schemas.children import ChildProfileCreate, ChildProfileOut, ChildProfileUpdate, ConsentUpdate
from app.services.analytics_service import compute_child_analytics

router = APIRouter(prefix="/api/children", tags=["children"])


@router.get("", response_model=List[ChildProfileOut])
def list_children(db: Session = Depends(get_db)):
    return db.query(ChildProfile).order_by(ChildProfile.created_at.asc()).all()


@router.post("", response_model=ChildProfileOut, status_code=201)
def create_child(req: ChildProfileCreate, db: Session = Depends(get_db)):
    pid = req.participant_id or f"EA-{uuid4().hex[:4].upper()}"
    existing = db.query(ChildProfile).filter(ChildProfile.participant_id == pid).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Participant ID '{pid}' already exists")

    data = req.model_dump()
    data["participant_id"] = pid
    if data["max_difficulty"] < data["min_difficulty"]:
        data["max_difficulty"] = data["min_difficulty"]
    child = ChildProfile(**data)
    db.add(child)
    db.flush()

    db.add(
        ConsentRecord(
            child_id=child.id,
            participant_id=child.participant_id,
            guardian_consent_granted=(child.guardian_consent_status == "verified"),
            child_assent_status="assented",
            camera_gesture_permitted=False,
            mic_speech_permitted=False,
            notes="Initial consent status recorded at profile creation.",
        )
    )
    db.commit()
    db.refresh(child)
    return child


@router.get("/{child_id}", response_model=ChildProfileOut)
def get_child(child_id: str, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    return child


@router.put("/{child_id}", response_model=ChildProfileOut)
def update_child(child_id: str, req: ChildProfileUpdate, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    updates = req.model_dump(exclude_unset=True)
    for k, v in updates.items():
        setattr(child, k, v)
    if child.max_difficulty < child.min_difficulty:
        child.max_difficulty = child.min_difficulty
    db.commit()
    db.refresh(child)
    return child


@router.delete("/{child_id}")
def delete_child(child_id: str, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    pid = child.participant_id
    db.delete(child)
    db.commit()
    return {"deleted": True, "child_id": child_id, "participant_id": pid}


@router.get("/{child_id}/skills")
def get_child_skills(child_id: str, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    return compute_child_analytics(db, child_id)


@router.get("/{child_id}/analytics")
def get_child_analytics(child_id: str, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    return compute_child_analytics(db, child_id)


@router.post("/{child_id}/consent")
def update_consent(child_id: str, req: ConsentUpdate, db: Session = Depends(get_db)):
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    child.guardian_consent_status = "verified" if req.guardian_consent_granted else "pending"
    rec = ConsentRecord(
        child_id=child.id,
        participant_id=child.participant_id,
        **req.model_dump(),
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {
        "id": rec.id,
        "child_id": rec.child_id,
        "guardian_consent_granted": rec.guardian_consent_granted,
        "child_assent_status": rec.child_assent_status,
        "camera_gesture_permitted": rec.camera_gesture_permitted,
        "mic_speech_permitted": rec.mic_speech_permitted,
        "recorded_at": rec.recorded_at.isoformat(),
    }


@router.get("/{child_id}/consent")
def get_consent(child_id: str, db: Session = Depends(get_db)):
    recs = (
        db.query(ConsentRecord)
        .filter(ConsentRecord.child_id == child_id)
        .order_by(ConsentRecord.recorded_at.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "guardian_consent_granted": r.guardian_consent_granted,
            "child_assent_status": r.child_assent_status,
            "camera_gesture_permitted": r.camera_gesture_permitted,
            "mic_speech_permitted": r.mic_speech_permitted,
            "recorded_by": r.recorded_by,
            "notes": r.notes,
            "recorded_at": r.recorded_at.isoformat(),
        }
        for r in recs
    ]


@router.get("/{child_id}/export")
def export_child_data(child_id: str, db: Session = Depends(get_db)):
    """Pseudonymous participant data export for privacy & portability."""
    child = db.get(ChildProfile, child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child profile not found")
    sessions = db.query(TherapySession).filter(TherapySession.child_id == child_id).all()
    attempts = db.query(QuestionAttempt).filter(QuestionAttempt.participant_id == child.participant_id).all()
    skills = db.query(SkillProfile).filter(SkillProfile.child_id == child_id).all()
    return {
        "participant_id": child.participant_id,
        "age_range": child.age_range,
        "preferred_language": child.preferred_language,
        "interests": child.interests,
        "learning_objectives": child.learning_objectives,
        "is_simulated": child.is_simulated,
        "sessions_count": len(sessions),
        "attempts_count": len(attempts),
        "skills": [
            {
                "objective_id": s.objective_id,
                "skill_id": s.skill_id,
                "total_attempts": s.total_attempts,
                "independent_correct": s.independent_correct,
                "assisted_correct": s.assisted_correct,
                "estimated_mastery": s.estimated_mastery,
                "evidence_sufficiency": s.evidence_sufficiency,
            }
            for s in skills
        ],
    }
