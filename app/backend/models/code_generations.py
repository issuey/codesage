from core.database import Base
from sqlalchemy import Column, DateTime, Integer, String


class Code_generations(Base):
    __tablename__ = "code_generations"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True, autoincrement=True, nullable=False)
    user_id = Column(String, nullable=False)
    description = Column(String, nullable=False)
    model = Column(String, nullable=False)
    generated_code = Column(String, nullable=False)
    language = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)