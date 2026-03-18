from database import SessionLocal
from models import User
from auth import get_password_hash

def create_test_user():
    db = SessionLocal()
    try:
        # 检查用户是否已存在
        existing_user = db.query(User).filter(User.username == "test").first()
        if existing_user:
            print("测试用户已存在")
            return
        
        # 创建测试用户
        hashed_password = get_password_hash("123456")
        test_user = User(
            username="test",
            email="test@example.com",
            full_name="测试用户",
            hashed_password=hashed_password
        )
        db.add(test_user)
        db.commit()
        db.refresh(test_user)
        print(f"测试用户创建成功: {test_user.username}")
    except Exception as e:
        print(f"创建失败: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_test_user()
