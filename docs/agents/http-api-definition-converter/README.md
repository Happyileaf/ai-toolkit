# HTTP API Definition Converter Skill 设计文档

**英文名称：** HTTP API Definition Converter  
**建议 Skill 名称：** `http-api-definition-converter`  
**文档状态：** 设计方案  
**适用范围：** HTTP API  
**核心目标：** 建立统一的 HTTP 接口对象模型，通过大模型理解不同形式的接口文档，并支持将统一模型转换为不同的接口描述和代码表达形式。

---

# 一、项目背景

在实际研发过程中，HTTP 接口定义可能存在于不同的载体中：

- OpenAPI / Swagger
- Apifox 等接口管理平台导出的文档
- Markdown 文档
- Word 文档
- PDF 文档
- HTML 页面
- JSON / YAML 文件
- 图片或截图
- 其他自定义接口文档

这些文档虽然表达形式不同，但描述的本质是相同的：HTTP 接口本身及其相关属性。

例如，一个 HTTP 接口客观上具有：

- 接口名称和业务描述
- HTTP 请求方法
- 请求路径
- 请求参数
- 请求体
- 响应状态码
- 响应数据结构
- 字段类型和约束
- 字段业务含义

TypeScript、OpenAPI、Java、Go 等只是对这些接口事实的不同表达形式。

如果针对每一种输入格式和输出格式分别建立转换逻辑，就会形成大量相互独立的转换关系，增加维护成本。

因此，需要建立一套统一的 HTTP 接口对象模型，作为不同接口文档和不同输出形式之间的共同基础。

# 二、核心设计理念

## 2.1 接口定义是客观事实，表达形式只是载体

这是整个 Skill 最重要的设计原则。

接口定义不属于 TypeScript，也不属于 OpenAPI。

它是独立存在的客观事实。

例如：

```text
接口名称：获取用户信息
请求方法：GET
请求路径：/users/{id}

请求参数：
  id
  类型：integer
  位置：path
  必填：是

响应：
  id: integer
  name: string
  status: integer

status 枚举：
  1：正常
  2：禁用
```

这是一份接口定义事实。

它可以被表达为：

- OpenAPI / Swagger
- TypeScript
- Java
- Go
- JSON Schema
- Markdown

这些表达形式都应该来自同一份接口定义，而不是互相依赖。

## 2.2 建立独立的统一接口对象模型

定义一套独立于编程语言和接口文档格式的标准接口对象模型。

建议命名：

**HTTP API Definition Model**

技术定位：

- Canonical API Model
- API Intermediate Representation（API IR）

该模型是整个 Skill 的核心资产。

它负责描述 HTTP 接口的客观定义，不负责描述具体语言如何实现这些定义。

## 2.3 大模型驱动原则

本 Skill 不负责开发或维护针对特定文档格式的解析器、转换器。

所有与文档理解和格式转换相关的工作，统一由大模型完成：

1. 理解用户提供的原始接口文档。
2. 识别其中的 HTTP 接口定义。
3. 提取接口、参数、请求体、响应和数据结构。
4. 将识别结果整理为统一接口对象模型。
5. 根据用户指定的目标格式生成对应产物。
6. 根据统一模型和目标规范检查生成结果。

Skill 的职责是提供：

- 统一接口对象模型。
- 模型字段和语义定义。
- 原始文档识别规则。
- 模型构建规则。
- 目标格式生成规范。
- 质量检查规则。

不要求通过编写代码实现文件解析或格式转换。

# 三、项目目标与边界

## 3.1 核心目标

1. 支持大模型理解不同形式的 HTTP 接口文档。
2. 将不同形式的接口文档统一转换为标准接口对象模型。
3. 统一模型能够完整表达 HTTP 接口的基本信息、请求、响应、数据结构及约束。
4. 支持将统一模型转换为不同目标格式。
5. 尽可能保留原始接口定义的信息和语义。
6. 对无法确定、存在歧义或原始文档缺失的信息进行标注。
7. 保证不同输出形式基于同一份接口事实，避免不同产物之间出现语义偏差。

## 3.2 适用范围

本期只关注 HTTP API。

需要支持：

- HTTP Method
- HTTP Path
- Path Parameters
- Query Parameters
- Header Parameters
- Cookie Parameters
- Request Body
- Response
- HTTP Status Code
- HTTP Headers
- Content-Type
- 数据结构及字段约束

## 3.3 非目标

本期不考虑：

- RPC
- GraphQL
- WebSocket
- Kafka、MQ 等消息通信协议
- 具体前端框架或后端框架
- 服务部署、服务治理和 API Gateway 配置
- 完整的认证授权体系建模
- 开发文档解析器
- 开发格式转换器
- 开发独立的接口管理平台
- 开发完整的代码生成引擎

认证、鉴权等复杂机制不作为本期重点，但基础 HTTP Header 等接口属性仍然属于模型范围。

# 四、整体架构

采用输入层、统一模型层、输出层的三层架构。

```text
                    原始接口文档
                         |
          +--------------+--------------+
          |              |              |
       OpenAPI         Markdown        PDF
          |              |              |
        Apifox          Word           HTML
          |              |              |
          +--------------+--------------+
                         |
                         v
              大模型理解与语义识别
                         |
                         v
              接口定义提取与归一化
                         |
                         v
          +-----------------------------+
          |                             |
          |   HTTP API Definition Model |
          |                             |
          |       统一接口对象模型        |
          |                             |
          +-----------------------------+
                         |
                         v
                   模型检查
                         |
                         v
                大模型目标格式转换
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
      TypeScript      OpenAPI       JSON Schema
          |              |              |
          v              v              v
        Java / Go      Markdown      其他格式
```

重要约束：

- 不同来源的接口文档统一由大模型理解。
- 不为每种文档格式单独开发解析器。
- 所有输入最终统一归一化为 HTTP API Definition Model。
- 所有输出均以统一模型为依据。
- 不允许绕过统一模型直接从原始文档生成目标产物。

# 五、统一接口对象模型设计

## 5.1 模型定位

模型名称：HTTP API Definition Model。

它描述 HTTP 接口客观存在的事实，而不是某一种接口文档格式。

设计时可以参考：

- OpenAPI 3.1：HTTP 接口结构及请求响应定义。
- JSON Schema：数据结构和字段约束。
- Smithy：服务、操作和数据模型的分层思想。

但不直接采用任何一个现有规范作为内部模型。

## 5.2 核心对象

| 对象 | 职责 |
|---|---|
| API | 一组相关 HTTP 接口的基本信息 |
| Operation | 一个具体的 HTTP 接口操作 |
| Parameter | HTTP 请求参数 |
| Request Body | HTTP 请求体 |
| Response | HTTP 响应定义 |
| Schema | 数据结构定义 |
| Constraint | 数据约束 |
| Example | 示例数据 |
| Documentation | 接口和字段说明 |
| Reference | 数据结构之间的引用关系 |

## 5.3 API

描述一组相关 HTTP 接口的整体信息。

主要属性：

- name：API 名称
- version：版本
- description：整体说明
- operations：接口集合
- schemas：公共数据结构集合

API 只是组织接口定义的容器，不包含具体编程语言或框架的信息。

## 5.4 Operation

描述一个具体的 HTTP 操作。

主要属性：

- id：接口唯一标识
- name：接口名称
- description：接口描述
- method：HTTP 请求方法
- path：HTTP 请求路径
- parameters：请求参数
- requestBody：请求体
- responses：响应集合
- deprecated：是否废弃

一个 Operation 对应一个明确的 HTTP 方法和路径组合。

示例：

```json
{
  "id": "getUser",
  "name": "获取用户信息",
  "description": "根据用户 ID 获取用户信息",
  "method": "GET",
  "path": "/users/{id}"
}
```

## 5.5 Parameter

描述 HTTP 请求参数。

支持以下参数位置：

- path：路径参数
- query：查询参数
- header：请求头
- cookie：Cookie 参数

主要属性：

- name：参数名称
- in：参数位置
- required：是否必填
- schema：参数数据结构
- description：参数说明
- example：示例值
- deprecated：是否废弃

示例：

```json
{
  "name": "id",
  "in": "path",
  "required": true,
  "schema": {
    "type": "integer"
  },
  "description": "用户 ID"
}
```

参数的位置属于接口事实的一部分，不能在转换时丢失。

## 5.6 Request Body

描述 HTTP 请求体。

主要属性：

- required：请求体是否必填
- contentType：请求体媒体类型
- schema：请求体数据结构
- description：请求体说明
- examples：请求示例

需要支持：

- application/json
- application/x-www-form-urlencoded
- multipart/form-data
- text/plain
- 其他 HTTP 媒体类型

## 5.7 Response

描述 HTTP 响应。

主要属性：

- statusCode：HTTP 状态码
- description：响应说明
- headers：响应头定义
- contentType：响应媒体类型
- schema：响应数据结构
- examples：响应示例

需要支持一个接口存在多个响应状态码的情况。

不能简单地将所有响应合并为一个对象。

## 5.8 Schema

Schema 是统一模型最重要的核心对象之一。

负责描述请求和响应中的数据结构。

基础类型：

| 类型 | 含义 |
|---|---|
| object | 对象 |
| array | 数组 |
| string | 字符串 |
| integer | 整数 |
| number | 数值 |
| boolean | 布尔值 |
| null | 空值 |
| unknown | 未知或无法确定的类型 |

其中 unknown 代表信息不足，不能将其理解为允许任意类型的业务定义。

Schema 主要属性：

- type：数据类型
- properties：对象属性
- items：数组元素结构
- required：必填属性集合
- enum：枚举值
- nullable：是否允许 null
- description：结构说明
- format：数据格式
- reference：结构引用
- constraints：数据约束
- examples：示例值

需要支持复杂数据结构：

- 嵌套对象
- 多层数组
- 对象数组
- 联合类型
- 交叉组合类型
- 递归引用
- 公共 Schema 引用

## 5.9 Constraint

描述字段的取值约束。

包括：

- minimum
- maximum
- minLength
- maxLength
- minItems
- maxItems
- pattern
- format
- uniqueItems

这些约束属于接口事实，不应该因为某个目标格式无法直接表达而在统一模型中删除。

## 5.10 Documentation

统一描述接口和字段的业务说明。

包括：

- 接口描述
- 参数描述
- 字段描述
- 枚举值说明
- 废弃说明
- 补充备注

描述信息应尽量保留原始文档中的内容。

# 六、统一模型的数据语义规范

这一部分用于约束大模型如何理解和构建统一模型。

## 6.1 必填与可选

必填与可选是两个不同的概念。

必填属性表示调用方必须提供该字段。

可选属性表示调用方可以不提供该字段。

不能根据字段是否允许 null 推断字段是否必填。

## 6.2 可空与非空

可空与可选也不是同一个概念。

例如：

```text
name:
  required: true
  nullable: false
```

表示字段必须提供，且不能为 null。

```text
name:
  required: false
  nullable: true
```

表示字段可以不提供，也可以提供 null。

两种语义必须独立表达。

## 6.3 枚举

枚举值和枚举业务说明需要分别保留。

例如：

```text
status:
  type: integer
  enum:
    - value: 1
      description: 正常
    - value: 2
      description: 禁用
```

不能只保留枚举值而丢失业务含义。

## 6.4 类型不确定性

当原始文档无法确定字段类型时：

- 不允许根据字段名称推测类型。
- 不允许根据示例值直接认定字段类型，除非文档明确表明示例具有类型约束意义。
- 应标记为 unknown。
- 应记录不确定的原因。
- 必要时请求用户确认。

## 6.5 Schema 引用关系

Schema 应支持独立定义和引用。

多个接口可以引用同一个 Schema。

需要能够识别：

- Schema 定义
- Schema 引用
- 嵌套引用
- 递归引用

是否在最终输出中复用公共类型，由输出格式的生成策略决定。

# 七、原始文档识别与模型构建规范

本 Skill 不实现文件解析器。

所有文档理解和接口语义识别均由大模型完成。

## 7.1 输入形式

用户可以提供：

- 一份接口文档。
- 多份接口文档。
- 已有 OpenAPI 文件。
- Markdown 内容。
- PDF 或 Word 文件。
- 网页内容。
- 图片或截图。
- 其他能够被当前模型读取的内容。

不限制输入文档的具体格式。

如果当前模型无法读取某种输入内容，应明确告知用户，而不是假设已经成功解析。

## 7.2 接口识别

大模型需要从原始文档中识别 HTTP 接口。

提取：

- 接口名称
- HTTP Method
- Path
- 接口描述
- 请求参数
- 请求体
- 响应状态码
- 响应数据结构

对于多份文档，需要识别不同文档之间的接口关系，避免遗漏或重复。

## 7.3 数据结构识别

大模型需要识别：

- 字段名称
- 字段类型
- 必填属性
- 可空属性
- 枚举
- 字段说明
- 嵌套结构
- 引用关系
- 取值约束
- 示例值

需要区分真实定义和仅用于展示的示例。

## 7.4 模型构建

将识别结果整理为统一 HTTP API Definition Model。

要求：

1. 所有接口使用统一结构。
2. 相同语义使用相同的模型表达。
3. 保留原始业务描述。
4. 保留字段约束。
5. 保留 Schema 引用关系。
6. 不丢失原始信息。
7. 对不确定内容进行标记。
8. 不允许擅自补充接口定义。

## 7.5 信息来源追踪

建议统一模型支持来源信息。

例如：

```json
{
  "name": "userId",
  "schema": {
    "type": "integer"
  },
  "required": true,
  "source": {
    "document": "用户接口文档",
    "location": "获取用户信息 / 请求参数"
  },
  "certainty": "explicit"
}
```

其中：

- explicit：原文明确提供。
- inferred：大模型推断得到。
- unknown：无法确定。

`source` 和 `certainty` 是模型的溯源元数据，不属于 HTTP 接口本身的业务属性。

对于推断信息，需要保留推断依据，不得伪装成原始文档明确给出的事实。

# 八、输出格式规范

输出层根据用户需求，将统一模型转换为目标表达形式。

所有输出必须基于统一模型，不允许绕过统一模型直接生成。

## 8.1 TypeScript

用于生成前端可直接使用的接口类型及请求函数。

生成内容：

- 请求参数类型
- 响应数据类型
- 请求函数
- HTTP 请求方法
- 字段说明
- 枚举说明

### 文件组织原则

1. 一个接口生成一个独立文件。
2. 所有文件直接放在指定输出目录。
3. 不创建业务目录。
4. 不按业务模块分类。
5. 文件内的类型定义必须自包含。
6. 不允许跨接口引用其他文件中的类型。
7. 不允许通过 Import、继承或公共类型抽取实现跨文件复用。
8. 不同接口即使使用相同的数据结构，也需要在各自文件内独立定义。

### 类型定义原则

- 使用 TypeScript 原生类型表达。
- 类型名称使用 PascalCase。
- 字段名称保留接口文档中的原始命名。
- 使用可选属性表达非必填字段。
- 使用 null 联合类型表达可空字段。
- 保留接口文档中的枚举值及其说明。
- 使用 TSDoc / JSDoc 描述类型和字段。
- 不擅自补充接口文档中没有定义的字段。
- 不根据字段名称推测字段类型。

### 请求函数原则

统一使用原生 fetch。

请求函数需要包含接口文档定义的 HTTP Method 和 Path。

示例：

```typescript
/**
 * 获取用户信息
 */
export interface GetUserParams {
  /** 用户 ID */
  id: number;
}

/**
 * 用户信息
 */
export interface GetUserResponse {
  /** 用户 ID */
  id: number;

  /** 用户名称 */
  name: string;

  /**
   * 用户状态
   * - 1：正常
   * - 2：禁用
   */
  status: 1 | 2;
}

/**
 * 获取用户信息
 */
export function getUser(
  params: GetUserParams
): Promise<Response> {
  return fetch('/users/{id}', {
    method: 'GET',
  });
}
```

具体约定：

1. 统一使用原生 fetch。
2. 必须包含接口定义中的 HTTP Method。
3. 请求参数只用于提供业务参数的 TypeScript 类型约束。
4. 请求参数由上游调用方提前处理。
5. 不负责 Path 参数替换。
6. 不负责 Query 参数拼接。
7. 不负责请求体序列化。
8. 不负责 Header 和鉴权处理。
9. 不负责响应数据解析。
10. 不负责错误处理。
11. 不额外提供 init 参数。
12. 不增加额外的 RequestInit 参数。
13. 不对上游已经处理好的参数进行二次加工。
14. 返回类型统一为 Promise<Response>。

上述请求函数只表达接口的请求方法和路径，不承担实际请求参数处理逻辑。

## 8.2 OpenAPI / Swagger

将统一模型转换为 OpenAPI 3.1 描述文件。

要求：

- 保留 HTTP Method 和 Path。
- 保留请求参数位置。
- 保留 Request Body。
- 保留 Response 和 Status Code。
- 保留 Schema 结构。
- 保留字段约束。
- 保留描述、示例及枚举说明。
- 对无法直接表达的信息进行说明。

## 8.3 JSON Schema

将统一模型中的 Schema 转换为 JSON Schema。

重点保留：

- 类型
- 属性
- 必填约束
- 枚举
- 数值约束
- 字符串约束
- 数组约束
- 组合类型
- 引用关系

## 8.4 其他输出格式

后续可以扩展：

- Java 类型定义
- Go 类型定义
- Markdown 接口文档
- 其他语言的类型定义

新增输出格式不应该要求修改统一接口模型。

# 九、转换与质量检查规范

## 9.1 统一模型检查

大模型根据统一模型规范检查：

- 接口定义是否完整。
- HTTP Method 是否有效。
- Path 是否完整。
- 参数位置是否正确。
- Schema 结构是否合理。
- 引用关系是否有效。
- 必填与可空语义是否明确。
- 是否存在无法确定的信息。
- 是否存在接口之间的定义冲突。

## 9.2 输出结果检查

大模型需要对比统一模型和输出结果。

重点检查：

- 是否遗漏接口。
- 是否遗漏请求参数。
- 是否遗漏响应字段。
- 字段类型是否一致。
- 必填和可空是否一致。
- 枚举值是否完整。
- 字段说明是否保留。
- HTTP Method 和 Path 是否一致。
- 是否存在未经确认的推断。

## 9.3 信息损失报告

不同表达形式的能力可能不同，转换不一定完全无损。

如果目标格式无法表达某项信息，需要记录：

- 丢失的信息。
- 对应接口或字段。
- 无法表达的原因。
- 是否存在替代表达方式。

不允许静默丢弃信息。

## 9.4 外部工具辅助校验

如果执行环境具备相关工具，可以辅助检查：

| 输出格式 | 可选校验工具 |
|---|---|
| TypeScript | TypeScript Compiler |
| OpenAPI | OpenAPI 文档校验器 |
| JSON Schema | JSON Schema 校验器 |

这些工具属于可选的辅助能力，不是 Skill 的必要依赖，也不要求 Skill 自行开发。

# 十、Skill 执行流程

```text
开始
  |
  v
接收用户输入
  |
  v
识别输入内容和接口范围
  |
  v
大模型理解原始接口文档
  |
  v
识别 HTTP 接口及数据结构
  |
  v
构建统一 API Definition Model
  |
  v
检查模型完整性和语义一致性
  |
  +---- 存在歧义或缺失信息
  |          |
  |          v
  |      标记问题
  |          |
  |          v
  |      必要时请求用户确认
  |
  v
确定输出目标格式
  |
  v
基于统一模型生成目标产物
  |
  v
检查生成结果
  |
  v
输出文件及转换报告
  |
  v
结束
```

## 10.1 用户输入

用户可以提供：

- 原始接口文档。
- 多份接口文档。
- 已有统一接口对象模型。
- 指定接口范围。
- 指定输出格式。

## 10.2 接口范围识别

支持：

- 全量接口。
- 指定接口。
- 指定接口路径。
- 指定接口模块。
- 多份文档中的部分接口。

如果范围不明确，优先根据上下文推理；无法确定时，再询问用户。

## 10.3 输出目标识别

根据用户需求确定输出格式。

例如：

- 生成 TypeScript。
- 生成 OpenAPI。
- 生成 JSON Schema。
- 同时生成多种格式。
- 仅生成统一接口对象模型。

如果没有明确指定输出目标，应询问用户。

# 十一、项目资产组织建议

```text
http-api-definition-converter/
│
├── README.md
│
├── model/
│   ├── api-definition.md
│   ├── operation.md
│   ├── parameter.md
│   ├── request-body.md
│   ├── response.md
│   ├── schema.md
│   ├── constraint.md
│   ├── documentation.md
│   └── provenance.md
│
├── rules/
│   ├── core-principles.md
│   ├── document-understanding.md
│   ├── model-normalization.md
│   ├── model-validation.md
│   └── transformation.md
│
├── output-formats/
│   ├── typescript.md
│   ├── openapi.md
│   ├── json-schema.md
│   └── markdown.md
│
└── examples/
    ├── source-documents/
    ├── canonical-model/
    └── generated-outputs/
```

说明：

- `model/`：定义统一接口对象模型及其语义。
- `rules/`：定义大模型理解、提取、归一化和检查规则。
- `output-formats/`：定义各目标格式的生成规范。
- `examples/`：提供输入文档、统一模型和生成结果的对照示例。

这些目录属于 Skill 的知识资产组织结构，不代表需要实现对应的软件解析器或转换器。

# 十二、第一期实施范围

建议分为以下阶段。

## Phase 1：统一模型设计

完成：

- HTTP API Definition 核心概念。
- Operation 数据模型。
- Parameter 数据模型。
- Request Body 数据模型。
- Response 数据模型。
- Schema 数据模型。
- Constraint 数据模型。
- 引用和递归结构设计。
- 来源信息与确定性标记设计。

## Phase 2：模型构建规则

完成：

- 不同形式文档的理解规则。
- 接口识别规则。
- 数据结构提取规则。
- 必填和可空识别规则。
- 枚举识别规则。
- 未知信息处理规则。
- 模型归一化规则。
- 信息冲突处理规则。

## Phase 3：输出规范

优先支持：

- TypeScript。
- OpenAPI 3.1。

明确每种目标格式的生成规则和质量检查标准。

## Phase 4：端到端验证

选择若干不同形式的接口文档进行验证。

检查：

- 是否能够正确识别接口。
- 是否能够正确构建统一模型。
- 是否保留原始定义信息。
- 是否能够生成不同目标格式。
- 不同输出之间是否保持语义一致。

## Phase 5：扩展

根据实际需要增加：

- JSON Schema。
- Markdown。
- Java / Go。
- 更多输入文档类型。
- 更多目标表达形式。

---

# 十三、最终设计结论

本项目不是一个单纯的 TypeScript 类型生成工具，也不是一个 OpenAPI 转换工具。

它的核心是建立一套独立的 HTTP API Definition Model，通过大模型理解原始接口文档，并将接口事实转换为统一模型，再根据不同需求生成对应的表达形式。

最终遵循以下原则：

1. HTTP 接口定义是客观存在的事实。
2. TypeScript、OpenAPI、Java、Go 等只是接口事实的不同表达形式。
3. 统一接口模型不依赖任何一种具体表达形式。
4. 上游支持任意形式的 HTTP 接口文档。
5. 所有原始文档的理解和语义识别均由大模型完成。
6. 不开发针对特定文档格式的解析器。
7. 所有输入最终统一转换为 HTTP API Definition Model。
8. 所有输出都从统一模型生成，不直接依赖其他输出格式。
9. 转换过程必须尽可能保留原始接口语义。
10. 对无法确定的信息进行标注，不允许 Agent 擅自补全。
11. 代码生成、语法检查等工具属于可选辅助能力，不构成 Skill 的必要依赖。
12. 统一模型及其语义规则是整个 Skill 最核心的设计资产。

**最终定位：一个以 HTTP API Definition Model 为核心，通过大模型实现多格式接口语义理解、标准化建模和多目标表达转换的 Skill。**