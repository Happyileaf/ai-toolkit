# 输入 CURL 示例

以下为脱敏后的 CURL 示例，仅用于说明解析方式。实际使用时认证信息由用户当次提供，技能不持久化、不回显完整 CURL。

```bash
curl 'https://cr.example-internal.edy.local/api/code-reviews?startDate=2026-11-01&endDate=2026-11-30&orgName=%E6%97%B6%E5%88%98%E9%9F%A9&page=1&size=100' \
  -X GET \
  -H 'Accept: application/json, text/plain, */*' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <REDACTED_ACCESS_TOKEN>' \
  -H 'Cookie: SESSION=<REDACTED_SESSION_ID>'
```

## 解析结果分类

| 分类 | 参数 | 翻页时 |
|---|---|---|
| 业务条件 | startDate=2026-11-01 | 不变 |
| 业务条件 | endDate=2026-11-30 | 不变 |
| 业务条件 | orgName=时刘韩 | 不变 |
| 分页参数 | page=1 | 随翻页递增 |
| 分页参数 | size=100 | 保持不变 |
| 认证上下文 | Authorization、Cookie | 不变，禁止外泄 |

自动翻页时仅修改 `page`，依次请求 `page=2`、`page=3`…… 其余 query、Header 和认证信息保持与原始请求一致。

POST 型接口的分页参数可能位于 `--data` 请求体，解析与翻页规则相同：只改分页字段，业务字段不动。
