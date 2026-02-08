"""
数据库初始化脚本
用于创建所有必要的数据库表
"""
import asyncio
import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from models.code_generations import Base

# 从环境变量获取数据库URL
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://aicode:aicode123@localhost:5432/aicode_db"
)

# 将postgresql://转换为postgresql+asyncpg://用于异步连接
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

async def init_database():
    """初始化数据库表"""
    print(f"连接数据库: {DATABASE_URL}")
    
    try:
        engine = create_async_engine(DATABASE_URL, echo=True)
        
        async with engine.begin() as conn:
            # 创建所有表
            await conn.run_sync(Base.metadata.create_all)
        
        print("✅ 数据库表创建成功！")
        await engine.dispose()
        
    except Exception as e:
        print(f"❌ 数据库初始化失败: {e}")
        raise

if __name__ == "__main__":
    asyncio.run(init_database())