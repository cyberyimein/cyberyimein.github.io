# Pelago：面向 AI 编程的活架构驾驶舱与动态测试义务引擎

Pelago v2 是一个面向 AI 编程时代的代码活架构透视仪、动态测试义务引擎与报告导出工具，现已在 [GitHub](https://github.com/cyberyimein/Pelago) 公开（`v2.0.0-alpha.0`）。旧版面向“先写 Spec 再实现”的瀑布式档案工具（v1）已归档至 `archive/v1` 分支；v2 已完成 Phase 1–4 全部核心能力，通过 146 条自动化测试与自身 `agcs check --tier all` 0 违例自检。

## 背景与目标

TeaForge 将自动化测试整理为可审计的 PCL 与覆盖率证据；Pelago v1 曾尝试把这套表达前移为“先写重文档、再写代码”的 Issue 档案流。但在高频 AI 协作中，人工先维护静态规格往往跟不上代码演进速度，真正紧迫的问题变成了两个：**AI 刚刚到底改了哪些架构和链路？哪些关键分支与副作用还缺少真实测试证据？**

Pelago v2 由此转向 **Code-First（代码即事实）**：不再要求先手写重型 Spec，而是通过显式静态分析直接从真实代码生成可钻取的活架构快照，对比结构级 Diff，锚定 AI 语义说明是否过期，并自动派生与核销测试义务。它仍作为个人开发流程的 Side B 独立演进，不属于 AnomaloHaris 的 Runtime 分支。

## 设计与实现

Pelago v2 以语言无关的 `GraphSnapshot` IR 为核心，由显式 CLI（`pelago sync`）或本地 HTTP API（`POST /api/sync`）驱动更新，并将快照压缩为紧凑 `.json.gz` 原子存入目标仓库 `.pelago/snapshots/`：

- **双语混合静态分析**：Node.js / TypeScript / Vue SFC 使用 TypeScript Compiler API（支持双 `<script>` 精确行号映射与组件入口）；Python 使用零第三方依赖的内置 `ast` 分析器（支持 FastAPI/Flask/CLI 入口、`if/match/except/raise` 分支、IO、多根导入解析与单文件语法错误降级）。单次同步可自动融合前后端混合全栈仓库，并按 `.gitignore`、嵌套 `**/tests/**` 与常见产物目录去噪。
- **语义锚定与动态测试义务**：模块与函数自动提取 JSDoc / docstring 首句、私有性及角色标签（`http-entry` / `ui-component` / `db-io` / `http-io` / `file-io` / `state-store` 等），人工或外部 Agent 补写的摘要通过 `astFingerprint` 锚定代码，代码变更未同步摘要即标 `stale`。测试义务从入口、分支、IO 与变更影响面自动派生，可叠加真实覆盖率、测试报告与 Agics（`agcs`）门禁 JSON 核销。
- **Three.js 2D / 3D 活架构画布**：Vue 3 + Three.js 前端以自研子系统岛屿 + 架构分层泳道布局替代通用图布局库，支持 `2D 平面 ↔ 3D 立体分层` 双相机平滑切换、锁框语义缩放 HUD（`minimal / compact / full`）、`Domain / Diff / Health` 配色透镜、模块展开 `220×72` 人话卡片网格、调用链通电高亮、横向时序泳道与历史快照 `Prev / Next` 回放。

## 当前能力

- **全栈混合仓库扫描与紧凑存储**：`pelago init | sync | serve | export | annotations todo`，支持 `language: auto | node | python | mixed`；真实前后端混合仓库实测快照经 `.json.gz` 压缩与去噪后由 16 MB 降至约 928 KB。
- **动态测试义务与 Agics 联动**：解析 Istanbul/V8 JSON、LCOV、Python `coverage.py` JSON，以及 Vitest、Jest、Playwright、pytest JSON 与防 XXE 的 JUnit XML；接入 `agcs check --format json` 信号，被 `G05/G10/G11` 质疑或覆盖率过期的节点降级为 `suspicious`，支持在线 `Waive`（强制人工理由且改代码自动 `stale`）、`Restore` 与手动补录义务。
- **零内置 LLM 的外接摘要协作**：通过 `pelago annotations todo` 与 `GET /api/annotations/todo` 导出待补写或已过期目标清单，由外部 Coding Agent 生成 `annotations.json` 后通过 `pelago sync --annotations` 回写。
- **离线报告导出**：按需一键导出防 XSS 的自包含 **PCL HTML** 与 **Markdown** 审阅报告。

## 边界与取舍

Pelago v2 不内置任何模型 API，也没有隐式后台文件监听守护进程；分析、摘要回写与证据核销均通过显式命令或界面操作触发。本地服务默认仅绑定 `127.0.0.1` 且无内置身份认证，不面向公网暴露。

工具坚持把“代码事实 / 测试期望 / 运行证据”分离：测试通过数不冒充覆盖率，豁免仅允许人工显式记录并绑定指纹。当前暂不提供跨人实时协同编辑或内置 PDF 浏览器渲染，语言分析覆盖 TypeScript/Vue 与 Python，其他语言不在当前版本范围内。

## 状态与下一步

Pelago v2 当前处于 `v2.0.0-alpha.0` 公开阶段，Phase 1–4 全部交付，17 个测试文件共 146 条自动化测试与自身 `agcs check --tier all` 门禁检查均已通过，并在真实全栈混合仓库上完成了端到端可视化实测。

下一步重点是在更多真实日常开发仓库中边用边测，继续打磨窄屏响应式与交互细节、校准跨语言调用边解析，并结合反馈规划后续语言分析器扩展。

## 技术栈

Node.js / TypeScript / Vue 3 / Three.js / Python AST / Vitest / npm Workspaces / Git / gzip JSON / AGCS Bridge
