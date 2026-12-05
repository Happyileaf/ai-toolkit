# Execution Workflow and Safety

1. 确认处理范围；默认不全量扫描。
2. 检测文档格式和版本；解析失败即停止，不猜测。
3. 解析接口、参数、Request Body、Responses 和 Schema。
4. 对引用进行解析；无法解析或外部引用必须输出诊断。
5. 将结果规范化为 IR；保留来源和未知状态。
6. 校验 IR；error 阻止生成，warning 必须报告。
7. 生成文件名和类型名；命名必须确定性。
8. 生成 TypeScript；禁止 Agent 自由手写最终文件。
9. 执行 TypeScript Compiler API 校验。
10. 增量场景分别比较 IR 语义变化和 Code 变化。
11. 输出新增/修改/删除计划，等待用户确认后写入。

## 文件安全

- 原始文档只读。
- 输出目录与输入分离。
- 只更新带生成标记的文件。
- 无标记文件绝不覆盖。
- 删除文件必须逐项列出并取得确认。
- 接口消失只生成待删除建议，不自动删除。
- 不确定时停止破坏性操作，并询问用户。

## 当前实现边界

当前 P0 CLI 提供 OpenAPI 3.x JSON/YAML detect、parse、IR validate、TypeScript generate 和 validate-ts。增量 Diff、交互式确认写入、自然语言文档解析器、外部 $ref 下载、完整循环引用代码生成和完整转换报告仍是后续能力。必须在对用户的报告中如实披露。
