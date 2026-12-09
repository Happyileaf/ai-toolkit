# OpenAPI、JSON Schema 与 Markdown 输出规范

所有目标格式必须直接从 HTTP API Definition Model 生成。

## OpenAPI 3.1

将 API Definition 映射为 OpenAPI 3.1 描述文件。

必须尽可能保留：
- API title/version/description 和 servers。
- HTTP Method、Path、Operation ID、summary、description、tags、deprecated。
- Path、Query、Header、Cookie 参数及 required、schema、description、example。
- Request Body 的 required、description、不同 media type 和 Schema。
- Response 的每个 status code、description、headers、content type 和 Schema。
- 公共 Schema、嵌套引用、递归引用。
- 类型、nullable 语义、required 属性集合、enum、format、default、examples 和约束。
- readOnly、writeOnly、deprecated、discriminator 等可映射信息。

注意：
- 不能把不同状态码的响应合并。
- 不能把 path 参数变成 query 参数或丢失参数位置。
- OpenAPI 3.1 基于 JSON Schema 语义；按 3.1 规则表达 null 联合类型和 Schema 约束，不机械套用 3.0 的 nullable 写法。
- 统一模型中的 provenance 是转换元数据，不应无说明地混入 API 业务 Schema。若目标文件需要携带溯源信息，应使用明确约定的扩展字段，或在独立报告中保留。
- 对无法直接映射的来源元数据、业务说明或约束，列入信息损失/扩展映射报告。

## JSON Schema

从模型中的 Schema 结构生成 JSON Schema。重点保留：
- type、properties、items、required。
- enum 及其说明（说明可通过 description 或适当注释表达）。
- minimum/maximum/exclusiveMinimum/exclusiveMaximum。
- minLength/maxLength/pattern。
- minItems/maxItems/uniqueItems。
- oneOf、anyOf、allOf。
- $ref 及递归关系。
- description、format、default、examples、readOnly、writeOnly 和 deprecated（按目标规范支持情况）。

JSON Schema 描述数据结构，不单独表达 HTTP Method、Path、Parameter 位置和完整 Response 状态码集合。不要假装 JSON Schema 文件包含完整 API 描述；这些信息应在独立 API 定义/报告中保留，或明确说明不在该目标格式的表达范围内。

## Markdown

将统一模型生成为可读的接口文档。按 API / Operation 组织，每个接口至少展示：
- 名称、Method、Path、描述、废弃状态。
- 请求参数表：名称、位置、类型、必填、可空、说明、约束、示例。
- Request Body：必填状态、媒体类型、Schema。
- Response：按状态码分别展示，列出响应头、媒体类型、Schema。
- 公共 Schema 与引用关系。
- 未知字段、推断信息和来源。
- 适用时列出示例和枚举说明。

不要将多个响应合并为一个“响应结构”，不要把未知类型写成猜测类型。

## 扩展其他格式

未来可增加 Java、Go 或其他语言/格式。新增输出格式必须：
1. 定义从统一模型到目标格式的字段映射。
2. 说明无法直接表达的语义。
3. 明确文件组织和命名策略。
4. 定义生成后逐项对照的质量检查。
5. 不要求修改 HTTP API Definition Model，也不依赖其他输出格式作为中间结果。
