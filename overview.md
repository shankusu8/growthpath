# GrowthPath — Phase 4 完成总结

## 项目概述

**GrowthPath** 是一个个人成长网站，核心目标：帮用户找到擅长且喜欢的事业方向。通过 120 题行为评测，从「熟练度 × 喜欢度」双维度分析，输出四象限定位 + 40 项技能评分 + 12 条职业路径推荐。

---

## 四个阶段回顾

| 阶段 | 内容 | 状态 |
|------|------|------|
| Phase 1 | 数据层 + JWT 认证 | ✅ 完成 |
| Phase 2 | 120 题评测交互 + 报告可视化 | ✅ 完成 |
| Phase 3 | 不适合清单 CRUD + 断点续评 + 键盘快捷键 | ✅ 完成 |
| Phase 4 | JSON 文件数据库 + 端到端验证 | ✅ 完成 |

---

## Phase 4 核心成果

### 自研 JSON 文件数据库引擎

由于 Docker/MySQL/better-sqlite3 均不可用（沙箱限制 + native 编译失败），自研了一套 **knex 兼容的 JSON 文件数据库**：

- **~600 行 TypeScript**，零 native 依赖
- 支持完整链式 API：`select().where().join().orderBy().first().insert().update().del().count()`
- 支持 `onConflict().merge()` upsert 语义
- 支持 `db.raw()` 返回 thenable 对象
- 13 个 JSON 数据文件持久化在 `packages/server/.data/`

### 密码安全
- `crypto.scrypt`（Node.js 内置）替代 bcrypt，零编译依赖

### 端到端验证 (10/10 通过)

```
1. Register: OK (201)
2. Login: OK (JWT token)
3. Statements: OK (120 条行为描述)
4. Create Assessment: OK (mode=quick)
5. Submit Statements: OK (5/5 sample)
6. Progress: OK (answered=5)
7. Careers: OK (12 职业路径)
8. Add Avoid: OK (201)
9. List Avoid: OK (1 item)
10. My Assessments: OK (1 assessment)
```

---

## 技术栈

### 后端 (packages/server)
- **Runtime**: Node.js 22 + TypeScript
- **Framework**: Express.js
- **Database**: 自研 JSON 文件数据库 (knex 兼容 API)
- **Auth**: JWT (access + refresh token)
- **Security**: Helmet, CORS, Rate Limiting, scrypt 密码哈希
- **Validation**: Zod schema

### 前端 (packages/client)
- **Framework**: Vue 3 + TypeScript
- **Build**: Vite
- **State**: Pinia
- **Router**: Vue Router 4 (路由守卫)
- **Chart**: Chart.js (散点图四象限可视化)

### 共享 (packages/shared)
- TypeScript 类型定义包
- Zod schema 验证

### Monorepo
- pnpm workspace
- 3 packages: shared / server / client
- workspace:* 依赖

---

## 当前运行状态

- **后端**: `http://localhost:3008` (Express + JSON DB)
- **前端**: `http://localhost:5173` (Vite dev server, proxy → 3008)
- **TypeScript**: 三包编译零错误

---

## 功能清单

### 用户认证
- 注册（email + password + nickname）
- 登录（JWT access + refresh token）
- 路由守卫保护需认证页面

### 评测系统
- 120 道行为描述题，5 个分类标签页
- 熟练度 (1-5) × 喜欢度 (1-5) 双维度打分
- 断点续评：恢复上次未完成的评测
- 键盘快捷键：1-5 熟练度 / Shift+1-5 喜欢度 / ←→ 切换 / Enter 下一题
- 提交即自动保存

### 报告可视化
- 四象限统计网格（核心区/赚钱区/成长区/避开区）
- Chart.js 散点图（x=熟练度, y=喜欢度，象限分色）
- 40 项技能评分排行（双进度条）
- 12 条职业路径推荐（匹配度 + 核心/潜力技能标签）

### 不适合清单
- 添加不适合的技能或职业
- 列表展示 + 软删除
- 空状态引导

---

## 下一步方向建议

1. **Dashboard 首页** — 评测历史列表、多版本对比、快速入口
2. **生产部署准备** — Docker 化、环境变量配置、Nginx 反代
3. **数据库迁移路径** — 当 MySQL/PostgreSQL 可用时，切换回 knex 原生驱动
4. **UI 打磨** — 响应式适配、暗色主题、动画过渡
5. **功能扩展** — 技能成长计划、职业路径详情页、社区分享
