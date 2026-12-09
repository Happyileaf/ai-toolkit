# OpenAPI 3.1 输出规范

本规范描述的目标产物必须直接从 HTTP API Definition Model 生成。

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
