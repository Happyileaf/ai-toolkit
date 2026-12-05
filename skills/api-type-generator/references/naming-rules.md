# Naming Rules

- API identity：优先使用 operationId；缺失时使用大写 HTTP Method + 原始 Path。
- API type/function name：基于稳定身份生成 PascalCase / camelCase。
- File name：仅由 HTTP Method + Path 推导，采用 camelCase。
- 文件名冲突：使用原始 Method + Path 的稳定短哈希消解，不能依赖文档排列顺序。
- 类型后缀：PathParams、QueryParams、HeaderParams、Body、Params、Response。
- 所有命名在单次输入集合内全局检查冲突。不要覆盖已有文件。
- 一个接口一个文件；文件内定义所有辅助类型，不导入其他接口文件。
