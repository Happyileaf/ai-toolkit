# OpenAPI 3.1 & JSON Schema Output Rules

## 1. OpenAPI 3.1

从统一模型生成 OpenAPI 3.1 文档。至少保留：
- API title/version/description（仅使用模型中有依据的信息）。
- Path + HTTP method。
- Operation id、summary/description、deprecated。
- Path / Query / Header / Cookie 参数位置、required、schema 和描述。
- Request Body 的 required、content type、schema、examples。
- 每个 Response 的状态码、description、headers、content type、schema 和 examples。
- 公共 Schema、嵌套引用和递归引用。
- 字段类型、required、nullable、enum、format、constraints 和 documentation。

要求：
- 不将不同状态码响应合并。
- 不将不同媒体类型合并。
- 不丢失 Parameter 的 in 位置。
- 不将 required 与 nullable 混为一谈。
- 尽量使用 components/schemas 和 $ref 表达公共结构及引用。
- 只有在模型中有依据时才生成 security、server、tag 等信息；本 Skill 不负责完整认证授权体系建模。
- OpenAPI 无法直接表达的溯源信息可通过明确的 extension（如 x-provenance）保留；若未采用 extension，则写入信息损失报告。
- 输出版本必须为 OpenAPI 3.1，不得默认为旧版 Swagger/OpenAPI 2.0。

## 2. JSON Schema

将统一模型中的 Schema 转换为 JSON Schema。优先保留：
- type / properties / items；
- required；
- enum；
- nullable 对应的 null 类型联合表达；
- minimum / maximum / exclusive bounds / multipleOf；
- minLength / maxLength / pattern / format；
- minItems / maxItems / uniqueItems；
- oneOf / anyOf / allOf；
- $ref 和递归引用；
- description、examples；
- additionalProperties（仅当模型明确提供）。

JSON Schema 不描述完整 HTTP Operation、method/path、参数位置或状态码。若用户只要求 JSON Schema，输出 Schema 范围并明确不包含 HTTP 接口层信息；若用户要求完整接口定义，则应同时输出 OpenAPI 或统一模型。

## 3. 表达能力差异

转换前后逐项比较。对于目标规范不能直接表达的模型信息：
- 不修改统一模型；
- 不静默丢弃；
- 选择可解释的扩展或注释表达（如果不会误导消费者）；
- 在信息损失报告中说明原始字段、目标限制和替代方式。

## 4. 校验

可选运行 OpenAPI 3.1 validator 或 JSON Schema validator。必须报告实际使用的工具、版本和结果；没有执行工具时，只报告模型级语义检查，不得声称通过规范校验。
