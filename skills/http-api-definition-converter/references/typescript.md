# TypeScript Output Rules

## 1. 目标

将统一模型表达为前端可使用的 TypeScript 类型和轻量请求函数。TypeScript 是目标表达，不是统一模型本身。

## 2. 文件组织（强约束）

1. 一个接口生成一个独立文件。
2. 所有接口文件直接放在用户指定的输出目录。
3. 不创建业务目录，不按业务模块分类。
4. 每个文件内的类型定义必须自包含。
5. 不允许跨接口文件引用其他文件中的类型。
6. 不允许通过 import、继承或公共类型抽取实现跨文件复用。
7. 即使多个接口使用相同数据结构，也必须在各自文件中独立定义。

## 3. 类型定义

- 使用 TypeScript 原生类型。
- 类型名称使用 PascalCase。
- 字段名保留接口文档中的原始命名。
- 非必填字段使用可选属性 `?`。
- 可空字段使用 `| null`。
- required 与 nullable 独立映射。例如 required=true、nullable=true 应为必填属性且类型包含 null。
- 枚举保留原始值；尽量通过 literal union 表达，并在注释中保留每个值的业务说明。
- 使用 TSDoc/JSDoc 描述接口、类型和字段。
- 不擅自补充源文档没有定义的字段。
- 不根据字段名称或示例值推测字段类型。
- 对 unknown 使用 `unknown`，并在注释中说明原始信息不足；不得用 `any` 替代。

## 4. 请求函数（固定约定）

- 统一使用原生 `fetch`。
- 必须包含模型定义的 HTTP Method 和 Path。
- 请求参数仅用于提供业务参数的 TypeScript 类型约束。
- 请求参数由上游调用方提前处理。
- 不负责 Path 参数替换。
- 不负责 Query 参数拼接。
- 不负责请求体序列化。
- 不负责 Header 和鉴权处理。
- 不负责响应数据解析。
- 不负责错误处理。
- 不额外提供 `init` 参数。
- 不增加额外的 `RequestInit` 参数。
- 不对上游已经处理好的参数进行二次加工。
- 返回类型统一为 `Promise<Response>`。

因此请求函数仅表达接口的请求方法和路径，不是完整 HTTP Client。若 path 含有模板参数，仍按模型中的原始路径表达，不在此层插入替换逻辑。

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

示例刻意不处理参数替换和响应解析，生成时不得自行增加这些行为。

## 5. 文件命名

优先使用稳定 operation id 转换为文件名；若没有 id，可从接口名称生成可读名称并在报告中说明。发生重名时追加确定性区分后缀，不覆盖其他接口文件。

## 6. 生成后检查

逐接口检查 method/path、参数类型、响应类型、字段说明、枚举和 nullable/optional 语义。检查所有文件是否自包含且没有跨文件 import。若环境具备 TypeScript Compiler，可选执行编译检查并如实报告。
