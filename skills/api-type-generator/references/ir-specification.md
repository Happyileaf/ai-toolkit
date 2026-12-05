# Unified IR Specification

IR 是文档解析器与 TypeScript Generator 之间唯一的数据契约。输入适配器负责保留源信息；Agent 只补充需要语义理解的内容；Generator 不读取原始文档，也不自行推断。

## 顶层结构

```ts
interface ApiDocument {
  version: 1;
  source: string;
  apis: ApiDefinition[];
  diagnostics: Diagnostic[];
}
interface ApiDefinition {
  id: string;                 // operationId 优先，否则 METHOD + PATH
  name: string;               // 稳定的 PascalCase 名称
  method: string;
  path: string;
  description?: string;
  request?: RequestDefinition;
  responses: ResponseDefinition[];
  source?: SourceLocation;
}
interface RequestDefinition {
  pathParams?: FieldDefinition[];
  queryParams?: FieldDefinition[];
  headers?: FieldDefinition[];
  body?: { required: ConstraintValue<boolean>; contentType?: string; type: TypeDefinition; description?: string };
}
interface FieldDefinition {
  name: string;
  type: TypeDefinition;
  required: ConstraintValue<boolean>;
  nullable: ConstraintValue<boolean>;
  description?: string;
  source?: SourceLocation;
}
interface ResponseDefinition {
  statusCode: string;
  description?: string;
  contentType?: string;
  type: TypeDefinition;
  source?: SourceLocation;
}
type ConstraintValue<T> =
  | { status: 'known'; value: T }
  | { status: 'unknown'; reason: string };
interface SourceLocation { document: string; location?: string }
interface Diagnostic {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  apiName?: string;
  fieldPath?: string;
  sourceLocation?: string;
}
```

## TypeDefinition

```ts
type TypeDefinition =
  | { kind: 'string' | 'integer' | 'number'; format?: string }
  | { kind: 'boolean' | 'null' }
  | { kind: 'array'; items: TypeDefinition }
  | { kind: 'object'; properties: FieldDefinition[] }
  | { kind: 'dictionary'; value: TypeDefinition }
  | { kind: 'enum'; values: Array<string | number> }
  | { kind: 'union' | 'intersection'; types: TypeDefinition[] }
  | { kind: 'unknown'; reason: string };
```

## 语义约束

- `type`、`required`、`nullable` 分开记录；不得用其中一个维度替代另一个。
- 只有来源明确表达时才写 `known`；否则写 `unknown` 并给出可理解的 reason。
- 记录原始文件及尽可能精确的位置。冲突不得通过覆盖丢失。
- Schema 缓存可以共享，但生成产物不能依赖其他接口文件。
- 当前 CLI 对 OpenAPI 的标准约束按 OpenAPI 3.x 语义解释；自然语言输入适配器未来必须显式区分“文档未声明”和“格式规范提供默认值”。
