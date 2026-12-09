/**
 * HTTP API Definition Model
 * 统一接口对象模型（Canonical API Model / API IR）
 *
 * 定位：
 * - 描述 HTTP 接口的客观事实，独立于任何编程语言与接口文档格式
 * - 所有输入文档归一化为本模型，所有输出格式均由本模型生成
 * - 本文件是模型的形式化定义，字段语义以 JSDoc 注释为准
 *
 * 核心语义约定：
 * 1. required（必填）与 nullable（可空）是两个正交概念，禁止互相推断
 * 2. 类型无法确定时使用 type: 'unknown'，并在 provenance 中记录原因，
 *    禁止按字段名称或示例值猜测类型
 * 3. 所有 inferred 信息必须给出 inferenceBasis，不得伪装成原文明确事实
 * 4. 约束属于接口事实；目标格式无法表达时进入信息损失报告，不得从模型中删除
 */

/** 模型自身版本，遵循 SemVer。模型结构发生不兼容变更时升级 */
export const MODEL_VERSION = '1.0.0' as const;

/** JSON 可序列化值，用于 default、example 等字段 */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// =========================================================================
// 一、溯源与确定性（Provenance）
// =========================================================================

/** 信息确定性：原文明确给出 / 大模型推断 / 无法确定 */
export type Certainty = 'explicit' | 'inferred' | 'unknown';

/** 信息来源位置 */
export interface Source {
  /** 来源文档名称，如「用户接口文档.pdf」 */
  document?: string;
  /** 文档内位置，如「获取用户信息 / 请求参数」 */
  location?: string;
}

/**
 * 溯源元数据，不属于 HTTP 接口本身的业务属性。
 * 可挂载在 Operation / Parameter / RequestBody / Response / Schema 上。
 */
export interface Provenance {
  source?: Source;
  certainty: Certainty;
  /** certainty = 'inferred' 时必填，记录推断依据 */
  inferenceBasis?: string;
  /** certainty = 'unknown' 时必填，记录无法确定的原因 */
  unknownReason?: string;
}

// =========================================================================
// 二、文档与示例
// =========================================================================

/** 接口级业务说明；字段级说明直接使用各对象上的 description */
export interface Documentation {
  /** 简短标题，对应 OpenAPI summary */
  summary?: string;
  /** 完整业务描述 */
  description?: string;
  /** 补充备注 */
  remarks?: string;
}

/** 示例数据。必须与「真实定义」区分，示例本身不构成类型约束 */
export interface Example {
  name?: string;
  summary?: string;
  description?: string;
  value: JsonValue;
}

// =========================================================================
// 三、数据约束（Constraint）
// =========================================================================

/**
 * 字段取值约束。仅允许出现在适配的 Schema 类型上：
 * - minimum / maximum / exclusiveMinimum / exclusiveMaximum：integer、number
 * - minLength / maxLength / pattern：string
 * - minItems / maxItems / uniqueItems：array
 */
export interface Constraint {
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  minLength?: number;
  maxLength?: number;
  /** 正则表达式字符串 */
  pattern?: string;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
}

// =========================================================================
// 四、Schema（数据结构，模型核心）
// =========================================================================

/** 基础类型；unknown 表示信息不足，不等于允许任意类型 */
export type PrimitiveType =
  | 'string'
  | 'integer'
  | 'number'
  | 'boolean'
  | 'null'
  | 'unknown';

/** 枚举值及其业务说明，二者必须分别保留 */
export interface EnumValue {
  value: string | number | boolean;
  description?: string;
}

/** 多态判别器，配合 oneOf / anyOf / object 使用 */
export interface Discriminator {
  /** 作为判别依据的属性名 */
  propertyName: string;
  /** 判别值 -> 根 schemas 中的引用名 */
  mapping?: Record<string, string>;
}

/** 所有 Schema 变体共享的字段 */
export interface SchemaBase {
  description?: string;
  /** 是否允许 null，与必填语义独立 */
  nullable?: boolean;
  deprecated?: boolean;
  /** 数据格式提示，如 int64、date-time、binary */
  format?: string;
  /** 默认值 */
  default?: JsonValue;
  examples?: Example[];
  constraints?: Constraint;
  /** 仅响应中出现（如服务端生成字段） */
  readOnly?: boolean;
  /** 仅请求中出现（如密码字段） */
  writeOnly?: boolean;
  provenance?: Provenance;
}

/** 对象结构 */
export interface ObjectSchema extends SchemaBase {
  type: 'object';
  properties?: Record<string, Schema>;
  /** 必填属性名集合；语义为调用方必须提供，与 nullable 无关 */
  required?: string[];
  discriminator?: Discriminator;
  /** 字典/映射结构：true 表示允许任意附加属性，Schema 表示附加属性的结构 */
  additionalProperties?: boolean | Schema;
}

/** 数组结构，支持多层数组与对象数组 */
export interface ArraySchema extends SchemaBase {
  type: 'array';
  items: Schema;
}

/** 基础类型结构，枚举只允许出现在此变体上 */
export interface PrimitiveSchema extends SchemaBase {
  type: PrimitiveType;
  enum?: EnumValue[];
}

/**
 * 公共 Schema 引用。
 * 引用目标为根 ApiDefinition.schemas 中的 key，格式固定为 `#/schemas/<Name>`。
 * 引用可以嵌套，也可以递归（结构直接或间接引用自身）。
 */
export interface ReferenceSchema {
  $ref: string;
  nullable?: boolean;
  description?: string;
  provenance?: Provenance;
}

/** 联合类型：恰好匹配其中一个成员 */
export interface OneOfSchema extends SchemaBase {
  oneOf: Schema[];
  discriminator?: Discriminator;
}

/** 联合类型：匹配任意一个或多个成员 */
export interface AnyOfSchema extends SchemaBase {
  anyOf: Schema[];
}

/** 交叉组合类型：所有成员合并 */
export interface AllOfSchema extends SchemaBase {
  allOf: Schema[];
}

/**
 * Schema 判别联合。通过结构字段（type / $ref / oneOf / anyOf / allOf）区分变体。
 */
export type Schema =
  | ObjectSchema
  | ArraySchema
  | PrimitiveSchema
  | ReferenceSchema
  | OneOfSchema
  | AnyOfSchema
  | AllOfSchema;

// =========================================================================
// 五、Parameter（请求参数）
// =========================================================================

export type ParameterLocation = 'path' | 'query' | 'header' | 'cookie';

export interface Parameter {
  name: string;
  /** 参数位置，属于接口事实，转换时不得丢失或变更 */
  in: ParameterLocation;
  /** 是否必填；path 参数恒为 true */
  required: boolean;
  schema: Schema;
  description?: string;
  example?: JsonValue;
  deprecated?: boolean;
  provenance?: Provenance;
}

// =========================================================================
// 六、Request Body（请求体，支持多种媒体类型）
// =========================================================================

/** 媒体类型与其数据结构的绑定，请求体和响应共用 */
export interface MediaType {
  /** 如 application/json、multipart/form-data */
  contentType: string;
  schema: Schema;
  examples?: Example[];
}

export interface RequestBody {
  required: boolean;
  description?: string;
  /** 同一请求体可声明多种媒体类型，替代单一 contentType */
  content: MediaType[];
  provenance?: Provenance;
}

// =========================================================================
// 七、Response（响应，按状态码分别建模，禁止合并）
// =========================================================================

export interface ResponseHeader {
  name: string;
  schema: Schema;
  required?: boolean;
  description?: string;
  deprecated?: boolean;
}

/** HTTP 状态码；'default' 对应 OpenAPI 的兜底响应 */
export type StatusCode = number | 'default';

export interface Response {
  statusCode: StatusCode;
  description: string;
  headers?: ResponseHeader[];
  /** 无响应体（如 204）时省略 content */
  content?: MediaType[];
  provenance?: Provenance;
}

// =========================================================================
// 八、Operation（一个 HTTP 方法 + 路径组合）
// =========================================================================

export type HttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'PATCH'
  | 'HEAD'
  | 'OPTIONS'
  | 'TRACE';

export interface Operation {
  /** 全局唯一标识 */
  id: string;
  /** 接口名称（业务名） */
  name: string;
  docs?: Documentation;
  method: HttpMethod;
  /** 路径模板，路径参数使用 `{name}` 形式，如 /users/{id} */
  path: string;
  parameters: Parameter[];
  requestBody?: RequestBody;
  /** 至少包含一个响应，多个状态码必须分别建模 */
  responses: Response[];
  deprecated?: boolean;
  /** 逻辑分组标签，用于文档组织，不承载业务语义 */
  tags?: string[];
  provenance?: Provenance;
}

// =========================================================================
// 九、API（顶层容器）
// =========================================================================

export interface Server {
  /** 服务基础地址，如 https://api.example.com/v1 */
  baseUrl: string;
  description?: string;
}

export interface ApiDefinition {
  /** 取值应等于 MODEL_VERSION，标识本实例遵循的模型版本 */
  modelVersion: string;
  /** API 名称 */
  name: string;
  /** API 业务版本（与 modelVersion 区分） */
  version?: string;
  docs?: Documentation;
  servers: Server[];
  operations: Operation[];
  /** 公共数据结构表，ReferenceSchema 通过 #/schemas/<Name> 引用 */
  schemas: Record<string, Schema>;
  provenance?: Provenance;
}

/*
 * 鉴权说明：本期不建立独立的安全模型，Authorization 等鉴权头以
 * in: 'header' 的普通 Parameter 表达。
 *
 * =========================================================================
 * 十、模型不变量（Model Invariants，供第九章模型检查使用）
 * =========================================================================
 * 1. Operation.id 全局唯一；(method, path) 组合全局唯一。
 * 2. path 中每个 `{var}` 必须存在一个 in: 'path' 的同名 Parameter，
 *    反之亦然；path 参数的 required 恒为 true。
 * 3. ReferenceSchema.$ref 必须指向根 schemas 中存在的 key；
 *    引用格式固定为 `#/schemas/<Name>`；允许递归引用。
 * 4. ArraySchema.items 必填；enum 仅允许出现在 PrimitiveSchema 上。
 * 5. Constraint 字段只能出现在适配类型上（见 Constraint 注释）。
 * 6. 每个 Operation 至少包含一个 Response。
 * 7. certainty = 'inferred' 时 inferenceBasis 必填；
 *    certainty = 'unknown' 时 unknownReason 必填。
 * 8. ObjectSchema.required 中的每个名称必须存在于 properties 中。
 * 9. 同一 RequestBody / Response 的 content 中，contentType 不得重复。
 * 10. 类型为 'unknown' 的 Schema 不得携带 enum 或类型专属 Constraint。
 */
