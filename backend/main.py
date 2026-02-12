from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, SessionLocal, Base
from models import User
from routers import auth

Base.metadata.create_all(bind=engine)

app = FastAPI(title="핵심인재 육성 플랫폼")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)


@app.on_event("startup")
def seed_users():
    """서버 시작 시 users 테이블이 비어있으면 초기 계정 생성"""
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            manager = User(
                id="manager",
                password="0000",
                role="Manager",
                name="김팀장",
            )
            admin = User(
                id="admin",
                password="0000",
                role="Admin",
                name="교육담당",
            )
            db.add_all([manager, admin])
            db.commit()
            print("초기 사용자 생성 완료: manager(김팀장), admin(교육담당)")
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "핵심인재 육성 플랫폼 API"}
