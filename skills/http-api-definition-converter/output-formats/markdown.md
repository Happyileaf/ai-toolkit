# Markdown 输出规范

本规范描述的目标产物必须直接从 HTTP API Definition Model 生成。

将统一模型生成为可读的接口文档。按 API / Operation 组织，每个接口至少展示：
- 名称、Method、Path、描述、废弃状态。
- 请求参数表：名称、位置、类型、必填、可空、说明、约束、示例。
- Request Body：必填状态、媒体类型、Schema。
- Response：按状态码分别展示，列出响应头、媒体类型、Schema。
- 公共 Schema 与引用关系。
- 未知字段、推断信息和来源。
- 适用时列出示例和枚举说明。

不要将多个响应合并为一个“响应结构”，不要把未知类型写成猜测类型。
