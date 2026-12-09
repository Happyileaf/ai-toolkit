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

统一使用原生 `fetch`，只表达接口定义的 HTTP Method 和 Path。

请求参数只用于提供业务参数的 TypeScript 类型约束，由上游调用方提前处理。请求函数不负责：
- Path 参数替换。
- Query 参数拼接。
- 请求体序列化。
- Header 和鉴权处理。
- 响应数据解析。
- 错误处理。

不额外提供 init 参数，不增加额外 RequestInit 参数，不对上游已经处理好的参数进行二次加工。返回类型统一为 `Promise<Response>`。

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

示例中的 params 只承担类型约束用途，不应为了“真正发起请求”而擅自加入 path/query/body/header 处理。

## 输出检查

逐项对照模型：
- Operation 数量、函数名、Method、Path。
- 请求参数位置和字段类型。
- required 与 nullable 的独立表达。
- Request Body 与 Response 类型。
- 每个状态码和响应结构。
- 枚举值及说明、字段注释和约束。
- 自包含要求及无跨接口 import。
- 请求函数遵守 fetch 约定且返回 Promise<Response>。

无法在 TypeScript 中直接表达的 HTTP 语义，应在转换报告中说明，而不是在代码中虚构运行时行为。
