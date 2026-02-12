from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)
    password = Column(String, nullable=False, default="0000")
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'Talent', 'Manager', 'Admin'
    manager_id = Column(String, ForeignKey("users.id"), nullable=True)

    manager = relationship("User", remote_side=[id], backref="team_members")
