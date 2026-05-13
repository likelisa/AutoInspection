# 自动化巡检 Agent（前端原型）

这是一个基于 `React + Vite` 的前端原型项目，用于演示：

- 巡检任务中心（任务创建、筛选、任务状态）
- 执行引擎（任务执行仿真、步骤日志、运行历史）
- 异常通知与记录（与任务中心联动筛选、异常处理状态）
- 运营分析看板（图表化展示）

## 1. 环境要求

- Node.js 18+（建议 20+）
- npm 9+

## 2. 安装与启动

```bash
npm install
cp .env.example .env
npm run dev
```

启动后访问：

- http://localhost:5173

## 3. 配置 LLM 测试解析

当前“自然语言创建任务”的“解析任务”按钮支持直连 OpenAI 兼容接口做本地测试。

`.env` 需要配置：

```bash
VITE_LLM_BASE_URL=https://api.openai.com/v1
VITE_LLM_API_KEY=your_api_key_here
VITE_LLM_MODEL=gpt-4.1-mini
```

说明：

- 若 `.env` 三个变量都已配置，前端会调用 `POST {VITE_LLM_BASE_URL}/chat/completions`
- 若未配置，页面会自动回退到本地 mock 解析逻辑
- 当前是前端直连方案，仅适合本地测试；生产环境应改为后端代理，避免暴露 API Key

## 4. 生产构建

```bash
npm run build
```

构建产物在 `dist/` 目录。

## 5. 本地预览构建产物

```bash
npm run preview
```

## 6. 对外分发（给他人本地试用）

推荐分发源码包（不含 `node_modules`）：

1. 压缩项目目录（排除 `.git` 与 `node_modules`）。
2. 对方解压后执行：

```bash
npm install
npm run dev
```

## 7. 主要目录说明

- `src/App.jsx`：主要页面与交互逻辑
- `src/styles.css`：页面样式
- `dist/`：构建输出目录

## 8. 说明

- 当前执行引擎为前端仿真执行，不依赖后端任务调度服务。
- 异常通知与记录页面包含 mock case，并与任务中心状态联动展示。
