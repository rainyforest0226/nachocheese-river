from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel

from models import CareerType, EduRequestStatus, IDPStatus, UserRole


# ==================== User ====================

class UserBase(BaseModel):
    name: str
    team: str
    position: str
    employee_number: str
    role: UserRole = UserRole.Talent
    is_focus_group: bool = False
    manager_id: Optional[int] = None


class UserCreate(UserBase):
    pass


class UserUpdate(BaseModel):
    name: Optional[str] = None
    team: Optional[str] = None
    position: Optional[str] = None
    role: Optional[UserRole] = None
    is_focus_group: Optional[bool] = None
    manager_id: Optional[int] = None


class UserRead(UserBase):
    id: int

    model_config = {"from_attributes": True}


# ==================== Diagnosis ====================

class DiagnosisBase(BaseModel):
    user_id: int
    basic_info: Optional[dict[str, Any]] = None
    competency_scores: Optional[dict[str, Any]] = None
    career_type: Optional[CareerType] = None
    career_goals: Optional[dict[str, Any]] = None


class DiagnosisCreate(DiagnosisBase):
    pass


class DiagnosisUpdate(BaseModel):
    basic_info: Optional[dict[str, Any]] = None
    competency_scores: Optional[dict[str, Any]] = None
    career_type: Optional[CareerType] = None
    career_goals: Optional[dict[str, Any]] = None


class DiagnosisRead(DiagnosisBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ==================== IDP Report ====================

class IDPReportBase(BaseModel):
    user_id: int
    diagnosis_id: int
    ai_analysis: Optional[str] = None
    status: IDPStatus = IDPStatus.Draft


class IDPReportCreate(IDPReportBase):
    pass


class IDPReportUpdate(BaseModel):
    ai_analysis: Optional[str] = None
    status: Optional[IDPStatus] = None


class IDPReportRead(IDPReportBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ==================== Edu Request ====================

class EduRequestBase(BaseModel):
    user_id: int
    course_name: str
    cost: int
    reason: Optional[str] = None


class EduRequestCreate(EduRequestBase):
    pass


class EduRequestUpdate(BaseModel):
    course_name: Optional[str] = None
    cost: Optional[int] = None
    reason: Optional[str] = None
    status: Optional[EduRequestStatus] = None
    approver_id: Optional[int] = None


class EduRequestRead(EduRequestBase):
    id: int
    status: EduRequestStatus
    approver_id: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}
