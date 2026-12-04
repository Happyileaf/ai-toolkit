# CURL 解析规则

## 1. 解析目标

将用户提供的 CURL 文本解析为结构化请求参数，作为后续首页请求和自动分页的唯一输入依据。

需要识别：

- 请求 URL（含协议、域名、路径）。
- HTTP Method。
- Query Parameters。
- Request Headers。
- Cookies（可能在 Header 中，也可能是独立 `--cookie`）。
- 分页参数（页码、每页数量）。
- 业务查询条件（日期范围、组织、关键字等）。

## 2. 解析要求

1. 保留原始业务查询条件，分页过程中只允许调整分页参数。
2. 区分**分页参数**与**业务参数**：分页参数随翻页变化，业务参数全程不变。
3. 常见 CURL 形式都要兼容：单行、多行反斜杠续行、`-X`、`-H`、`--header`、`-b`、`--cookie`、`--data` / `-d`、URL 内联 query。
4. GET 请求的 query 与 POST 请求的 body 分别解析；分页参数可能位于 query 或 body，以实际请求为准。
5. 解析结果在内部使用，不向用户回显完整 CURL。

## 3. 参数分类

| 分类 | 示例 | 翻页时是否变化 |
|---|---|---|
| 业务查询条件 | startDate、endDate、orgName、keyword | 否 |
| 分页参数 | page、current、size、pageSize、limit、offset | 是 |
| 认证上下文 | Cookie、Authorization、X-Access-Token | 否，且禁止外泄 |
| 其他请求头 | Content-Type、Accept、X-Requested-With | 否 |

无法判断某个参数属于业务条件还是分页参数时，默认按业务条件保持不变，并在报告中说明，不擅自修改。

## 4. 安全处理

- Cookie、Session ID、Access Token、Authorization、手机号、邮箱等视为敏感信息。
- 敏感信息只用于本次请求，不写入日志、报告和持久化配置。
- 对请求域名进行校验，仅允许访问用户明确提供的内部接口域名；如遇重定向，校验重定向目标，禁止跳转到未授权或外部地址，防止 SSRF。
- 不主动持久化任何认证信息。

## 5. 解析失败处理

- CURL 缺少 URL、无法识别请求结构时，停止并请求用户提供完整 CURL。
- CURL 中不含任何分页参数时，仍可发起首页请求，由分页识别阶段根据响应判断是否需要翻页。
- 解析阶段不发起任何网络请求，只做文本解析和分类。

输入示例见 [../examples/input-curl.md](../examples/input-curl.md)。
