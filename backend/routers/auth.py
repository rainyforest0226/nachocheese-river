from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import SignupRequest, LoginRequest, UserResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=UserResponse)
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.id == req.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="이미 존재하는 사번입니다.")

    user = User(
        id=req.id,
        password=req.password,
        name=req.name,
        role="Talent",
        manager_id="manager",  # 모든 Talent의 manager_id를 'manager'로 고정
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=UserResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == req.id).first()
    if not user or user.password != req.password:
        raise HTTPException(status_code=401, detail="사번 또는 비밀번호가 올바르지 않습니다.")
    return user
