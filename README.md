# GrowthPath

基于「擅长 x 喜欢」双轴模型的个人成长平台。发现你的核心竞争力，找到真正值得投入的方向。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vue 3 + TypeScript + Vite + Pinia + Chart.js |
| 后端 | Node.js + Express + TypeScript + Knex.js |
| 数据库 | MySQL 8.0 + Redis 7 |
| 共享 | pnpm workspace monorepo + shared types |

## 项目结构

```
growthpath/
├── packages/
│   ├── shared/       # 共享类型定义（API DTO、枚举、工具函数）
│   ├── server/       # Express + TypeScript 后端
│   └── client/       # Vue 3 + Vite 前端
├── database/
│   ├── migrations/   # MySQL DDL 迁移脚本
│   └── seeds/        # 种子数据（技能、职业路径）
└── docker-compose.yml
```

## 快速启动

```bash
# 1. 安装依赖
pnpm install

# 2. 启动本地数据库
docker-compose up -d

# 3. 执行数据库迁移
pnpm db:migrate
pnpm db:seed

# 4. 复制环境变量
cp .env.example .env

# 5. 启动开发服务器
pnpm dev
```

- 前端：http://localhost:5173
- 后端：http://localhost:3000
- 健康检查：http://localhost:3000/health

## 数据库

MySQL 8.0，10 张表：

- `users`, `refresh_tokens` — 用户与认证
- `skill_categories`, `skills`, `behavioral_statements`, `statement_skill_mapping` — 技能体系
- `user_assessments`, `user_statement_answers`, `user_skill_ratings` — 评测数据
- `career_paths`, `career_skill_mapping` — 职业推荐
- `user_avoid_items` — 不适合清单
