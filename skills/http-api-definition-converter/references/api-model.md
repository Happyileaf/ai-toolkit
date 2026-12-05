# HTTP API Definition Model

## 1. 定位

HTTP API Definition Model 是描述 HTTP 接口客观事实的 Canonical API Model / API Intermediate Representation（API IR）。它不属于某种编程语言或接口文档规范，也不承担具体语言实现逻辑。

可参考 OpenAPI 3.1 的 HTTP 接口组织方式、JSON Schema 的数据结构约束、Smithy 的服务/操作/数据模型分层思想，但内部模型不直接等同于其中任何一个规范。

## 2. 对象关系

```text
API
├── operations[]
│   ├── parameters[]
│   ├── requestBody
│   │   └── schema
│   └── responses[]
│       ├── headers[]
│       └── schema
└── schemas{}
    └── Schema / Reference
```

| 对象 | 职责 |
|---|---|
| API | 一组相关 HTTP 接口的容器 |
| Operation | 一个明确的 HTTP method + path |
| Parameter | Path、Query、Header、Cookie 请求参数 |
| RequestBody | 请求体、媒体类型和结构 |
| Response | 一个状态码对应的响应定义 |
| Schema | 请求/响应数据结构 |
| Constraint | 字段取值约束 |
| Example | 示例数据 |
| Documentation | 接口、参数、字段和枚举说明 |
| Reference | Schema 定义之间的引用关系 |
| Provenance | 来源、位置、确定性及推断依据等溯源元数据 |

## 3. 顶层 API

建议结构：

```json
{
  "name": "User API",
  "version": "1.0.0",
  "description": "用户相关接口",
  "operations": [],
  "schemas": {}
}
```

字段：
- `name`：API 名称。
- `version`：版本；原文未提供时保持 unknown/未定义，不推测。
- `description`：整体说明。
- `operations`：接口集合。
- `schemas`：公共数据结构定义集合，以稳定标识为 key。

API 只是组织容器，不包含语言、框架或具体运行时实现信息。

## 4. Operation

字段：
- `id`：接口唯一标识；原文没有时可生成稳定标识，但必须标记为 inferred，并保证同一模型内唯一。
- `name`、`description`：接口名称和描述。
- `method`：HTTP 方法，保留原始 method 语义。
- `path`：HTTP 路径，保留路径模板。
- `parameters`：请求参数集合。
- `requestBody`：请求体定义，可缺省。
- `responses`：响应集合，允许多个状态码。
- `deprecated`：是否废弃；未说明时不得推断为 false，可记录 unknown/未提供。

一个 Operation 对应一个明确的 method + path 组合。相同 path 的不同 method 是不同 Operation。

## 5. Parameter

字段：
- `name`：参数名。
- `in`：位置，只能是 `path`、`query`、`header`、`cookie`。
- `required`：是否必填。
- `schema`：参数数据结构。
- `description`：说明。
- `example` / `examples`：示例。
- `deprecated`：是否废弃。

参数位置属于接口事实，转换时不能丢失。Path 参数通常要求必填，但若源资料表达矛盾，应记录冲突而不是擅自修正。

## 6. RequestBody

字段：
- `required`：请求体是否必填。
- `content`：按媒体类型组织的内容定义，每项包含 `schema`、`examples` 和可选说明。
- `description`：请求体说明。

至少能够表达：
- `application/json`
- `application/x-www-form-urlencoded`
- `multipart/form-data`
- `text/plain`
- 其他合法或自定义 HTTP media type

不能将不同媒体类型的请求体合并成一个 Schema。

## 7. Response

每个响应独立记录：
- `statusCode`：状态码或明确的状态码范围/默认响应标识。
- `description`：响应说明。
- `headers`：响应头定义。
- `content`：按媒体类型组织的响应内容，每项包含 `schema` 和示例。
- `examples`：响应示例。

一个 Operation 可以有多个 Response。不得把 200、400、404 等响应合并成同一个对象，也不得只保留成功响应。

## 8. Schema

基础类型：
`object`、`array`、`string`、`integer`、`number`、`boolean`、`null`、`unknown`。

Schema 可表达：
- `type`：基础类型或类型集合。
- `properties`：对象属性。
- `items`：数组元素结构。
- `required`：对象必填属性名集合。
- `enum`：枚举项集合；每项保留 value 和业务 description。
- `nullable`：是否允许 null。
- `description`：结构说明。
- `format`：明确给出的格式。
- `reference`：Schema 引用标识。
- `constraints`：字段约束。
- `examples`：示例。
- `oneOf` / `anyOf` / `allOf`：联合和组合结构。
- `additionalProperties`：仅在源资料明确时表达。

支持嵌套对象、多层数组、对象数组、联合类型、交叉组合类型、公共 Schema 引用和递归引用。引用关系应以稳定标识表达，不能在归一化时无意展开或丢失。

`unknown` 表示证据不足，不能当作任意类型的业务定义。

## 9. Constraint

支持但不限于：
- 数值：`minimum`、`maximum`、`exclusiveMinimum`、`exclusiveMaximum`、`multipleOf`
- 字符串：`minLength`、`maxLength`、`pattern`、`format`
- 数组：`minItems`、`maxItems`、`uniqueItems`

约束属于接口事实。目标格式不能表达时，必须在信息损失报告中说明。

## 10. Documentation 与 Example

Documentation 保留接口描述、参数描述、字段说明、枚举值说明、废弃说明和补充备注。尽可能保留原始措辞，不要无依据地改写业务含义。

Example 只表示示例数据。除非来源明确声明示例即为类型约束，否则不能仅根据示例值推断 Schema 类型、必填性或枚举范围。

## 11. Provenance（溯源元数据）

建议关键对象/字段可附加：

```json
{
  "source": {
    "document": "用户接口文档",
    "location": "获取用户信息 / 请求参数 / id"
  },
  "certainty": "explicit",
  "reason": null
}
```

- `explicit`：原文明确提供。
- `inferred`：模型推断得到；必须记录推断依据。
- `unknown`：无法确定；记录原因。

source 和 certainty 是溯源元数据，不是 HTTP API 的业务属性。不要将推断伪装成原文事实。若模型载体不支持字段级 metadata，可在统一模型的 provenance 索引中通过对象路径关联。

## 12. 必填/可选与可空语义

这两组概念必须独立表达：

| required | nullable | 语义 |
|---|---|---|
| true | false | 必须提供且不能为 null |
| true | true | 必须提供，但允许值为 null |
| false | false | 可以不提供；提供时不能为 null |
| false | true | 可以不提供，也可以提供 null |

不能根据 nullable 推断 required，反之亦然。对象属性的 required 集合与属性 Schema 的 nullable 标志分别表达。

## 13. 不确定性处理

- 不允许根据字段名推测类型。
- 不允许根据示例值直接认定字段类型，除非文档明确赋予示例类型约束意义。
- 类型未知时标记 `unknown`，记录原因。
- 语义冲突时同时记录来源和冲突，不擅自选择一方。
- 必要时将待确认问题交给用户。
- 不得为满足目标格式而篡改或补齐统一模型。
