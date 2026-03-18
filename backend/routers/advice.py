from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from auth import get_current_user
from models import User, UserProfile
from schemas import (
    UserProfileCreate, UserProfileUpdate, UserProfileResponse, FitnessAdvice
)

router = APIRouter(prefix="/api/advice", tags=["健身建议"])


def generate_fitness_advice(profile: Optional[UserProfile]) -> FitnessAdvice:
    age = profile.age if profile else 30
    gender = profile.gender if profile else "男"
    height = profile.height if profile else 170
    weight = profile.weight if profile else 70
    fitness_goal = profile.fitness_goal if profile else "维持健康"
    experience_level = profile.experience_level if profile else "新手"
    weekly_days = profile.weekly_days if profile else 3
    session_duration = profile.session_duration if profile else 45

    bmi = weight / ((height / 100) ** 2) if height and weight else 22

    gym_plan = _generate_gym_plan(fitness_goal, experience_level, weekly_days, session_duration)
    home_plan = _generate_home_plan(fitness_goal, experience_level, weekly_days, session_duration)
    cardio_plan = _generate_cardio_plan(fitness_goal, experience_level, weekly_days, session_duration)
    flexibility_plan = _generate_flexibility_plan(fitness_goal, experience_level)
    safety_tips = _generate_safety_tips(age, bmi, experience_level)

    return FitnessAdvice(
        gym_plan=gym_plan,
        home_plan=home_plan,
        cardio_plan=cardio_plan,
        flexibility_plan=flexibility_plan,
        safety_tips=safety_tips
    )


def _generate_gym_plan(goal: str, level: str, days: int, duration: int) -> dict:
    plans = {
        "增肌": {
            "新手": {
                "split": "全身训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "杠铃深蹲", "sets": 3, "reps": "8-12", "rest": "90秒"},
                    {"name": "卧推", "sets": 3, "reps": "8-12", "rest": "90秒"},
                    {"name": "硬拉", "sets": 3, "reps": "6-10", "rest": "120秒"},
                    {"name": "坐姿划船", "sets": 3, "reps": "10-12", "rest": "60秒"},
                    {"name": "肩部推举", "sets": 3, "reps": "10-12", "rest": "60秒"}
                ]
            },
            "中级": {
                "split": "上下半身分练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "杠铃深蹲", "sets": 4, "reps": "6-10", "rest": "120秒"},
                    {"name": "罗马尼亚硬拉", "sets": 4, "reps": "8-10", "rest": "90秒"},
                    {"name": "腿举", "sets": 3, "reps": "10-15", "rest": "60秒"},
                    {"name": "卧推", "sets": 4, "reps": "6-10", "rest": "120秒"},
                    {"name": "引体向上", "sets": 4, "reps": "8-12", "rest": "90秒"}
                ]
            },
            "高级": {
                "split": "推拉腿分练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "大重量深蹲", "sets": 5, "reps": "3-6", "rest": "180秒"},
                    {"name": "大重量卧推", "sets": 5, "reps": "3-6", "rest": "180秒"},
                    {"name": "传统硬拉", "sets": 5, "reps": "3-5", "rest": "240秒"},
                    {"name": "超级组训练", "sets": 4, "reps": "8-12", "rest": "60秒"}
                ]
            }
        },
        "减脂": {
            "新手": {
                "split": "循环训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "哑铃深蹲跳", "sets": 3, "reps": "12-15", "rest": "45秒"},
                    {"name": "俯卧撑", "sets": 3, "reps": "10-12", "rest": "45秒"},
                    {"name": "划船机", "sets": 3, "reps": "10-12", "rest": "45秒"},
                    {"name": "平板支撑", "sets": 3, "reps": "45秒", "rest": "30秒"}
                ]
            },
            "中级": {
                "split": "HIIT + 力量",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "壶铃摆动", "sets": 4, "reps": "15-20", "rest": "30秒"},
                    {"name": "战绳", "sets": 4, "reps": "30秒", "rest": "30秒"},
                    {"name": "跳箱", "sets": 4, "reps": "10-12", "rest": "45秒"}
                ]
            },
            "高级": {
                "split": "功能性训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "综合训练", "sets": 5, "reps": "20分钟", "rest": "60秒"}
                ]
            }
        },
        "塑形": {
            "新手": {
                "split": "全身塑形",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "哑铃深蹲", "sets": 3, "reps": "12-15", "rest": "45秒"},
                    {"name": "哑铃弯举", "sets": 3, "reps": "12-15", "rest": "45秒"},
                    {"name": "三头肌下压", "sets": 3, "reps": "12-15", "rest": "45秒"}
                ]
            },
            "中级": {
                "split": "部位塑形",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "保加利亚深蹲", "sets": 4, "reps": "12-15", "rest": "45秒"},
                    {"name": "绳索夹胸", "sets": 4, "reps": "12-15", "rest": "45秒"}
                ]
            },
            "高级": {
                "split": "精细塑形",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "孤立动作", "sets": 5, "reps": "15-20", "rest": "30秒"}
                ]
            }
        },
        "维持健康": {
            "新手": {
                "split": "基础训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "徒手深蹲", "sets": 2, "reps": "10-15", "rest": "30秒"},
                    {"name": "俯卧撑", "sets": 2, "reps": "8-12", "rest": "30秒"},
                    {"name": "哑铃划船", "sets": 2, "reps": "10-12", "rest": "30秒"}
                ]
            },
            "中级": {
                "split": "综合训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "轻重量复合动作", "sets": 3, "reps": "10-12", "rest": "60秒"}
                ]
            },
            "高级": {
                "split": "均衡训练",
                "frequency": f"每周{days}次",
                "exercises": [
                    {"name": "全面训练", "sets": 3, "reps": "10-15", "rest": "60秒"}
                ]
            }
        }
    }

    goal_plan = plans.get(goal, plans["维持健康"])
    return goal_plan.get(level, goal_plan["新手"])


def _generate_home_plan(goal: str, level: str, days: int, duration: int) -> dict:
    return {
        "description": "居家锻炼方案",
        "frequency": f"每周{days}次，每次{duration}分钟",
        "exercises": [
            {
                "name": "徒手深蹲",
                "description": "双脚与肩同宽，下蹲至大腿平行于地面",
                "sets": 3,
                "reps": "12-15" if level == "新手" else "15-20",
                "rest": "45秒"
            },
            {
                "name": "俯卧撑",
                "description": "身体呈一条直线，下降至胸部接近地面",
                "sets": 3,
                "reps": "8-12" if level == "新手" else "12-15",
                "rest": "45秒"
            },
            {
                "name": "平板支撑",
                "description": "保持核心收紧，身体呈一条直线",
                "sets": 3,
                "reps": "30-45秒" if level == "新手" else "45-60秒",
                "rest": "30秒"
            },
            {
                "name": "仰卧起坐",
                "description": "仰卧屈膝，起身时收缩腹肌",
                "sets": 3,
                "reps": "10-15" if level == "新手" else "15-20",
                "rest": "30秒"
            },
            {
                "name": "弓步蹲",
                "description": "前后脚交替，下蹲至膝盖接近地面",
                "sets": 3,
                "reps": "10-12/腿" if level == "新手" else "12-15/腿",
                "rest": "45秒"
            }
        ]
    }


def _generate_cardio_plan(goal: str, level: str, days: int, duration: int) -> dict:
    cardio_options = {
        "增肌": {
            "type": "低强度有氧",
            "frequency": f"每周{min(days, 3)}次",
            "duration": "20-30分钟/次",
            "options": [
                "快走",
                "椭圆机（低阻力）",
                "游泳（慢游）",
                "骑行（平路）"
            ],
            "intensity": "心率保持在最大心率的50-60%"
        },
        "减脂": {
            "type": "HIIT + 稳态有氧",
            "frequency": f"每周{days}次",
            "duration": "30-45分钟/次",
            "options": [
                "跑步（间歇跑）",
                "跳绳",
                "HIIT训练",
                "动感单车",
                "游泳（快速游）"
            ],
            "intensity": "HIIT: 最大心率80-90%, 稳态: 60-70%"
        },
        "塑形": {
            "type": "中等强度有氧",
            "frequency": f"每周{days}次",
            "duration": "30-40分钟/次",
            "options": [
                "慢跑",
                "游泳",
                "骑行",
                "椭圆机",
                "登山"
            ],
            "intensity": "心率保持在最大心率的60-75%"
        },
        "维持健康": {
            "type": "轻松有氧",
            "frequency": f"每周{days}次",
            "duration": "25-35分钟/次",
            "options": [
                "快走",
                "骑行",
                "游泳",
                "广场舞",
                "太极拳"
            ],
            "intensity": "心率保持在最大心率的50-65%"
        }
    }

    return cardio_options.get(goal, cardio_options["维持健康"])


def _generate_flexibility_plan(goal: str, level: str) -> dict:
    return {
        "description": "柔韧性训练建议",
        "frequency": "每天或每次运动后",
        "duration": "10-15分钟",
        "exercises": [
            {
                "name": "颈部拉伸",
                "description": "缓慢向左右、前后倾斜头部，保持15-30秒",
                "hold": "15-30秒"
            },
            {
                "name": "肩部拉伸",
                "description": "一手横过胸前，另一手轻轻拉动，保持15-30秒",
                "hold": "15-30秒"
            },
            {
                "name": "胸部拉伸",
                "description": "双手在身后相握，挺胸抬头，保持15-30秒",
                "hold": "15-30秒"
            },
            {
                "name": "背部拉伸",
                "description": "坐姿，双腿伸直，身体向前倾，双手触碰脚尖",
                "hold": "20-30秒"
            },
            {
                "name": "大腿前侧拉伸",
                "description": "单脚站立，另一脚向后弯曲，手抓住脚踝",
                "hold": "15-30秒/侧"
            },
            {
                "name": "大腿后侧拉伸",
                "description": "一腿伸直，一腿弯曲，身体前倾",
                "hold": "20-30秒/侧"
            },
            {
                "name": "小腿拉伸",
                "description": "面对墙壁，一腿在前，一腿在后，后腿伸直",
                "hold": "20-30秒/侧"
            }
        ],
        "yoga_recommendation": [
            "拜日式",
            "下犬式",
            "猫牛式",
            "战士一式",
            "婴儿式放松"
        ]
    }


def _generate_safety_tips(age: int, bmi: float, level: str) -> list:
    tips = [
        "运动前必须进行5-10分钟的热身运动，包括轻度有氧和动态拉伸",
        "运动后进行5-10分钟的静态拉伸，帮助肌肉恢复",
        "保持正确的动作姿势，避免因姿势错误导致的运动损伤",
        "循序渐进增加运动强度，不要急于求成",
        "运动过程中注意补水，每15-20分钟补充少量水分",
        "保证充足的睡眠，有助于身体恢复和肌肉生长",
        "合理搭配饮食，确保摄入足够的蛋白质、碳水化合物和健康脂肪",
        "如果感到不适或疼痛，立即停止运动并寻求专业指导"
    ]

    if age > 40:
        tips.append("建议在开始新的健身计划前进行体检，咨询医生意见")
        tips.append("运动时特别注意监测心率，避免过度劳累")

    if bmi > 28:
        tips.append("体重较大，建议从低冲击运动开始（游泳、椭圆机）")
        tips.append("注意保护膝关节，避免长时间跑跳")

    if level == "新手":
        tips.append("新手建议从较轻的重量和较短的时间开始")
        tips.append("可以考虑聘请专业教练指导基础动作")

    return tips


@router.get("/profile", response_model=UserProfileResponse)
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="用户资料不存在")
    return profile


@router.post("/profile", response_model=UserProfileResponse)
async def create_or_update_profile(
    profile_data: UserProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    if profile:
        for key, value in profile_data.dict(exclude_unset=True).items():
            setattr(profile, key, value)
    else:
        profile = UserProfile(user_id=current_user.id, **profile_data.dict())
        db.add(profile)
    
    db.commit()
    db.refresh(profile)
    return profile


@router.delete("/profile")
async def delete_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile:
        db.delete(profile)
        db.commit()
    return {"message": "用户资料已删除"}


@router.get("/generate", response_model=FitnessAdvice)
async def get_fitness_advice(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    return generate_fitness_advice(profile)
