from pydantic import BaseModel
from typing import Optional


class SignupRequest(BaseModel):
    id: str
    name: str
    password: str = "0000"


class LoginRequest(BaseModel):
    id: str
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    role: str

    class Config:
        from_attributes = True
