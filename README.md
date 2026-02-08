# CodeSage

<div align="center">

![CodeSage Logo](./app/frontend/public/logo.svg)

**智能AI代码生成助手 | Intelligent AI Code Generation Assistant**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6.svg)](https://www.typescriptlang.org/)

[English](#english) | [中文](#中文)

</div>

---

## 中文

### 📖 项目简介

CodeSage 是一个基于AI的智能代码生成工具，让您通过自然语言描述即可生成完整的HTML/CSS/JavaScript应用。无需编写代码，只需描述您的想法，AI将为您创建可直接运行的网页应用。

### ✨ 核心特性

- 🤖 **多AI模型支持** - 集成Claude 4.5 Sonnet、GPT-5、DeepSeek V3.2、Gemini 2.5 Pro
- ⚡ **流式生成** - 实时查看代码生成过程，提供进度反馈
- 👁️ **即时预览** - 内置iframe预览，代码生成后立即查看效果
- 📝 **代码高亮** - 语法高亮显示，支持代码/预览双视图切换
- 📚 **历史记录** - 自动保存所有生成记录，随时查看和重用
- 🎨 **深浅色主题** - 支持深色/浅色模式切换
- 🌍 **双语支持** - 中文/英文界面切换
- 📱 **响应式设计** - 完美适配桌面、平板和手机

### 🚀 快速开始

#### 前置要求

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- pnpm (推荐) 或 npm

#### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/yourusername/codesage.git
cd codesage
```

2. **配置环境变量**
```bash
# 在项目根目录创建 .env 文件
cp .env.example .env
# 编辑 .env 文件，填入必要的配置
```

3. **启动后端服务**
```bash
cd app/backend
pip install -r requirements.txt
python main.py
# 后端服务运行在 http://localhost:8000
```

4. **启动前端服务**
```bash
cd app/frontend
pnpm install
pnpm run dev
# 前端服务运行在 http://localhost:5173
```

5. **访问应用**

打开浏览器访问 `http://localhost:5173`，登录后即可开始使用。

### 📱 使用指南

#### 1. 登录系统

首次使用需要登录，点击"登录开始使用"按钮，使用MetaGPT账号登录。

#### 2. 描述您的应用

在左侧输入框中，用自然语言描述您想要创建的应用，例如：

```
创建一个待办事项应用，包含以下功能：
- 添加新任务
- 标记任务完成
- 删除任务
- 任务列表显示
- 使用现代化的卡片式设计
```

#### 3. 选择AI模型

从下拉菜单中选择AI模型：
- **Claude 4.5 Sonnet** (推荐) - 代码质量最高
- **GPT-5 Chat** - 稳定性好
- **DeepSeek V3.2** - 成本低
- **Gemini 2.5 Pro** - 多模态能力强

#### 4. 生成代码

点击"生成代码"按钮，AI将开始生成代码。您可以实时看到生成进度：
- 正在初始化AI模型...
- 正在分析需求...
- 正在构建HTML结构...
- 正在编写CSS样式...
- 正在添加JavaScript交互...
- 代码生成完成！

#### 5. 预览与使用

生成完成后，您可以：
- 在**预览**标签页查看应用运行效果
- 在**代码**标签页查看完整代码
- 点击"复制代码"按钮复制代码到剪贴板
- 在历史记录中查看所有生成记录

### 🏗️ 技术架构

```
CodeSage/
├── app/
│   ├── backend/              # FastAPI后端
│   │   ├── core/            # 核心配置
│   │   ├── models/          # 数据模型
│   │   ├── routers/         # API路由
│   │   ├── services/        # 业务逻辑
│   │   └── main.py          # 应用入口
│   └── frontend/            # React前端
│       ├── src/
│       │   ├── components/  # UI组件
│       │   ├── contexts/    # React Context
│       │   ├── pages/       # 页面组件
│       │   └── main.tsx     # 应用入口
│       └── public/          # 静态资源
└── docs/                    # 项目文档
```

**技术栈：**
- **前端**: React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui
- **后端**: FastAPI + SQLAlchemy + PostgreSQL
- **AI集成**: MetaGPT Web SDK
- **认证**: MetaGPT统一认证系统

### 📊 功能特性

| 功能 | 状态 | 说明 |
|------|------|------|
| AI代码生成 | ✅ | 支持4种主流AI模型 |
| 流式输出 | ✅ | 实时查看生成过程 |
| 代码预览 | ✅ | iframe沙箱预览 |
| 历史记录 | ✅ | 自动保存，支持CRUD |
| 主题切换 | ✅ | 深色/浅色模式 |
| 多语言 | ✅ | 中文/英文 |
| 响应式 | ✅ | 支持桌面/移动端 |
| 代码编辑 | 🚧 | 开发中 |
| 代码导出 | 🚧 | 开发中 |
| 代码分享 | 📅 | 计划中 |

### 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

---

## English

### 📖 Introduction

CodeSage is an AI-powered intelligent code generation tool that allows you to create complete HTML/CSS/JavaScript applications through natural language descriptions. No coding required - just describe your ideas, and AI will create ready-to-run web applications for you.

### ✨ Key Features

- 🤖 **Multi-AI Model Support** - Integrated with Claude 4.5 Sonnet, GPT-5, DeepSeek V3.2, Gemini 2.5 Pro
- ⚡ **Streaming Generation** - Real-time code generation with progress feedback
- 👁️ **Instant Preview** - Built-in iframe preview to see results immediately
- 📝 **Code Highlighting** - Syntax highlighting with code/preview dual view
- 📚 **History Management** - Auto-save all generations for easy access and reuse
- 🎨 **Theme Toggle** - Support for dark/light mode switching
- 🌍 **Bilingual Support** - Chinese/English interface switching
- 📱 **Responsive Design** - Perfect for desktop, tablet, and mobile

### 🚀 Quick Start

#### Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- pnpm (recommended) or npm

#### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/codesage.git
cd codesage
```

2. **Configure environment variables**
```bash
# Create .env file in project root
cp .env.example .env
# Edit .env file with necessary configurations
```

3. **Start backend service**
```bash
cd app/backend
pip install -r requirements.txt
python main.py
# Backend runs at http://localhost:8000
```

4. **Start frontend service**
```bash
cd app/frontend
pnpm install
pnpm run dev
# Frontend runs at http://localhost:5173
```

5. **Access the application**

Open your browser and visit `http://localhost:5173`, login to start using.

### 📱 User Guide

#### 1. Login

First-time users need to login. Click "Login to Start" button and use your MetaGPT account.

#### 2. Describe Your App

In the left input area, describe your desired application in natural language, for example:

```
Create a todo application with the following features:
- Add new tasks
- Mark tasks as complete
- Delete tasks
- Display task list
- Use modern card-based design
```

#### 3. Select AI Model

Choose an AI model from the dropdown:
- **Claude 4.5 Sonnet** (Recommended) - Highest code quality
- **GPT-5 Chat** - Best stability
- **DeepSeek V3.2** - Cost-effective
- **Gemini 2.5 Pro** - Strong multimodal capabilities

#### 4. Generate Code

Click "Generate Code" button. AI will start generating code with real-time progress:
- Initializing AI model...
- Analyzing requirements...
- Building HTML structure...
- Writing CSS styles...
- Adding JavaScript interactions...
- Code generation completed!

#### 5. Preview & Use

After generation, you can:
- View the running app in **Preview** tab
- View complete code in **Code** tab
- Click "Copy Code" to copy code to clipboard
- Access all generations in history panel

### 🏗️ Architecture

```
CodeSage/
├── app/
│   ├── backend/              # FastAPI backend
│   │   ├── core/            # Core configuration
│   │   ├── models/          # Data models
│   │   ├── routers/         # API routes
│   │   ├── services/        # Business logic
│   │   └── main.py          # App entry
│   └── frontend/            # React frontend
│       ├── src/
│       │   ├── components/  # UI components
│       │   ├── contexts/    # React Context
│       │   ├── pages/       # Page components
│       │   └── main.tsx     # App entry
│       └── public/          # Static assets
└── docs/                    # Documentation
```

**Tech Stack:**
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS + shadcn/ui
- **Backend**: FastAPI + SQLAlchemy + PostgreSQL
- **AI Integration**: MetaGPT Web SDK
- **Authentication**: MetaGPT unified auth system

### 📊 Feature Status

| Feature | Status | Description |
|---------|--------|-------------|
| AI Code Generation | ✅ | Support 4 mainstream AI models |
| Streaming Output | ✅ | Real-time generation view |
| Code Preview | ✅ | iframe sandbox preview |
| History | ✅ | Auto-save with CRUD support |
| Theme Toggle | ✅ | Dark/light mode |
| Multi-language | ✅ | Chinese/English |
| Responsive | ✅ | Desktop/mobile support |
| Code Editor | 🚧 | In development |
| Code Export | 🚧 | In development |
| Code Sharing | 📅 | Planned |

### 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
