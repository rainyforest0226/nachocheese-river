import json

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Diagnosis, EduRequest, IDPReport, User
from schemas import (
    DiagnosisCreate,
    DiagnosisRead,
    DiagnosisUpdate,
    EduRequestCreate,
    EduRequestRead,
    EduRequestUpdate,
    IDPReportCreate,
    IDPReportRead,
    IDPReportUpdate,
    UserCreate,
    UserRead,
    UserUpdate,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="HR Dashboard – IDP Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ===================== helpers =====================

def _serialize_json(value: dict | None) -> str | None:
    return json.dumps(value, ensure_ascii=False) if value is not None else None


def _deserialize_json(value: str | None) -> dict | None:
    return json.loads(value) if value else None


def _diagnosis_to_read(d: Diagnosis) -> DiagnosisRead:
    return DiagnosisRead(
        id=d.id,
        user_id=d.user_id,
        basic_info=_deserialize_json(d.basic_info),
        competency_scores=_deserialize_json(d.competency_scores),
        career_type=d.career_type,
        career_goals=_deserialize_json(d.career_goals),
        created_at=d.created_at,
    )


# ===================== Users =====================

@app.post("/users", response_model=UserRead)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.employee_number == payload.employee_number).first():
        raise HTTPException(status_code=400, detail="Employee number already exists")
    user = User(**payload.model_dump())
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.get("/users", response_model=list[UserRead])
def list_users(
    role: str | None = None,
    team: str | None = None,
    db: Session = Depends(get_db),
):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    if team:
        q = q.filter(User.team == team)
    return q.all()


@app.get("/users/{user_id}", response_model=UserRead)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.patch("/users/{user_id}", response_model=UserRead)
def update_user(user_id: int, payload: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@app.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"detail": "Deleted"}


# ===================== Diagnosis =====================

@app.post("/diagnoses", response_model=DiagnosisRead)
def create_diagnosis(payload: DiagnosisCreate, db: Session = Depends(get_db)):
    if not db.query(User).get(payload.user_id):
        raise HTTPException(status_code=404, detail="User not found")
    diagnosis = Diagnosis(
        user_id=payload.user_id,
        basic_info=_serialize_json(payload.basic_info),
        competency_scores=_serialize_json(payload.competency_scores),
        career_type=payload.career_type,
        career_goals=_serialize_json(payload.career_goals),
    )
    db.add(diagnosis)
    db.commit()
    db.refresh(diagnosis)
    return _diagnosis_to_read(diagnosis)


@app.get("/diagnoses", response_model=list[DiagnosisRead])
def list_diagnoses(user_id: int | None = None, db: Session = Depends(get_db)):
    q = db.query(Diagnosis)
    if user_id:
        q = q.filter(Diagnosis.user_id == user_id)
    return [_diagnosis_to_read(d) for d in q.all()]


@app.get("/diagnoses/{diagnosis_id}", response_model=DiagnosisRead)
def get_diagnosis(diagnosis_id: int, db: Session = Depends(get_db)):
    d = db.query(Diagnosis).get(diagnosis_id)
    if not d:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    return _diagnosis_to_read(d)


@app.patch("/diagnoses/{diagnosis_id}", response_model=DiagnosisRead)
def update_diagnosis(
    diagnosis_id: int, payload: DiagnosisUpdate, db: Session = Depends(get_db)
):
    d = db.query(Diagnosis).get(diagnosis_id)
    if not d:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    updates = payload.model_dump(exclude_unset=True)
    for field in ("basic_info", "competency_scores", "career_goals"):
        if field in updates:
            updates[field] = _serialize_json(updates[field])
    for field, value in updates.items():
        setattr(d, field, value)
    db.commit()
    db.refresh(d)
    return _diagnosis_to_read(d)


@app.delete("/diagnoses/{diagnosis_id}")
def delete_diagnosis(diagnosis_id: int, db: Session = Depends(get_db)):
    d = db.query(Diagnosis).get(diagnosis_id)
    if not d:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    db.delete(d)
    db.commit()
    return {"detail": "Deleted"}


# ===================== IDP Reports =====================

@app.post("/idp-reports", response_model=IDPReportRead)
def create_idp_report(payload: IDPReportCreate, db: Session = Depends(get_db)):
    if not db.query(User).get(payload.user_id):
        raise HTTPException(status_code=404, detail="User not found")
    if not db.query(Diagnosis).get(payload.diagnosis_id):
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    report = IDPReport(**payload.model_dump())
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@app.get("/idp-reports", response_model=list[IDPReportRead])
def list_idp_reports(user_id: int | None = None, db: Session = Depends(get_db)):
    q = db.query(IDPReport)
    if user_id:
        q = q.filter(IDPReport.user_id == user_id)
    return q.all()


@app.get("/idp-reports/{report_id}", response_model=IDPReportRead)
def get_idp_report(report_id: int, db: Session = Depends(get_db)):
    r = db.query(IDPReport).get(report_id)
    if not r:
        raise HTTPException(status_code=404, detail="IDP Report not found")
    return r


@app.patch("/idp-reports/{report_id}", response_model=IDPReportRead)
def update_idp_report(
    report_id: int, payload: IDPReportUpdate, db: Session = Depends(get_db)
):
    r = db.query(IDPReport).get(report_id)
    if not r:
        raise HTTPException(status_code=404, detail="IDP Report not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(r, field, value)
    db.commit()
    db.refresh(r)
    return r


@app.delete("/idp-reports/{report_id}")
def delete_idp_report(report_id: int, db: Session = Depends(get_db)):
    r = db.query(IDPReport).get(report_id)
    if not r:
        raise HTTPException(status_code=404, detail="IDP Report not found")
    db.delete(r)
    db.commit()
    return {"detail": "Deleted"}


# ===================== Edu Requests =====================

@app.post("/edu-requests", response_model=EduRequestRead)
def create_edu_request(payload: EduRequestCreate, db: Session = Depends(get_db)):
    if not db.query(User).get(payload.user_id):
        raise HTTPException(status_code=404, detail="User not found")
    req = EduRequest(**payload.model_dump())
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@app.get("/edu-requests", response_model=list[EduRequestRead])
def list_edu_requests(
    user_id: int | None = None,
    status: str | None = None,
    db: Session = Depends(get_db),
):
    q = db.query(EduRequest)
    if user_id:
        q = q.filter(EduRequest.user_id == user_id)
    if status:
        q = q.filter(EduRequest.status == status)
    return q.all()


@app.get("/edu-requests/{request_id}", response_model=EduRequestRead)
def get_edu_request(request_id: int, db: Session = Depends(get_db)):
    r = db.query(EduRequest).get(request_id)
    if not r:
        raise HTTPException(status_code=404, detail="Edu Request not found")
    return r


@app.patch("/edu-requests/{request_id}", response_model=EduRequestRead)
def update_edu_request(
    request_id: int, payload: EduRequestUpdate, db: Session = Depends(get_db)
):
    r = db.query(EduRequest).get(request_id)
    if not r:
        raise HTTPException(status_code=404, detail="Edu Request not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(r, field, value)
    db.commit()
    db.refresh(r)
    return r


@app.patch("/edu-requests/{request_id}/approve", response_model=EduRequestRead)
def approve_edu_request(
    request_id: int, approver_id: int, db: Session = Depends(get_db)
):
    r = db.query(EduRequest).get(request_id)
    if not r:
        raise HTTPException(status_code=404, detail="Edu Request not found")
    approver = db.query(User).get(approver_id)
    if not approver or approver.role != "Manager":
        raise HTTPException(status_code=403, detail="Approver must be a Manager")
    r.status = "Approved"
    r.approver_id = approver_id
    db.commit()
    db.refresh(r)
    return r


@app.patch("/edu-requests/{request_id}/reject", response_model=EduRequestRead)
def reject_edu_request(
    request_id: int, approver_id: int, db: Session = Depends(get_db)
):
    r = db.query(EduRequest).get(request_id)
    if not r:
        raise HTTPException(status_code=404, detail="Edu Request not found")
    approver = db.query(User).get(approver_id)
    if not approver or approver.role != "Manager":
        raise HTTPException(status_code=403, detail="Approver must be a Manager")
    r.status = "Rejected"
    r.approver_id = approver_id
    db.commit()
    db.refresh(r)
    return r


@app.delete("/edu-requests/{request_id}")
def delete_edu_request(request_id: int, db: Session = Depends(get_db)):
    r = db.query(EduRequest).get(request_id)
    if not r:
        raise HTTPException(status_code=404, detail="Edu Request not found")
    db.delete(r)
    db.commit()
    return {"detail": "Deleted"}
