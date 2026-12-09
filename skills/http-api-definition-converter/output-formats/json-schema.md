# JSON Schema 输出规范

本规范描述的目标产物必须直接从 HTTP API Definition Model 生成。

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
