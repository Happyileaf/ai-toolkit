# 用户管理接口文档

基础地址（来自文中示例请求）：`https://api.example.com/v1`

## 1. 获取用户信息

`GET /users/{id}`

路径参数：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | integer | 是 | 用户 ID |

查询参数：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| includeStats | boolean | 否 | 是否返回统计信息，默认 false |

响应：

- `200`：返回用户信息，响应头包含 `X-Request-Id`（string）
- `404`：用户不存在，返回错误结构

用户结构字段：

| 字段 | 类型 | 必填 | 可空 | 说明 |
|---|---|---|---|---|
| id | integer(int64) | 是 | 否 | 用户 ID，服务端生成 |
| name | string，长度 1~50 | 是 | 否 | 用户名称 |
| nickname | string | 否 | 是 | 昵称 |
| status | integer | 是 | 否 | 状态：1=正常，2=禁用 |
| age | integer，0~150 | 否 | 否 | 年龄 |
| roles | 角色对象数组 | 否 | 否 | 角色列表，元素含 id(integer)、name(string) |
| department | 部门对象 | 否 | 否 | 部门，部门含 children 字段，元素同为部门结构 |
| extInfo | 未声明 | 否 | 否 | 原文只给了示例 `{"level": "A"}`，未说明结构 |

错误结构：`code`(integer，必填)、`message`(string，必填)。

## 2. 创建用户

`POST /users`

请求体（application/json，必填）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| name | string，最大长度 50 | 是 | 用户名称 |
| password | string | 是 | 仅入参，不会出现在响应中 |
| email | string | 否，可为 null | 邮箱 |

响应：

- `201`：创建成功，返回用户信息（结构同上）
- `400`：参数校验失败，返回错误结构
