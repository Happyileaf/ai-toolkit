---
name: http-api-definition-converter
description: 将 OpenAPI/Swagger、Apifox 导出、Markdown、Word、PDF、HTML、JSON/YAML、截图等来源中的 HTTP API 定义提取为统一的 HTTP API Definition Model（API IR），再从该模型生成 TypeScript、OpenAPI 3.1、JSON Schema 或其他目标表达。适用于接口文档理解、接口定义标准化、多格式转换和接口产物一致性检查；不负责开发解析器、转换器或完整代码生成引擎。
---

# HTTP API Definition Converter

## 目标

把不同载体中的 HTTP API 定义视为同一组接口事实。先由模型理解输入并构建独立的 **HTTP API Definition Model**，再从该模型生成用户指定的目标表达形式。

核心链路：

`原始文档 → 语义识别 → HTTP API Definition Model → 模型检查 → 目标格式生成 → 输出检查与信息损失报告`

**禁止绕过统一模型，直接从原始文档生成目标产物。**

## 核心原则

1. **接口事实独立于表达形式。** TypeScript、OpenAPI、Java、Go、JSON Schema 和 Markdown 都是接口事实的不同表达，不是事实本身。
2. **统一模型是唯一中间依据。** 所有输入先归一化到同一模型；所有输出都只从该模型生成，不允许输出格式之间相互转换。
3. **由模型完成语义理解。** 本 Skill 提供模型、规则和质量标准，不开发或维护特定文档格式的解析器、转换器。
4. **保留语义而非只保留外观。** 参数位置、必填/可选、可空性、状态码、媒体类型、约束、枚举说明、引用关系和业务描述均属于需要保留的信息。
5. **不确定性必须显式表达。** 不按字段名猜类型，不把示例值自动当成类型定义，不擅自补齐缺失事实。
6. **不静默丢失信息。** 目标格式不能表达的内容必须进入信息损失报告，并说明原因和可行替代表达。
7. **范围仅限 HTTP API。** 不扩展到 RPC、GraphQL、WebSocket、消息队列、服务部署或 API Gateway 配置。

## 适用输入

用户可以提供一份或多份接口资料，包括 OpenAPI/Swagger、Apifox 等平台导出物、Markdown、Word、PDF、HTML、JSON/YAML、网页、图片/截图或其他当前模型能够读取的内容。

如果当前环境无法读取某种文件或内容，应明确说明未能读取的范围，不得假设解析成功。多份资料应联合分析，识别重复接口、互补信息和相互冲突的定义。

## 工作模式

根据用户要求选择：

- **提取/标准化**：只生成统一模型及模型检查报告。
- **格式转换**：构建并检查统一模型，再生成一个或多个目标格式。
- **一致性检查**：检查已有统一模型或生成产物与其来源/模型是否一致。
- **增量更新**：在用户指定范围内更新模型，保留未涉及接口；遇到冲突先记录，不得静默覆盖。

如果用户没有指定输出目标，且上下文不能明确判断，应询问用户。接口范围不明确时，先依据上下文识别；仍无法确定再询问。

## 执行流程

严格按以下阶段执行。详细规则见对应 reference。

1. **识别输入与范围**：确认输入资料、可读取程度、接口范围和用户目标；识别资料间关系。
2. **理解接口事实**：识别 API、Operation、Parameter、Request Body、Response、Schema、Constraint、Example、Documentation 和 Reference。
3. **构建统一模型**：按 [api-model.md](references/api-model.md) 建立模型；为关键字段记录来源和确定性。
4. **归一化与模型检查**：按 [extraction-and-normalization.md](references/extraction-and-normalization.md) 统一语义、处理重复/冲突，并按 [validation.md](references/validation.md) 检查完整性。
5. **生成目标表达**：根据用户指定格式读取相应规则。TypeScript 见 [typescript.md](references/typescript.md)；OpenAPI 3.1 与 JSON Schema 见 [openapi-and-json-schema.md](references/openapi-and-json-schema.md)。
6. **输出检查**：逐项对比统一模型与目标产物，检查接口覆盖、字段语义、约束、引用和描述；生成信息损失报告。
7. **交付**：输出目标文件、统一模型（若用户需要或有助于追溯）、检查结果、未决问题和信息损失报告。

## 统一模型约束

- 模型独立于 TypeScript、OpenAPI 等目标格式。
- 一个 Operation 对应一个明确的 HTTP method + path。
- Parameter 必须保留 `in` 位置：`path`、`query`、`header`、`cookie`。
- 一个 Operation 可以有多个 Response，按状态码分别表达，不得合并成单一响应。
- Schema 支持 object、array、string、integer、number、boolean、null、unknown，以及嵌套、联合、交叉、引用和递归结构。
- `required` 与 `nullable` 是独立语义；不能相互推断。
- `unknown` 表示原始信息不足，不表示业务上允许任意类型。
- 枚举值及其业务说明分别保留。
- 来源与确定性是溯源元数据，不是 HTTP 业务属性。

完整字段定义和语义见 [api-model.md](references/api-model.md)。

## 生成规则

- 仅生成用户指定的目标格式；用户要求多种格式时，各格式都必须从同一份已检查模型生成。
- 不得为了迎合目标格式而修改统一模型中的事实。
- 目标规范无法表达某项信息时，记录损失，不得擅自删除模型信息。
- TypeScript 具体文件组织、类型定义和 fetch 函数约束以 [typescript.md](references/typescript.md) 为准。
- OpenAPI 以 3.1 为目标版本；JSON Schema 按其自身规范表达 Schema，细节见 [openapi-and-json-schema.md](references/openapi-and-json-schema.md)。

## 交付要求

至少说明：

- 输入资料及实际读取范围。
- 识别到的接口数量和范围。
- 统一模型检查结果及未决信息。
- 生成的目标文件及格式。
- 输出与统一模型的覆盖/语义检查结果。
- 信息损失、目标格式限制和需要用户确认的事项。

不得声称运行过实际未执行的编译器、OpenAPI validator 或 JSON Schema validator。外部工具只作为可选辅助校验能力。
