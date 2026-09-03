"""
SQLAlchemy models — mirrors the Firestore structure suggested in the product
spec (users / students / performance / predictions / recommendations), but
in relational form since this backend uses SQLite/Postgres instead of
Firestore. If you prefer Firestore directly, the frontend's
services/firebase.js already documents that schema; this backend is the
FastAPI-only alternative.
"""
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # Student | Faculty | HOD / Administrator
    department = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Student(Base):
    __tablename__ = "students"

    id = Column(String, primary_key=True, index=True)  # e.g. STU1000
    name = Column(String, nullable=False)
    department = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    attendance = Column(Float, nullable=False)
    assignment_completion = Column(Float, nullable=False)
    internal_marks = Column(Float, nullable=False)
    previous_gpa = Column(Float, nullable=False)
    study_hours = Column(Float, nullable=False)

    predictions = relationship("Prediction", back_populates="student", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="student", cascade="all, delete-orphan")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, ForeignKey("students.id"), nullable=False)
    predicted_score = Column(Float, nullable=False)
    predicted_gpa = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    risk_level = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    factors = Column(JSON, nullable=False)  # [{label, weight}]
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="predictions")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, ForeignKey("students.id"), nullable=False)
    recommendation = Column(String, nullable=False)
    priority = Column(String, nullable=False)  # low | normal | medium | high
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    student = relationship("Student", back_populates="recommendations")
