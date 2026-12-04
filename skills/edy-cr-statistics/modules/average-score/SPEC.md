# Average Score 计算规范

模块指标 ID：`averageScore`
模块名称：CR 平均分统计（Average Score Calculator）
状态：active（第一期 P0）

## 1. 输入契约

输入为已汇总、已去重、已校验的统一数据集（结构见 [../../references/data-schema.md](../../references/data-schema.md)），包含：

- `records`：去重后的 CR 记录集合，每条至少含统一后的 `id` 与 `score`。
- 采集元信息中的分页与完整性状态。

本模块不发起 HTTP 请求、不处理分页，只对输入数据集计算。

## 2. 计算公式

\[
AverageScore = \frac{\sum_{i=1}^{N} Score_i}{N}
\]

- `Score_i`：第 i 条 CR 的有效评分。
- `N`：有效评分记录数量（不是总记录数）。
- 结果四舍五入保留两位小数。

## 3. 评分有效性规则

| 数据情况 | 处理方式 |
|---|---|
| 正常数字 | 参与计算 |
| null | 排除，计入无效数量 |
| 空字符串 | 排除，计入无效数量 |
| 非数字字符串 | 排除，记录异常并计入无效数量 |
| 缺失评分字段 | 排除，记录异常并计入无效数量 |
| 评分为 0 | 作为有效评分，前提是业务允许 0 分 |
| 重复 CR | 先按唯一 ID 去重，再判断评分有效性 |

硬约束：

- **不能将缺失评分自动按 0 分处理。**
- 数字字符串（如 `"90"`）在可安全转换为数字时按有效数字处理，并在异常记录中注明做过转换；无法转换的按非数字处理。
- 存在多个评分维度时，先确认综合评分业务规则，未确认前不擅自选择字段。
- 0 分是否有效以业务规则为准，无特殊说明时按有效数字处理。

## 4. 计算步骤

1. 接收去重后的 `records`，确认数据集完整性状态。
2. 逐条校验 `score` 有效性，分流为有效集合与无效集合。
3. 统计：`totalRecords`（去重后总记录数）、`validScoreCount`、`invalidScoreCount`。
4. 对有效集合求 `scoreSum`，再计算 `averageScore = scoreSum / validScoreCount`。
5. `validScoreCount` 为 0 时不输出平均分，返回无有效评分的结论并说明原因。
6. 结果保留两位小数，组装结构化结果对象。

## 5. 结果结构

```json
{
  "metric": "averageScore",
  "averageScore": 87.50,
  "totalRecords": 256,
  "validScoreCount": 250,
  "invalidScoreCount": 6,
  "scoreSum": 21875
}
```

字段说明：

| 字段 | 含义 |
|---|---|
| metric | 固定为 `averageScore` |
| averageScore | 平均分，保留两位小数；无有效评分时为 null |
| totalRecords | 去重后的 CR 总记录数 |
| validScoreCount | 参与计算的有效评分数量 |
| invalidScoreCount | 被排除的无效评分数量 |
| scoreSum | 有效评分之和 |

## 6. 完整性联动

- 数据集完整性为 `complete` 时，结果可作为全量平均分输出。
- 完整性为 `incomplete`、`inconsistent` 或 `unknown` 时，结果必须携带完整性状态，报告中只能表述为部分数据参考，不得称为全量平均分。
- 无效评分记录（CR ID 与无效原因）应可追溯，但不得包含认证敏感信息。

## 7. 验收要点

- 缺失和非数字评分不参与计算，且计入 `invalidScoreCount`。
- 重复 CR 在计算前已去重，不重复计入。
- 平均分口径为有效评分之和除以有效评分数量，而非总记录数。
- 无有效评分时有明确结论，不输出误导性数值。
