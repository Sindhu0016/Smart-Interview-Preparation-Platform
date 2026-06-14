from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    question_attempted = Column(String(500), nullable=False)
    score = Column(Float, default=0.0)
    activity_type = Column(String(50), default="question")
    date = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="progress_records")
