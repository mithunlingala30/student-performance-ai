from pydantic import BaseModel, EmailStr
from typing import Optional


class StudentOut(BaseModel):
    id: str
    name: str
    department: str
    year: int
    attendance: float
    assignmentCompletion: float
    currentScore: float
    previousGpa: float
    studyHours: float
    predictedScore: Optional[float] = None
    riskLevel: Optional[str] = None
    confidence: Optional[float] = None
    recommendedAction: Optional[str] = None
    gpa: Optional[float] = None

    class Config:
        from_attributes = True


class PredictionRequest(BaseModel):
    studentId: Optional[str] = None
    attendance: float
    internalMarks: float
    assignmentCompletion: float
    previousGpa: float
    studyHours: float


class FactorOut(BaseModel):
    label: str
    weight: float


class PredictionResult(BaseModel):
    predictedScore: float
    predictedGpa: float
    category: str
    riskLevel: str
    confidence: float
    factors: list[FactorOut]
    recommendations: list[str]


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    department: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class AssistantMessageRequest(BaseModel):
    message: str


class ReportRequest(BaseModel):
    type: str
    filters: dict = {}
    format: Optional[str] = "pdf"
