# 健身打卡项目 - 完整部署指南

## 📋 目录
1. [准备项目文件](#1-准备项目文件)
2. [上传到GitHub仓库](#2-上传到github仓库)
3. [部署到免费服务器平台](#3-部署到免费服务器平台)
4. [测试与分享](#4-测试与分享)

---

## 1. 准备项目文件

### 1.1 确保项目正常运行

#### 后端检查
```bash
cd backend
# 检查依赖是否完整
pip3 install -r requirements.txt
# 启动后端服务器
python3 main.py
```

#### 前端检查
```bash
cd frontend
# 安装依赖（如果未安装）
npm install
# 启动前端开发服务器
npm start
```

**验证标准：**
- 后端在 http://localhost:8000 正常运行
- 前端在 http://localhost:3000 正常运行
- 所有功能可以正常使用

### 1.2 更新依赖文件

#### 后端 - requirements.txt
确保包含所有必要依赖：
```
fastapi==0.104.1
uvicorn==0.24.0
sqlalchemy==2.0.23
python-jose==3.3.0
python-multipart==0.0.6
python-dotenv==1.0.0
```

#### 前端 - package.json
确保有 build 脚本：
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

### 1.3 创建部署配置文件

#### 后端部署配置 (backend/vercel.json)
```json
{
  "version": 2,
  "builds": [
    {
      "src": "main.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "main.py"
    }
  ]
}
```

#### 前端部署配置 (frontend/vercel.json)
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "build" }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "dest": "/static/$1"
    },
    {
      "src": ".*",
      "dest": "/index.html"
    }
  ]
}
```

---

## 2. 上传到GitHub仓库

### 2.1 初始化Git仓库

```bash
# 进入项目根目录
cd "/Users/xiazhaoyong/Documents/trae_projects/打卡 测试"

# 初始化Git仓库
git init

# 查看状态
git status
```

### 2.2 配置 .gitignore

确保 `.gitignore` 文件包含以下内容（已存在则无需修改）：
```
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg
venv/
env/
ENV/

# Database
*.db
*.sqlite
*.sqlite3
fitness.db

# Node
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
build/
.DS_Store

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
```

### 2.3 首次提交

```bash
# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "Initial commit - 健身打卡项目"

# 查看提交历史
git log --oneline
```

### 2.4 创建GitHub仓库

**方法一：通过GitHub网页创建**
1. 访问 https://github.com/new
2. 填写仓库名称（如：fitness-tracker）
3. 选择 Public 或 Private
4. 不要勾选 "Initialize this repository"
5. 点击 "Create repository"

**方法二：使用GitHub CLI（需要先安装）**
```bash
# 安装GitHub CLI（macOS）
brew install gh

# 登录
gh auth login

# 创建仓库
gh repo create fitness-tracker --public --source=. --remote=origin
```

### 2.5 推送到远程仓库

```bash
# 添加远程仓库（替换为您的用户名和仓库名）
git remote add origin https://github.com/您的用户名/fitness-tracker.git

# 重命名分支为main（如果需要）
git branch -M main

# 推送到远程仓库
git push -u origin main
```

**如果遇到权限问题：**
- 使用SSH密钥：`git remote set-url origin git@github.com:您的用户名/fitness-tracker.git`
- 或使用个人访问令牌（PAT）进行认证

---

## 3. 部署到免费服务器平台

### 方案一：Vercel（推荐，前后端都支持）

#### 3.1 部署前端到Vercel

**步骤：**
1. 访问 https://vercel.com 并使用GitHub账号登录
2. 点击 "Add New Project"
3. 选择您的GitHub仓库
4. 配置项目：
   - **Project Name**: fitness-tracker-frontend
   - **Framework Preset**: Create React App
   - **Root Directory**: frontend
   - **Build Command**: npm run build
   - **Output Directory**: build
5. 点击 "Deploy"

**配置环境变量（前端）：**
在Vercel项目设置中添加：
```
REACT_APP_API_URL=https://your-backend-url.vercel.app
```

**修改前端API配置：**
创建 `frontend/.env.production`：
```
REACT_APP_API_URL=https://your-backend-url.vercel.app
```

修改前端代码中的API调用（如 `axios.get('/api/...')`）改为：
```javascript
const API_URL = process.env.REACT_APP_API_URL || '';
axios.get(`${API_URL}/api/...`)
```

#### 3.2 部署后端到Vercel

**注意：** Vercel主要用于Serverless函数，对于完整的FastAPI应用，推荐使用Render或Railway。

**使用Render部署后端：**

1. 访问 https://render.com 并使用GitHub账号登录
2. 点击 "New +" → "Web Service"
3. 选择您的GitHub仓库
4. 配置项目：
   - **Name**: fitness-tracker-backend
   - **Region**: 选择离您最近的区域
   - **Branch**: main
   - **Root Directory**: backend
   - **Runtime**: Python 3
   - **Build Command**: pip install -r requirements.txt
   - **Start Command**: uvicorn main:app --host 0.0.0.0 --port $PORT
5. 点击 "Create Web Service"

**添加环境变量（后端）：**
在Render项目设置中添加：
```
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 方案二：Netlify + Railway

#### 3.1 部署前端到Netlify

1. 访问 https://www.netlify.com 并登录
2. 点击 "Add new site" → "Import an existing project"
3. 连接GitHub并选择仓库
4. 配置：
   - **Base directory**: frontend
   - **Build command**: npm run build
   - **Publish directory**: frontend/build
5. 点击 "Deploy site"

#### 3.2 部署后端到Railway

1. 访问 https://railway.app 并登录
2. 点击 "New Project" → "Deploy from repo"
3. 选择GitHub仓库
4. 配置：
   - **Root Directory**: backend
   - **Start Command**: python main.py
5. 部署后，在项目设置中添加环境变量

### 方案三：GitHub Pages（仅前端）

**注意：** GitHub Pages只支持静态站点，后端需要单独部署。

1. 修改 `frontend/package.json`，添加：
```json
{
  "homepage": "https://您的用户名.github.io/fitness-tracker",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

2. 安装 gh-pages：
```bash
cd frontend
npm install --save-dev gh-pages
```

3. 部署：
```bash
npm run deploy
```

---

## 4. 测试与分享

### 4.1 测试部署后的功能

#### 前端测试清单
- [ ] 页面可以正常加载
- [ ] 登录/注册功能正常
- [ ] 导航菜单正常工作
- [ ] 记录添加功能正常
- [ ] 统计图表正常显示
- [ ] 健身建议功能正常
- [ ] 响应式布局在不同设备上正常

#### 后端测试清单
- [ ] API文档可访问（https://your-backend-url/docs）
- [ ] 认证API正常
- [ ] 记录API正常
- [ ] 统计API正常
- [ ] 健身建议API正常
- [ ] 数据库持久化正常

### 4.2 性能检查

**使用Lighthouse检查前端性能：**
1. 在Chrome中打开部署后的网站
2. 按F12打开开发者工具
3. 切换到Lighthouse标签
4. 点击 "Generate report"
5. 检查Performance、Accessibility、Best Practices、SEO分数

### 4.3 生成分享链接

**Vercel:**
- 部署完成后，Vercel会提供一个类似 `https://fitness-tracker-frontend.vercel.app` 的链接
- 可以在项目设置中自定义域名

**Netlify:**
- 提供类似 `https://fitness-tracker-12345.netlify.app` 的链接
- 支持自定义域名

**Render:**
- 后端会有类似 `https://fitness-tracker-backend.onrender.com` 的链接

### 4.4 分享准备

创建一个简单的分享说明文档 `SHARE.md`：
```markdown
# 健身打卡 - 分享链接

🌐 访问地址：https://your-frontend-url.vercel.app

## 功能说明
- 📝 记录运动数据
- 📊 查看统计图表
- 💪 获取个性化健身建议
- 📱 响应式设计，支持手机访问

## 测试账号（如果需要）
- 用户名：demo
- 密码：demo123
```

### 4.5 持续部署

**配置自动部署：**
- Vercel/Netlify/Render 默认在push到main分支时自动部署
- 可以在设置中配置部署分支和触发条件

---

## 📌 常见问题

### Q: 部署后前端无法连接后端？
A: 检查前端的API_URL环境变量是否正确配置为后端的部署地址。

### Q: 数据库文件在部署后丢失？
A: 免费平台的文件系统是临时的，建议使用 PostgreSQL/MySQL 等外部数据库（如 Supabase, PlanetScale）。

### Q: 如何处理环境变量中的敏感信息？
A: 不要将 `.env` 文件提交到Git，在部署平台的设置中配置环境变量。

### Q: 部署速度慢怎么办？
A: 确保 `.gitignore` 正确排除了 `node_modules` 和 `__pycache__`。

---

## 🎉 完成！

恭喜您成功部署了健身打卡项目！现在您可以：
- 📢 分享链接给朋友使用
- 🐛 收集反馈并修复问题
- 🚀 添加新功能
- 📈 监控使用情况

祝您使用愉快！
