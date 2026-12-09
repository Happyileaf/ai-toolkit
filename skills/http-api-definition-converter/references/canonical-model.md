# HTTP API Definition Model

## 唯一模型定义

本 Skill 的统一模型以 `types/canonical-model.ts` 为**唯一规范来源（source of truth）**。该文件直接复用项目设计文档中的 TypeScript 类型，包含正式字段、联合类型、可选属性和 JSDoc 语义说明。

- [Canonical TypeScript Model](../types/canonical-model.ts)
- [JSON Schema（Draft 2020-12）](../schemas/canonical-model.schema.json)
- [模型实例示例](../examples/)

**不要根据本说明重新发明或简化字段结构。** 若说明与 TS 文件不一致，以 TS 类型文件为准。模型变更必须先修改 TS 类型，再同步更新 JSON Schema、示例和说明。当前模型版本由 `MODEL_VERSION` 管理，值为 `1.0.0`。

## 职责与边界

- TypeScript 类型是模型结构的权威定义。
- JSON Schema 是运行时 JSON 结构校验的投影，不替代 TS 源定义。
- 本 Markdown 仅解释模型语义，不维护第二套字段清单。
- JSON Schema 不能完整表达跨字段业务不变量，必须结合 [模型校验规范](validation.md)。

## 核心语义

### Required 与 Nullable

两者正交，不可互相推断：

| required | nullable | 含义 |
|---|---|---|
| true | false | 必须提供且不能为 null |
| true | true | 必须提供，但允许 null |
| false | false | 可以不提供；提供时不能为 null |
| false | true | 可以不提供，也可以为 null |

对象属性的 required 由父级 `ObjectSchema.required` 表达；nullable 由属性自身的 `Schema.nullable` 表达。

### 类型不确定性与示例

- `type: 'unknown'` 表示资料不足，不等于允许任意类型。
- 不得根据字段名或示例值推测类型。
- 示例数据与真实定义分离。
- `certainty: 'inferred'` 必须提供 `inferenceBasis`。
- `certainty: 'unknown'` 必须提供 `unknownReason`。

### 引用、约束与接口事实

- 公共 Schema 通过 `#/schemas/<Name>` 引用，允许嵌套和递归。
- 约束属于接口事实；目标格式无法表达时，进入信息损失报告。
- 枚举值与枚举业务说明分别保留。
- 参数位置、多响应状态码和多媒体类型不得合并或丢失。

## 语义不变量

以下规则不能仅依赖 TypeScript 编译或 JSON Schema 结构校验，必须由 Skill 执行语义检查：

1. `Operation.id` 全局唯一；`(method, path)` 组合唯一。
2. Path 模板中的每个变量必须且只能对应同名 `in: 'path'` 参数，反之亦然；path 参数必须 required。
3. 每个 `$ref` 必须指向根 `schemas` 中存在的 key；允许递归引用。
4. 每个 Operation 至少包含一个 Response。
5. `ObjectSchema.required` 中的名称必须存在于 `properties`。
6. 同一 RequestBody / Response 的 `contentType` 不得重复。
7. Constraint 只能出现在适配的 Schema 类型上。
8. `unknown` Schema 不得携带 enum 或类型专属约束。

详见 [模型校验规范](validation.md)。
