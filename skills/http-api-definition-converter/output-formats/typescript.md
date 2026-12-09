# TypeScript 输出规范

## 定位

本 Skill 的统一模型结构由 `types/canonical-model.ts` 定义。这里的 TypeScript 输出规范描述的是面向使用者生成的接口类型和请求定义文件；这些产物必须从统一模型生成，不能反过来替代或修改统一模型。

## 输出内容

根据接口事实生成：
- 请求参数类型。
- 响应数据类型。
- 请求函数。
- HTTP Method 和 Path。
- 类型、字段、枚举及接口说明。

## 文件组织

1. 一个 Operation 生成一个独立文件。
2. 所有接口文件直接放在用户指定的输出目录，不创建业务目录，不按模块分类。
3. 每个文件内的类型定义必须自包含。
4. 不跨接口文件引用其他文件的类型。
5. 不使用 Import、继承或公共类型抽取实现跨文件复用。
6. 即使多个接口使用相同 Schema，也在各自文件内独立定义。

## 类型映射

- 使用 TypeScript 原生类型。
- 类型名称使用 PascalCase；字段名保留原始命名。
- required=false 使用可选属性 `?`。
- nullable=true 使用 `| null`；不得以可选属性代替 null。
- 枚举值及其业务说明必须保留。可用字面量联合类型表达枚举值，并使用 TSDoc/JSDoc 保留说明。
- 嵌套对象、数组、联合类型和交叉类型应按模型语义表达。
- Schema reference 在当前接口文件中展开为自包含定义；避免跨文件引用。
- unknown 映射为 `unknown`，不得使用 `any`。
- 保留字段说明、默认值、format、deprecated、readOnly/writeOnly 及可表达的约束说明。
- 不擅自增加原始定义中不存在的字段。

## 请求函数约定

统一使用原生 `fetch`，生成可直接调用的请求函数。

`params` 包含该 Operation 所需的全部业务变量（path、query、header、cookie 参数及请求体字段），并由生成的 Params 接口约束类型；调用方只需传入符合类型要求的对象。函数内部完整定义这些变量的消费方式：

- Path 参数：用模板字符串完成替换，如 `` `/users/${params.id}` ``，不得保留 `{id}` 形式的路径占位符。
- Query 参数：在函数内拼接到 URL；可选参数条件拼接，避免出现 `undefined`。
- Header / Cookie 参数：通过 fetch 的 `headers` 选项传入。
- Request Body：按媒体类型在函数内构造请求体，如 `application/json` 使用 `JSON.stringify` 并设置对应 Content-Type，`multipart/form-data` 使用 `FormData`。

函数不负责响应数据解析和错误处理，返回类型统一为 `Promise<Response>`；不额外提供 init 或 RequestInit 参数。鉴权等横切能力的获取不在统一模型范围内，但若其以 header/cookie 参数形式被建模，仍按上述规则从 params 读取。

示例一：GET 请求，Path 与可选 Query 均在函数内消费。

```typescript
/**
 * 获取用户信息
 */
export interface GetUserParams {
  /** 用户 ID */
  id: number;

  /** 是否返回统计信息 */
  includeStats?: boolean;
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
  const query = params.includeStats === undefined
    ? ''
    : `?includeStats=${params.includeStats}`;

  return fetch(`/users/${params.id}${query}`, {
    method: 'GET',
  });
}
```

示例二：POST 请求，请求体在函数内按媒体类型序列化。

```typescript
/**
 * 创建用户
 */
export interface CreateUserParams {
  /** 用户名称 */
  name: string;

  /** 密码，仅入参 */
  password: string;

  /** 邮箱，可不传，也可显式传 null */
  email?: string | null;
}

/**
 * 创建用户
 */
export function createUser(
  params: CreateUserParams
): Promise<Response> {
  return fetch('/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
}
```

示例中的 params 是函数内唯一的数据来源：Path 替换、Query 拼接、Header/Cookie 传递和请求体序列化都在函数内直接读取 params 完成；响应解析与错误处理不纳入请求函数。

## 输出检查

逐项对照模型：
- Operation 数量、函数名、Method、Path。
- 请求参数位置和字段类型。
- required 与 nullable 的独立表达。
- Request Body 与 Response 类型。
- 每个状态码和响应结构。
- 枚举值及说明、字段注释和约束。
- 自包含要求及无跨接口 import。
- 请求函数遵守 fetch 约定，path/query/header/cookie 参数与请求体均在函数内从 params 读取并完成消费，且返回 Promise<Response>。

无法在 TypeScript 中直接表达的 HTTP 语义，应在转换报告中说明，而不是在代码中虚构运行时行为。
