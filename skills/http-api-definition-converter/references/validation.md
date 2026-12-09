# 模型与输出校验

## 一、统一模型校验

### 权威来源与校验顺序

1. 以 `types/canonical-model.ts` 为唯一模型结构定义来源。
2. 对 JSON 序列化后的模型使用 `schemas/canonical-model.schema.json` 执行 JSON Schema Draft 2020-12 结构校验。
3. 再执行本文件中的跨字段语义校验。

JSON Schema 是 TS 模型的运行时校验投影，不得反向成为模型定义来源。修改 TS 类型后，必须同步更新 Schema 和示例。

### 结构与唯一性

- API 基本信息、operations、schemas 结构完整。
- Operation.id 全局唯一。
- (method, path) 组合唯一。
- Method 属于支持的 HTTP 方法集合。
- Path 格式完整，路径变量可识别。

### 参数与请求体

- Path 中每个变量必须存在同名 path Parameter，反之亦然。
- Path Parameter 的 required 必须为 true。
- Parameter.in 只能为 path/query/header/cookie。
- 参数位置没有被遗漏或错误归类。
- RequestBody 的 required、content 和 Schema 语义一致。
- 同一请求体 content 中的 contentType 不重复。

### Response 与 Schema

- 每个 Operation 至少有一个 Response。
- 每个响应状态码单独建模。
- 无响应体时不虚构 Schema。
- 同一 Response content 中的 contentType 不重复。
- Array Schema 必须有 items。
- Object.required 中的字段必须存在于 properties。
- $ref 必须指向存在的根 schemas key；递归引用允许。
- enum 只出现在支持它的基础类型 Schema 上。
- Constraint 与类型适配。
- unknown Schema 不携带 enum 或类型专属约束。

### 语义与溯源

- required 和 nullable 独立。
- 示例没有被误认为类型约束。
- 未知类型未被猜测或替换成 any。
- inferred 必须有 inferenceBasis。
- unknown 必须有 unknownReason。
- 来源和位置尽可能完整。
- 文档冲突已记录，不存在静默覆盖。
- 约束、枚举说明、描述和引用没有在归一化中丢失。

## 二、目标产物对照

逐个 Operation 对照：
- 接口数量及范围。
- Method、Path、Operation ID。
- 参数数量、名称、位置、required、Schema。
- Request Body 的 required、media type 和 Schema。
- Response 状态码集合、headers、media type 和 Schema。
- 字段类型、required、nullable、enum、description、format、constraints。
- Schema 引用及递归关系。
- deprecated、readOnly/writeOnly 和 examples。

按目标格式检查额外规则：
- TypeScript：独立文件、自包含类型、无跨接口 import、可选/可空分离、fetch 函数约定、Promise<Response>。
- OpenAPI 3.1：符合 3.1 Schema 语义，响应和参数位置完整。
- JSON Schema：只声称表达其实际覆盖的数据结构，不冒充完整 HTTP API 文档。
- Markdown：信息展示完整且不合并状态码。

## 三、信息损失报告

不能表达或未能保留的信息必须列出：
- 原模型中的信息/路径。
- 对应接口或字段。
- 目标格式。
- 无法表达或损失原因。
- 是否采用替代表达。
- 对下游使用者的影响。

不得静默丢弃，也不得把有损转换报告为无损。

## 四、外部校验

环境具备工具时可辅助运行：
- TypeScript Compiler / tsc。
- OpenAPI 3.1 validator。
- JSON Schema validator。

这些工具不是 Skill 的必要依赖。报告必须明确哪些工具实际运行、命令/版本（可获得时）和结果；未运行时写明“未执行外部校验”，不能写“校验通过”。

## 五、完成状态

- **Completed**：输入范围已读取，模型及输出检查完成，无未解决的阻断问题；任何信息损失均已披露。
- **Completed with issues**：主要产物已生成，但存在已披露的未知项、冲突、信息损失或非阻断限制。
- **Incomplete**：关键资料无法读取、接口范围无法确认，或模型/输出存在阻断问题，不能可靠交付完整产物。
