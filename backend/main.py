from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, records, advice
import uvicorn

# 导入数据库相关
from database import engine, Base
from models import User, FitnessRecord, UserProfile

# 创建数据库表
Base.metadata.create_all(bind=engine)

app = FastAPI(title="健身打卡 API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(records.router, prefix="/api/records", tags=["记录"])
app.include_router(advice.router)

@app.get("/")
def root():
    return {"message": "健身打卡 API 服务正常运行"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
