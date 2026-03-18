from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import Optional, List
from datetime import datetime, timedelta
from collections import defaultdict

from database import get_db
from models import User, FitnessRecord, EXERCISE_TYPES, INTENSITY_LEVELS
from schemas import (
    FitnessRecordCreate, FitnessRecordUpdate, FitnessRecordResponse,
    FitnessRecordListResponse, StatisticsQuery, StatisticsResponse
)
from auth import get_current_active_user

router = APIRouter()


@router.post("/", response_model=FitnessRecordResponse, status_code=status.HTTP_201_CREATED)
async def create_record(
    record: FitnessRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db_record = FitnessRecord(
        user_id=current_user.id,
        exercise_type=record.exercise_type,
        start_time=record.start_time,
        end_time=record.end_time,
        duration_minutes=record.duration_minutes,
        calories=record.calories,
        intensity=record.intensity,
        notes=record.notes
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


@router.get("/", response_model=FitnessRecordListResponse)
async def get_records(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    exercise_type: Optional[str] = Query(None, description="运动类型筛选"),
    start_date: Optional[datetime] = Query(None, description="开始日期"),
    end_date: Optional[datetime] = Query(None, description="结束日期"),
    keyword: Optional[str] = Query(None, description="关键词搜索备注"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(FitnessRecord).filter(FitnessRecord.user_id == current_user.id)
    
    if exercise_type:
        query = query.filter(FitnessRecord.exercise_type == exercise_type)
    
    if start_date:
        query = query.filter(FitnessRecord.start_time >= start_date)
    
    if end_date:
        query = query.filter(FitnessRecord.start_time <= end_date)
    
    if keyword:
        query = query.filter(FitnessRecord.notes.ilike(f"%{keyword}%"))
    
    total = query.count()
    records = query.order_by(FitnessRecord.start_time.desc()).offset((page - 1) * page_size).limit(page_size).all()
    
    return FitnessRecordListResponse(total=total, records=records)


@router.get("/exercise-types")
async def get_exercise_types():
    return {"types": EXERCISE_TYPES}


@router.get("/intensity-levels")
async def get_intensity_levels():
    return {"levels": INTENSITY_LEVELS}


@router.get("/statistics")
async def get_statistics(
    period: str = Query("month", description="统计周期：week, month, quarter, year"),
    start_date: Optional[datetime] = Query(None, description="开始日期"),
    end_date: Optional[datetime] = Query(None, description="结束日期"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(FitnessRecord).filter(FitnessRecord.user_id == current_user.id)
    
    if start_date:
        query = query.filter(FitnessRecord.start_time >= start_date)
    if end_date:
        query = query.filter(FitnessRecord.start_time <= end_date)
    
    records = query.all()
    
    total_records = len(records)
    total_duration = sum(r.duration_minutes for r in records) if records else 0
    total_calories = sum(r.calories for r in records) if records else 0.0
    
    type_counts = defaultdict(int)
    most_frequent = None
    max_count = 0
    
    for r in records:
        type_counts[r.exercise_type] += 1
        if type_counts[r.exercise_type] > max_count:
            max_count = type_counts[r.exercise_type]
            most_frequent = r.exercise_type
    
    weekly_stats = []
    monthly_stats = []
    calorie_trend = []
    duration_trend = []
    
    if records:
        date_groups = defaultdict(lambda: {"calories": 0.0, "duration": 0})
        for r in records:
            date_key = r.start_time.strftime("%Y-%m-%d")
            date_groups[date_key]["calories"] += r.calories
            date_groups[date_key]["duration"] += r.duration_minutes
        
        sorted_dates = sorted(date_groups.keys())
        calorie_trend = [{"date": d, "calories": date_groups[d]["calories"]} for d in sorted_dates]
        duration_trend = [{"date": d, "duration": date_groups[d]["duration"]} for d in sorted_dates]
        
        week_groups = defaultdict(lambda: {"count": 0, "duration": 0})
        month_groups = defaultdict(lambda: {"count": 0, "duration": 0})
        
        for r in records:
            week_key = r.start_time.strftime("%Y-%W")
            month_key = r.start_time.strftime("%Y-%m")
            week_groups[week_key]["count"] += 1
            week_groups[week_key]["duration"] += r.duration_minutes
            month_groups[month_key]["count"] += 1
            month_groups[month_key]["duration"] += r.duration_minutes
        
        weekly_stats = [{"week": k, "count": v["count"], "duration": v["duration"]} for k, v in sorted(week_groups.items())]
        monthly_stats = [{"month": k, "count": v["count"], "duration": v["duration"]} for k, v in sorted(month_groups.items())]
    
    return {
        "total_records": total_records,
        "total_duration": total_duration,
        "total_calories": total_calories,
        "most_frequent_exercise": most_frequent,
        "exercise_type_distribution": dict(type_counts),
        "weekly_stats": weekly_stats,
        "monthly_stats": monthly_stats,
        "calorie_trend": calorie_trend,
        "duration_trend": duration_trend
    }


@router.get("/{record_id}", response_model=FitnessRecordResponse)
async def get_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    record = db.query(FitnessRecord).filter(
        FitnessRecord.id == record_id,
        FitnessRecord.user_id == current_user.id
    ).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="记录不存在"
        )
    return record


@router.put("/{record_id}", response_model=FitnessRecordResponse)
async def update_record(
    record_id: int,
    record_update: FitnessRecordUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    record = db.query(FitnessRecord).filter(
        FitnessRecord.id == record_id,
        FitnessRecord.user_id == current_user.id
    ).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="记录不存在"
        )
    
    update_data = record_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(record, key, value)
    
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}")
async def delete_record(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    record = db.query(FitnessRecord).filter(
        FitnessRecord.id == record_id,
        FitnessRecord.user_id == current_user.id
    ).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="记录不存在"
        )
    db.delete(record)
    db.commit()
    return {"message": "删除成功"}


@router.get("/export/data")
async def export_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    records = db.query(FitnessRecord).filter(FitnessRecord.user_id == current_user.id).all()
    
    export_data = {
        "user": {
            "username": current_user.username,
            "email": current_user.email,
            "full_name": current_user.full_name
        },
        "records": [
            {
                "exercise_type": r.exercise_type,
                "start_time": r.start_time.isoformat() if r.start_time else None,
                "end_time": r.end_time.isoformat() if r.end_time else None,
                "duration_minutes": r.duration_minutes,
                "calories": r.calories,
                "intensity": r.intensity,
                "notes": r.notes,
                "created_at": r.created_at.isoformat() if r.created_at else None
            }
            for r in records
        ]
    }
    
    return export_data
