---
name: http-api-definition-converter
description: 将一份或多份不同形式的 HTTP API 接口文档理解并归一化为统一 HTTP API Definition Model，再从该模型生成 TypeScript、OpenAPI 3.1、JSON Schema 或 Markdown 等目标产物。适用于接口文档整理、接口定义标准化、多格式转换及接口类型生成；不适用于 RPC、GraphQL、WebSocket 或消息队列协议。
---

# HTTP API Definition Converter

## 目标

将不同载体中的 HTTP API 定义转换为一致、可追溯的接口事实模型，并按用户指定的目标格式生成产物。

**唯一转换路径：**

`原始资料 → 大模型理解与提取 → HTTP API Definition Model → 模型校验 → 目标格式生成 → 输出校验与信息损失报告`

**模型结构的唯一规范来源是 `types/canonical-model.ts`。** JSON Schema 是其运行时校验投影，Markdown 仅解释语义。不得另行设计一套与 TS 文件平行的模型定义。

## 触发场景

- 用户提供接口文档，希望生成 TypeScript 类型或请求定义。
- 用户希望把 Markdown、PDF、Word、网页、截图、JSON/YAML、OpenAPI/Swagger 或 Apifox 导出内容转换为统一接口模型。
- 用户希望在 OpenAPI、TypeScript、JSON Schema、Markdown 等格式之间转换。
- 用户希望检查接口定义遗漏、语义差异或转换信息损失。

## 范围与边界

- 本期只处理 HTTP API：Method、Path、Path/Query/Header/Cookie 参数、Request Body、Response、Status Code、Header、Content-Type、Schema 和约束。
- 输入格式不设专用解析器；由模型使用当前可用的文件、网页和视觉理解能力读取资料。
- 不实现文件解析器、OCR、格式转换器或完整代码生成引擎。外部校验工具仅在环境可用时辅助使用。
- 不建模 RPC、GraphQL、WebSocket、Kafka/MQ 等协议；不负责服务部署、API Gateway、服务治理或完整鉴权体系。
- 无法读取的文件、页面或图片必须明确披露，不得假设已成功解析。
- 用户未指定输出格式时，且无法从上下文确定时，先询问目标格式；不要擅自选择。
- 对存在实质歧义、冲突或会改变接口语义的信息，必要时向用户确认；其他内容可先标记不确定并继续。

## 不可违反的原则

1. **统一模型是唯一中间表示。** 所有输入归一化为 HTTP API Definition Model；所有目标产物仅由它生成。
2. **TS 类型是唯一模型定义。** 严格遵循 `types/canonical-model.ts`，不擅自增加、删除或改名字段；修改模型时先更新 TS，再同步 Schema 和示例。
3. **不按字段名称猜类型。** 不得根据名称、上下文习惯或未经证实的示例值补全字段类型。
4. **示例不等于定义。** 示例值用于说明，不自动构成类型、必填或约束。
5. **required 与 nullable 独立。** 必填不等于非空；可选不等于可空，禁止互相推断。
6. **不确定性显式表达。** 无法确定的类型使用 `unknown`，并说明原因；推断必须记录依据。
7. **保留接口事实。** 参数位置、多个响应状态码、媒体类型、枚举说明、约束、引用和递归关系不得被简化丢弃。
8. **不静默处理冲突。** 记录来源、冲突内容及影响，不擅自决定哪份文档正确。
9. **不静默丢失信息。** 目标格式不能表达的内容必须进入信息损失报告，注明原因和替代表达。
10. **范围可追溯。** 明确本次处理的文档、接口范围、未读取部分和未解决问题。
11. **最小必要输出。** 按用户指定范围和格式交付，不擅自增加客户端封装、鉴权、错误处理或运行时逻辑。

## 执行流程

### 1. 确认输入与范围

- 识别输入资料、文档数量、可读取性和用户指定的接口范围。
- 识别全量接口、指定接口、路径、模块或多份资料中的部分接口。
- 多份资料应联合理解，注意重复接口、补充说明和相互冲突。
- 建立资料清单；记录无法读取或仅部分可读的内容。
- 若用户提供已有统一模型，先检查其 `modelVersion`，再根据 TS 定义和 Schema 判断是否符合当前模型；不必重复抽取原始资料。

### 2. 理解接口事实

从原始资料提取 API、Operation、Parameter、Request Body、Response、Schema、Constraint、Example、Documentation 和 Reference。

逐项保留原始描述和来源位置。区分：
- 原文明确提供的信息：`explicit`
- 有依据的推断：`inferred`，必须提供 `inferenceBasis`
- 无法确定的信息：`unknown`，必须提供 `unknownReason`

不要把示例当成正式定义，也不要将缺失信息自动补齐为常见默认值。

### 3. 构建统一模型

先读取 [Canonical TypeScript Model](types/canonical-model.ts)，严格按其中的 `ApiDefinition`、`Operation`、`Schema` 等类型构建模型。

- 所有接口使用同一套类型结构。
- Operation 以明确的 HTTP Method + Path 表示。
- 请求参数必须保留 path/query/header/cookie 位置。
- 一个 Operation 的不同 Response 按状态码分别建模。
- Schema 支持嵌套、数组、联合/交叉类型、引用和递归引用。
- 保留字段约束、描述、示例、废弃信息及来源元数据。
- 不得以本 Skill 的文字说明代替 TS 类型文件作为字段依据。

### 4. 校验统一模型

先使用 [JSON Schema](schemas/canonical-model.schema.json) 对序列化后的模型执行 Draft 2020-12 结构校验，再按照 [模型校验规范](references/validation.md) 检查跨字段语义不变量。

- 结构校验失败：修复符合 TS 定义的结构问题，不得通过删除事实字段来规避错误。
- 语义校验失败：记录具体接口、字段和违反的规则。
- 信息不足或存在冲突：标记问题，必要时请求确认。
- 不允许为了通过校验而猜测或补造接口事实。
- JSON Schema 无法表达的业务不变量必须继续执行语义校验，不能因结构校验通过而跳过。

### 5. 确定并生成目标格式

根据用户明确指定的格式读取对应规范：

- TypeScript： [typescript.md](output-formats/typescript.md)
- OpenAPI 3.1： [openapi.md](output-formats/openapi.md)
- JSON Schema： [json-schema.md](output-formats/json-schema.md)
- Markdown： [markdown.md](output-formats/markdown.md)

多个目标格式必须分别从同一份统一模型生成。若用户要求仅输出统一模型，则在模型校验后即可交付。

扩展其他格式（如 Java、Go）时必须：定义从统一模型到目标格式的字段映射；说明无法直接表达的语义；明确文件组织和命名策略；定义生成后逐项对照的质量检查；不修改 HTTP API Definition Model，也不依赖其他输出格式作为中间结果。

### 6. 校验输出与信息损失

将每个目标产物与统一模型逐项对照，检查接口数量、Method、Path、参数位置、请求体、响应状态码、字段类型、必填/可空、枚举、描述、约束及引用关系。

对无法表达或无法无损映射的信息，记录：
- 信息及其在模型中的位置
- 目标格式
- 无法表达的原因
- 已采用的替代表达（如有）
- 对使用者的影响

外部工具校验（如 TypeScript Compiler、OpenAPI validator、JSON Schema validator）是可选项。只有实际运行并观察结果后，才能报告校验通过。

### 7. 交付结果

根据用户要求保存或展示：
- 统一 HTTP API Definition Model（如用户需要）
- 目标格式文件
- 转换与校验报告
- 信息损失、歧义、冲突和未读取内容清单

报告必须区分已确认事实、推断、未知项和未解决问题。不得声称转换无损，除非已逐项验证且不存在信息损失。

## 参考资料

按任务需要渐进读取，不必每次加载全部文件：

- [Canonical TypeScript Model](types/canonical-model.ts)（唯一结构定义来源）
- [JSON Schema](schemas/canonical-model.schema.json)（运行时结构校验）
- [统一模型语义说明](references/canonical-model.md)
- [理解、归一化与转换工作流](references/conversion-workflow.md)
- [TypeScript 输出规范](output-formats/typescript.md)
- [OpenAPI 3.1 输出规范](output-formats/openapi.md)
- [JSON Schema 输出规范](output-formats/json-schema.md)
- [Markdown 输出规范](output-formats/markdown.md)
- [模型与输出校验](references/validation.md)
- [模型实例示例](examples/)
