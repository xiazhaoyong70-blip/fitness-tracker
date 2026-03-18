# 🏃 健身打卡应用

一个功能完整的健身打卡和管理系统，支持运动记录、数据统计、个性化健身建议等功能。

## ✨ 功能特性

### 核心功能
- 👤 用户注册与登录
- 📝 添加和管理运动记录
- 📊 数据统计与可视化图表
- 💪 个性化健身建议生成
- 📱 响应式设计，完美适配手机和电脑

### 健身建议模块
- 🏋️ 健身房训练计划
- 🏠 居家锻炼方案
- 🏃 有氧运动推荐
- 🧘 柔韧性训练指导
- ⚠️ 运动安全注意事项

## 🛠️ 技术栈

### 前端
- React 18.2.0
- React Router 6.8.1
- ECharts 5.4.2 (数据可视化)
- Axios 1.3.4 (HTTP请求)
- Dayjs 1.11.7 (日期处理)

### 后端
- FastAPI 0.104.1
- SQLAlchemy 2.0.23 (ORM)
- Uvicorn 0.24.0 (ASGI服务器)
- Python-JOSE 3.3.0 (JWT认证)

### 数据库
- SQLite (开发环境)
- 支持 PostgreSQL/MySQL (生产环境)

## 🚀 快速开始

### 环境要求
- Python 3.8+
- Node.js 16+
- npm 或 yarn

### 本地开发

#### 1. 克隆项目
```bash
git clone https://github.com/您的用户名/fitness-tracker.git
cd fitness-tracker
```

#### 2. 后端设置
```bash
cd backend

# 创建虚拟环境（推荐）
python3 -m venv venv
source venv/bin/activate  # macOS/Linux
# 或 .\venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 启动后端服务器
python3 main.py
```

后端将在 http://localhost:8000 运行

API文档: http://localhost:8000/docs

#### 3. 前端设置
```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start
```

前端将在 http://localhost:3000 运行

## 📁 项目结构

```
fitness-tracker/
├── backend/
│   ├── __pycache__/
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── records.py
│   │   └── advice.py
│   ├── .env
│   ├── auth.py
│   ├── create_test_user.py
│   ├── database.py
│   ├── fitness.db
│   ├── main.py
│   ├── models.py
│   ├── requirements.txt
│   └── schemas.py
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Login.js
│   │   │   ├── Profile.js
│   │   │   ├── Records.js
│   │   │   ├── Statistics.js
│   │   │   └── FitnessAdvice.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package-lock.json
│   └── package.json
├── .gitignore
├── DEPLOYMENT.md
├── README.md
└── SHARE.md
```

## 🔧 API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 记录接口
- `POST /api/records/` - 创建运动记录
- `GET /api/records/` - 获取运动记录列表
- `GET /api/records/{id}` - 获取单个记录详情
- `PUT /api/records/{id}` - 更新运动记录
- `DELETE /api/records/{id}` - 删除运动记录

### 统计接口
- `GET /api/records/statistics` - 获取统计数据

### 健身建议接口
- `GET /api/advice/profile` - 获取用户资料
- `POST /api/advice/profile` - 创建或更新用户资料
- `DELETE /api/advice/profile` - 删除用户资料
- `GET /api/advice/generate` - 生成个性化健身建议

## 📖 部署指南

详细的部署步骤请查看 [DEPLOYMENT.md](./DEPLOYMENT.md)

### 推荐部署方案
- **前端**: Vercel / Netlify
- **后端**: Render / Railway
- **数据库**: Supabase (PostgreSQL)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发规范
- 遵循现有的代码风格
- 提交前确保代码可以正常运行
- 添加必要的注释和文档

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，欢迎提交 Issue！

---

**祝您健身愉快！** 💪
