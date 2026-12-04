# 统计指标注册与扩展规范

## 1. 引擎定位

Statistics Engine 不负责 HTTP 请求和分页，只接收已汇总、已校验的统一数据集（见 [data-schema.md](data-schema.md)），由 Statistics Dispatcher 选择具体统计模块。

```text
Statistics Engine
├── Statistics Dispatcher
└── Statistics Modules
    ├── Average Score（第一期，P0）
    ├── Score Distribution（未来，P1）
    ├── Pass Rate（未来，P1）
    └── Personnel Statistics（未来，P1）
```

## 2. 模块注册

第一期只注册 average-score 模块：

| 指标 ID | 模块 | 状态 | 规范文件 |
|---|---|---|---|
| averageScore | Average Score Calculator | active | [../modules/average-score/SPEC.md](../modules/average-score/SPEC.md) |
| scoreDistribution | Score Distribution | planned | 未实现 |
| passRate | Pass Rate | planned | 未实现 |
| personnelStatistics | Personnel Statistics | planned | 未实现 |

Dispatcher 根据用户需求匹配指标 ID；无法匹配或用户请求的指标未注册时，明确告知当前仅支持平均分统计，不擅自以其他指标替代。

## 3. 模块统一契约

每个统计模块必须定义：

1. **指标 ID 与名称**：稳定的英文标识和展示名称。
2. **输入契约**：消费统一数据集，不直接访问分页响应或发起请求。
3. **数据有效性规则**：明确哪些记录参与计算、哪些排除及如何登记异常。
4. **计算口径**：用公式或确定性规则描述计算过程。
5. **结果结构**：输出结构化结果，包含指标值和支撑计数。
6. **可追溯说明**：结果中能回溯有效/无效记录数量和处理方式。

## 4. 扩展原则

新增统计模块时：

1. 不修改数据采集层，不重复实现分页处理。
2. 在 `modules/<metric-name>/SPEC.md` 中定义独立计算规则。
3. 在本文件的注册表中登记指标 ID、状态和规范路径。
4. 使用统一数据结构，不引入私有取数逻辑。
5. 所有结果必须说明计算口径，具备可追溯性。
6. 新增模块不得改变 average-score 已有口径。

## 5. 结果输出要求

- 模块返回结构化结果对象，再交由 Report Generator 渲染，模块自身不拼装最终报告。
- 数值型结果明确精度（平均分保留两位小数）。
- 当数据集完整性状态不是 `complete` 时，模块结果只能作为部分数据参考，必须携带完整性状态，由报告显著提示。
