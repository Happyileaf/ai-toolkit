# 整体架构

## 1. 架构目标

`edy-cr-statistics` 通过分层设计，将数据获取、数据处理、统计计算和结果输出解耦。核心约束是**数据采集能力与统计指标解耦**：新增统计指标时直接复用采集和汇总能力，不重复实现接口请求与分页逻辑。

## 2. 分层结构

```text
EDY CR Statistics Skill
│
├── 1. Request Parser
│   └── CURL 请求解析
│
├── 2. Data Collector
│   ├── HTTP Request
│   ├── Pagination Detector
│   ├── Pagination Executor
│   ├── Data Aggregator
│   └── Data Validator
│
├── 3. Statistics Engine
│   ├── Statistics Dispatcher
│   └── Statistics Modules
│       └── Average Score Calculator（第一期）
│
└── 4. Report Generator
    ├── Result Formatter
    └── Statistics Report
```

## 3. 模块职责

| 模块 | 职责 | 关键约束 |
|---|---|---|
| Request Parser | 解析 CURL，提取 URL、Method、Query、Headers、Cookies、分页参数、业务条件 | 不记录认证敏感信息 |
| HTTP Request | 按解析结果执行接口请求 | 只读请求，失败按重试策略处理 |
| Pagination Detector | 识别数据结构和分页规则 | 字段以真实响应为准，不臆造 |
| Pagination Executor | 自动获取所有分页 | 仅调整分页参数，业务条件与认证保持不变 |
| Data Aggregator | 汇总所有页面数据并按唯一 ID 去重 | 保留原始与去重两份计数 |
| Data Validator | 校验数据完整性和有效性 | 不完整时禁止输出全量结论 |
| Statistics Dispatcher | 根据用户需求选择统计指标 | 第一期只注册 average-score |
| Average Score Calculator | 计算 CR 平均分 | 不负责 HTTP 和分页 |
| Report Generator | 生成结构化统计报告 | 包含条件、结果、完整性和口径 |

## 4. 数据流

```text
CURL
 → 解析后的请求参数（含业务条件与认证上下文）
 → 首页响应（含列表与分页元数据）
 → 全部分页响应
 → 汇总后的原始记录集合
 → 去重与校验后的统一数据集
 → 统计模块计算结果
 → 结构化统计报告
```

统计引擎的输入永远是**已汇总、已校验的统一数据集**，不直接接触 HTTP 响应原文。统一数据模型见 [data-schema.md](data-schema.md)。

## 5. 扩展边界

后续新增 Score Distribution、Pass Rate、Personnel Statistics 等模块时：

1. 不修改数据采集层，不重复实现分页处理。
2. 新模块在 Statistics Engine 内独立注册，定义自己的计算规则。
3. 所有模块消费同一统一数据结构，并在结果中说明计算口径。
4. 注册与扩展规范见 [statistics-spec.md](statistics-spec.md)。
