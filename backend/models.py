from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from database import Base


# ---------- Enums ----------

class UserRole(str, enum.Enum):
    Talent = "Talent"
    Manager = "Manager"
    Admin = "Admin"


class CareerType(str, enum.Enum):
    Expert = "Expert"
    Leader = "Leader"
    Entrepreneur = "Entrepreneur"
    Balancer = "Balancer"


class IDPStatus(str, enum.Enum):
    Draft = "Draft"
    Final = "Final"


class EduRequestStatus(str, enum.Enum):
    Pending = "Pending"
    Approved = "Approved"
    Rejected = "Rejected"


# ---------- Models ----------

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    team = Column(String(100), nullable=False)
    position = Column(String(100), nullable=False)
    employee_number = Column(String(50), unique=True, nullable=False, index=True)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.Talent)
    is_focus_group = Column(Boolean, default=False)
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    manager = relationship("User", remote_side=[id], backref="subordinates")
    diagnoses = relationship("Diagnosis", back_populates="user")
    idp_reports = relationship("IDPReport", back_populates="user")
    edu_requests = relationship("EduRequest", back_populates="user", foreign_keys="EduRequest.user_id")


class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    basic_info = Column(Text, nullable=True)          # JSON string
    competency_scores = Column(Text, nullable=True)    # JSON string
    career_type = Column(Enum(CareerType), nullable=True)
    career_goals = Column(Text, nullable=True)         # JSON string
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="diagnoses")
    idp_reports = relationship("IDPReport", back_populates="diagnosis")


class IDPReport(Base):
    __tablename__ = "idp_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    diagnosis_id = Column(Integer, ForeignKey("diagnoses.id"), nullable=False)
    ai_analysis = Column(Text, nullable=True)
    status = Column(Enum(IDPStatus), nullable=False, default=IDPStatus.Draft)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="idp_reports")
    diagnosis = relationship("Diagnosis", back_populates="idp_reports")


class EduRequest(Base):
    __tablename__ = "edu_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_name = Column(String(200), nullable=False)
    cost = Column(Integer, nullable=False)
    reason = Column(Text, nullable=True)
    status = Column(Enum(EduRequestStatus), nullable=False, default=EduRequestStatus.Pending)
    approver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="edu_requests", foreign_keys=[user_id])
    approver = relationship("User", foreign_keys=[approver_id])
