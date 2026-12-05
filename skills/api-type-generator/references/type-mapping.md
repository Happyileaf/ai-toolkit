# Type Mapping

| IR kind | TypeScript |
|---|---|
| string | string |
| integer / number | number |
| boolean | boolean |
| null | null |
| array | T[] |
| object | 当前接口文件内的对象结构 |
| dictionary | Record<string, T> |
| enum | 字面量联合类型 |
| union | A \| B |
| intersection | A & B |
| unknown | unknown + TODO 注释 |

## Optional 与 Nullable

| Contract | TypeScript |
|---|---|
| required + non-null | `field: T` |
| optional + non-null | `field?: T` |
| required + nullable | `field: T \| null` |
| optional + nullable | `field?: T \| null` |

必填性未知和 Nullable 未知必须分别标记。未知字段不能因为“看起来像”某种常见字段而推断。TypeScript 语法不能完整表达“必填性未知”，因此属性声明采用保守占位，并保留 TODO；转换报告必须将该接口标记为 partial，提醒人工确认。

## OpenAPI 语义

- OpenAPI 3.0：属性是否必填由父 Schema 的 `required` 数组定义；`nullable: true` 显式允许 null，未设置时按 OAS 3.0 规范默认非 nullable。
- OpenAPI 3.1：允许通过 JSON Schema 的 `type: [..., "null"]` 表达 null；不得把普通类型自动变成 nullable。
- 参数的 path 位置在 OpenAPI 中必填；query/header 按参数的 required 声明。
- enum 只保留文档给出的值，不补充推测值。
- example/examples 仅作为示例，不用于生成正式字段类型。
