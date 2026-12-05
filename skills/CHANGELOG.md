# Skills Changelog

记录 skills/ 目录下 Skill 资产的发布、更新与退役历史。

## Unreleased

- 新增 api-type-generator：实现 OpenAPI 3.x JSON/YAML 到统一 IR、独立自包含 TypeScript 类型及原生 Fetch 请求函数的 P0 转换闭环，提供 IR/TypeScript 校验和 smoke test；增量更新与非 OpenAPI 解析列为后续能力。
- 新增 edy-cr-statistics：EDY 内部 CR 统计分析技能，支持 CURL 解析、自动分页、数据汇总去重与完整性校验，第一期实现 CR 平均分统计，并预留统计指标扩展架构。
- 将 frontend-requirement-analysis 的主入口、执行规范、分析模板和输出模板统一改为中文表达；保留 Skill 标识、字段名、枚举值、代码标识及必要专业术语的英文形式。
- 完成 frontend-requirement-analysis：基于 OpenAI 官方 skill-creator 流程完善执行工作流、references、分析与输出模板、三层追溯和质量检查；从设计阶段升级为可用版本。
- 新增 technical-content-sanitizer：统一审查研发资料中的敏感信息，支持仅脱敏、脱敏并重构技术博客、仅审计三种模式；包含风险评估、组合风险、名称映射、技术事实保护、最终复审和标准化报告模板。
- 新增 git-branch-name-generator：配置驱动生成 Git 分支名称的技能，支持多套命名规范、自定义规范、Session/Request 配置覆盖、LLM 语义提炼与脚本确定性组装校验。
- 新增 repository-documentation：全量分析现有代码仓库，生成系统概览、架构、业务/运行流程、术语表及 Mermaid 图表。
