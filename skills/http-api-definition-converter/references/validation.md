# Model & Output Validation

## 1. 模型检查

检查统一模型：

### API / Operation
- API 基本信息是否有依据。
- Operation 是否具有 method 和 path。
- method 是否为有效 HTTP 方法；非标准方法是否有明确标注。
- path 是否完整，路径参数是否与定义的参数一致。
- Operation ID 在模型内是否唯一。
- 是否存在疑似重复的 method + path。
- deprecated 等状态是否有来源支持。

### Parameter / Request / Response
- Parameter 的 in 是否为 path、query、header、cookie 之一。
- 参数位置是否正确，required 是否明确。
- Request Body 是否保留 required 和每种 content type。
- Response 是否按 status code 分开记录。
- 响应头、媒体类型、Schema 和示例是否完整。

### Schema
- 类型是否有证据支持。
- object properties、required 集合、array items 是否结构合理。
- required 属性名是否存在于 properties。
- nullable 是否独立表达。
- enum 值是否与基础类型兼容；保留原始定义，不擅自修正。
- constraints 是否自洽。
- reference 是否能解析；递归引用是否有意且可识别。
- oneOf / anyOf / allOf 是否保留正确组合语义。
- unknown 是否说明原因。
- Example 是否被误当作类型定义。

### Provenance / 冲突
- 关键字段是否有 source 和 certainty。
- inferred 是否有 reason。
- unknown 是否有原因。
- 多来源冲突是否完整记录且未被静默覆盖。

## 2. 输出检查

逐项对比统一模型与每个目标产物：
- Operation 数量及身份（method + path）。
- Parameter 名称、位置、required、schema。
- Request Body required、content type 和 schema。
- Response 状态码、headers、content type 和 schema。
- 字段类型、嵌套结构、required、nullable。
- 枚举值和说明。
- Constraints、references、examples、documentation。
- deprecated 等接口属性。
- 是否有未经确认的推断或擅自增加字段。

不能只检查生成文件是否语法正确；语法有效不代表语义完整。

## 3. 信息损失报告

目标格式无法直接表达信息时，逐项记录：
- 信息项；
- 对应 API / Operation / Schema / 字段路径；
- 原始模型定义；
- 目标格式限制；
- 实际采用的替代表达（如有）；
- 是否造成语义损失；
- 是否需要用户确认。

禁止静默删除信息。对无法无损映射的内容，应明确区分“保留为扩展/注释”“近似表达”和“无法表达”。

## 4. 外部校验工具

在执行环境具备工具时可选使用：
- TypeScript：TypeScript Compiler。
- OpenAPI：OpenAPI 3.1 validator/linter。
- JSON Schema：对应 draft 的 JSON Schema validator。

外部工具不是 Skill 的必要依赖。未实际运行时不得声称已校验。应分别报告语义检查和工具校验结果。
