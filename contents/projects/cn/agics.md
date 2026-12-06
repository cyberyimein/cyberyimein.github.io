# Agics：面向 Agent 编程的门禁完整性检查系统

Agics（全称 Agentic Gate Integrity Check System，CLI 命令 `agcs`）是一个面向 TypeScript/Vue 与 Python 仓库的质量与测试门禁工具，以 MIT 协议在 [GitHub](https://github.com/cyberyimein/agics) 公开。v0.1.0 已实现 G01–G11 共 11 项门禁、抗行号漂移的棘轮基线与规格覆盖追踪，并在自身仓库接入 `agcs.toml` 通过自检。

## 背景与目标

在多语言个人仓库里配合 Agent 开发时，常见失效模式不是“测试直接红掉”，而是“测试看起来绿了，但质量约束已经被悄悄绕过”。例如用 `Any` 或 `as any` 跳过类型检查、在测试函数体内调用 `pytest.skip`、写无断言或恒真断言的空测试、用 `except` 静默返回默认值，或在缺少类型检查器时把未执行当成通过。

Agics 的目标是把这类可机械判定的完整性规则沉淀为独立 CLI，既能在不改目标仓库的前提下做零侵入体检，也能在接入后通过棘轮机制限制存量技术债不再增长。

## 设计与实现

Agics 以多 Target（`targets[]`）作为一等配置模型，一次运行可同时覆盖同一仓库内的 Python 子包与 TypeScript/Vue 前端，并在自动探测时遵循 `.gitignore`。Python 静态规则基于标准库 `ast` 与 `tokenize`，TypeScript 与 `.vue` 单文件组件则通过 Tree-sitter 解析 `<script>` 块并保留原始行号。

棘轮基线（`.agcs/baseline.json`）记录的是基于节点路径与规范化代码片段生成的语义指纹，而非脆弱的绝对行号。重构导致行号移动时，既有基线条目仍可匹配；引入新违规会阻塞门禁，修复旧问题后可通过 `agcs baseline tighten` 永久收紧。对于确有技术约束的静态告警，工具只接受带具体原因的 `agcs-ignore[Gxx]` 行内豁免，空泛或过短的豁免词会被直接拦截且不可写入基线。

## 当前能力

- 零侵入扫描：`agcs scan` 在无配置文件时自动探测目标并输出 `terminal`、`markdown`、`json`、`agent` 四种格式报告。
- 快速门禁（G01–G08）：覆盖类型检查（G01）、类型逃逸（G02）、测试注册与收集（G03）、静默跳过与提前返回（G04）、弱测试与空断言（G05）、静默吞异常（G06）、高置信凭证与被追踪 `.env` 检测（G07），以及 `specs/*.spec.yaml` 与测试代码的双向覆盖校验（G08）。
- 收尾与报告门禁（G09–G11）：执行全量测试并确认实际运行了用例（G09），解析 LCOV 或 Cobertura 覆盖率报告并检测过期产物（G10），以非阻塞方式报告过度 Mock 与疑似自 Mock（G11）。
- 显式跳过语义：未配置类型检查器、规格文件或覆盖率产物时，对应门禁返回 `SKIP_EXPLICIT`，不伪装为通过。
- 随仓分发 Agent Skill：仓库内置 `skills/agcs/`，供编码 Agent 直接按门禁工作流执行扫描、检查与基线收紧。

## 边界与取舍

Agics 是静态门禁与外部工具编排器，不替代项目自身的类型检查器、测试运行器或覆盖率采集工具；G01、G09、G10 均调用目标环境已安装的命令行工具。目前语言支持限于 Python 与 TypeScript/Vue，其他语言不在 v0.1.0 范围内。

安全与正确性类门禁（如 G03、G04、G07、G08、G09）刻意不支持写入棘轮基线，避免把缺失测试、静默跳过或凭证泄露固化为“可接受历史债”。G11 保持为只报告不阻塞，因为不同测试对 Mock 密度的合理阈值存在语境差异。

## 状态与下一步

当前为 v0.1.0 公开版本，CI 自动运行 `ruff`、342 条 `pytest` 用例以及 `agcs check --tier all` 自检。下一步计划集中在两个方向：一是在更多真实存量仓库上继续校准静态规则误报率并完善子包环境缺失诊断；二是推进 Phase 2 规划中的依赖图门禁（G12–G18）与 Git Hook 集成。

## 技术栈

Python 3.11+ / Typer / Rich / Pydantic / PyYAML / Tree-sitter / pytest / Ruff / uv
