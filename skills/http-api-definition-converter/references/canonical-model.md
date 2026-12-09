# HTTP API Definition Model

## 定位

HTTP API Definition Model 是独立于编程语言和接口文档格式的 Canonical API Model / API Intermediate Representation。它描述 HTTP 接口的客观事实，不描述某种语言或框架的实现方式。

所有输入最终归一化为该模型；所有输出仅由该模型生成。可参考 OpenAPI 3.1、JSON Schema 和 Smithy 的设计思想，但不直接把其中任何一种规范作为内部模型。

## 顶层对象

| 对象 | 职责 |
|---|---|
| ApiDefinition | API 名称、版本、文档说明、服务地址、接口集合和公共 Schema |
| Operation | 一个明确的 HTTP Method + Path 组合 |
| Parameter | Path、Query、Header、Cookie 请求参数 |
| RequestBody | 请求体是否必填及媒体类型和 Schema |
| Response | 按状态码分别描述的响应、响应头和响应体 |
| Schema | 请求/响应数据结构及其类型语义 |
| Constraint | 字段取值约束 |
| Example | 示例数据，与真实定义分离 |
| Documentation | API 级说明；字段说明保留在对应对象 |
| Reference | Schema 之间的定义、引用、嵌套引用和递归关系 |
| Provenance | 来源位置和信息确定性 |

## 核心字段语义

### API / Operation

- API：`name`、`version`、`docs`、`servers`、`operations`、`schemas`。
- Operation：`id`、`name`、`method`、`path`、`parameters`、`requestBody`、`responses`、`deprecated`、`tags`、`provenance`。
- 一个 Operation 对应一个 HTTP 方法和路径组合；ID 全局唯一，(method, path) 组合也必须唯一。
- Path 模板参数使用 `{name}` 形式。

### Parameter

- `name`、`in`、`required`、`schema`、`description`、`example`、`deprecated`、`provenance`。
- `in` 只能是 `path`、`query`、`header`、`cookie`。
- 参数位置属于接口事实，不能转换时丢失。
- Path 参数必须 required=true；路径模板中的每个变量必须且只能对应同名 path 参数。

### RequestBody / Response

- RequestBody：`required`、`description`、`content`、`provenance`。
- Response：`statusCode`、`description`、`headers`、`content`、`provenance`。
- MediaType：`contentType`、`schema`、`examples`。
- 一个请求体或响应可以声明多种媒体类型；同一 content 集合内 contentType 不得重复。
- 一个 Operation 至少有一个 Response。多个状态码必须分别建模，不能合并成一个响应对象。无响应体（如 204）时省略 content。
- 状态码可以是具体数字或 `default`。

### Schema

基础类型：`object`、`array`、`string`、`integer`、`number`、`boolean`、`null`、`unknown`。

支持：
- Object：properties、required、additionalProperties、discriminator。
- Array：items。
- Primitive：enum。
- Reference：`$ref`。
- 组合类型：oneOf、anyOf、allOf。
- 公共引用目标固定为根 `ApiDefinition.schemas` 中的 key，格式 `#/schemas/<Name>`；支持嵌套和递归引用。

Schema 通用信息可包括 description、nullable、deprecated、format、default、examples、constraints、readOnly、writeOnly 和 provenance。

### Constraint

保留所有原始约束，包括：
- 数值：minimum、maximum、exclusiveMinimum、exclusiveMaximum。
- 字符串：minLength、maxLength、pattern。
- 数组：minItems、maxItems、uniqueItems。

约束必须与适用类型匹配。不能因为某个输出格式无法表达，就从统一模型删除。

## 必须严格区分的语义

### Required 与 Nullable

两者正交，不可互相推断：

| required | nullable | 含义 |
|---|---|---|
| true | false | 必须提供且不能为 null |
| true | true | 必须提供，但允许 null |
| false | false | 可以不提供；提供时不能为 null |
| false | true | 可以不提供，也可以为 null |

对象属性的 required 由父 ObjectSchema.required 集合表达；属性是否 nullable 由其自身 Schema.nullable 表达。

### Enum 与描述

枚举值和枚举业务说明分别保留。例如 status=1 表示正常，status=2 表示禁用，不能只留下数值。

### Unknown 与 Example

- `unknown` 表示文档信息不足，不等于允许任意类型。
- 不得根据字段名推测类型。
- 示例值本身不构成类型约束，除非原文明确说明示例具有约束意义。
- unknown 必须记录原因；不能用 any、string 或 object 擅自替代。

### Provenance

溯源元数据不属于 HTTP 业务属性，可挂载在 API、Operation、Parameter、RequestBody、Response 和 Schema 上。

- `explicit`：原文明确给出。
- `inferred`：模型推断，必须提供 inferenceBasis。
- `unknown`：无法确定，必须提供 unknownReason。

Source 至少尽可能记录 document 和 location。推断不得伪装成原文事实。

## 模型不变量

1. Operation.id 全局唯一；(method, path) 组合全局唯一。
2. Path 中每个变量必须有同名 path Parameter，反之亦然；path 参数 required 恒为 true。
3. 每个 $ref 必须指向根 schemas 中存在的 key；允许递归。
4. ArraySchema.items 必填；enum 仅用于 Primitive Schema。
5. Constraint 只能出现在适配类型上。
6. 每个 Operation 至少包含一个 Response。
7. inferred 必须有 inferenceBasis；unknown 必须有 unknownReason。
8. ObjectSchema.required 中每个名称必须存在于 properties。
9. 同一 RequestBody / Response 的 content 中 contentType 不得重复。
10. unknown Schema 不得携带 enum 或类型专属约束。
