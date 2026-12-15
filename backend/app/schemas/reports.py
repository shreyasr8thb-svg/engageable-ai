"""Report and observation schemas."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class GenerateReportRequest(BaseModel):
    session_id: str
    therapist_name: str = Field(default="Dr. Ananya Rao", max_length=120)
    therapist_comments: str = Field(default="", max_length=4000)


class ObservationReviewRequest(BaseModel):
    therapist_status: Literal["pending", "confirmed", "edited", "rejected"]
    therapist_edited_text: Optional[str] = Field(default=None, max_length=2000)


class ReportApproveRequest(BaseModel):
    therapist_name: Optional[str] = None
    therapist_comments: Optional[str] = None
    recommendations: Optional[List[str]] = None
    approve: bool = True
