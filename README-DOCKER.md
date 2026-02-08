# CodeSage - Docker部署指南

本文档提供使用Docker部署CodeSage应用的详细说明。

## 前提条件

- 已安装Docker和Docker Compose
- 已配置好环境变量

## 快速开始

1. 构建并启动服务：
```bash
docker-compose up -d
```

2. 查看服务状态：
```bash
docker-compose ps
```

3. 查看日志：
```bash
docker-compose logs -f
```

4. 停止服务：
```bash
docker-compose down
```

## 服务说明

- **frontend**: React前端应用，运行在端口3000
- **backend**: FastAPI后端服务，运行在端口8000

## 环境变量配置

请确保在项目根目录创建`.env`文件，包含必要的环境变量。

## 故障排除

如果遇到问题，请检查：
1. Docker服务是否正常运行
2. 端口是否被占用
3. 环境变量是否正确配置