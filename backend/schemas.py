from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from models import EXERCISE_TYPES, INTENSITY_LEVELS


class UserBase(BaseModel):
    username: str = Field(..., min_length=2, max_length=50)
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class FitnessRecordBase(BaseModel):
    exercise_type: str = Field(..., description="运动类型")
    start_time: datetime = Field(..., description="开始时间")
    end_time: datetime = Field(..., description="结束时间")
    duration_minutes: int = Field(..., gt=0, description="持续时长（分钟）")
    calories: float = Field(..., ge=0, description="消耗卡路里")
    intensity: str = Field(..., description="运动强度")
    notes: Optional[str] = None


class FitnessRecordCreate(FitnessRecordBase):
    pass


class FitnessRecordUpdate(BaseModel):
    exercise_type: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    duration_minutes: Optional[int] = Field(None, gt=0)
    calories: Optional[float] = Field(None, ge=0)
    intensity: Optional[str] = None
    notes: Optional[str] = None


class FitnessRecordResponse(FitnessRecordBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class FitnessRecordListResponse(BaseModel):
    total: int
    records: List[FitnessRecordResponse]


class StatisticsQuery(BaseModel):
    period: str = Field(default="month", description="统计周期：week, month, quarter, year")
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class StatisticsResponse(BaseModel):
    total_records: int
    total_duration: int
    total_calories: float
    most_frequent_exercise: Optional[str]
    exercise_type_distribution: dict
    weekly_stats: List[dict]
    monthly_stats: List[dict]
    calorie_trend: List[dict]
    duration_trend: List[dict]


class UserProfileBase(BaseModel):
    age: Optional[int] = Field(None, gt=0, lt=120, description="年龄")
    gender: Optional[str] = Field(None, description="性别：男/女/其他")
    height: Optional[float] = Field(None, gt=0, lt=300, description="身高（厘米）")
    weight: Optional[float] = Field(None, gt=0, lt=500, description="体重（千克）")
    fitness_goal: Optional[str] = Field(None, description="健身目标：增肌/减脂/塑形/维持健康")
    experience_level: Optional[str] = Field(None, description="运动经验：新手/中级/高级")
    weekly_days: Optional[int] = Field(None, ge=1, le=7, description="每周可运动天数")
    session_duration: Optional[int] = Field(None, gt=0, description="每次运动时长（分钟）")


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileResponse(UserProfileBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class FitnessAdvice(BaseModel):
    gym_plan: dict
    home_plan: dict
    cardio_plan: dict
    flexibility_plan: dict
    safety_tips: list
