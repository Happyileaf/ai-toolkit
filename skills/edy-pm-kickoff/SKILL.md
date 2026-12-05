---
name: edy-pm-kickoff
description: EDY 研发任务初始化技能。用户提供 PM 编号标题、PM 链接并显式说明是需求还是缺陷时，基于钉钉文档模板复制出技术方案文档（外层节点）和工时排期表格（内层子节点），重命名为 PM 名称并回填 PM 编号、标题与链接，同时复用 git-branch-name-generator 的 edy 规范生成分支名。仅做文档骨架初始化，不生成技术方案正文；适用于新 PM 启动研发前的初始化场景。
---

# EDY PM Kickoff

面向 EDY 研发流程的任务初始化技能。输入一个 PM（编号 + 标题 + 链接 + 需求/缺陷类型），完成两件事：

1. 在钉钉知识库中复制并初始化「技术方案文档 + 工时排期表格」，组织成外层技术文档、内层工时表的父子结构，只搭骨架、回填 PM 基础信息，**不撰写技术方案正文**。
2. 复用 [git-branch-name-generator](../git-branch-name-generator/SKILL.md) 的 `edy` 规范生成代码分支名，只生成名称，不创建分支。

所有节点 ID、模板占位、目标目录都在 [config.json](config.json) 中维护，命令中不得硬编码这些值，统一从解析脚本输出或配置读取。

## 1. 输入契约

用户必须提供三项，缺一不可：

| 字段 | 说明 | 示例 |
|---|---|---|
| `pmText` | PM 编号与标题的完整字符串 | `PRJC469-3795 【新人力】全量考勤表的权限开放给BP` |
| `pmUrl` | PM 系统链接，域名必须为 `pm.edianzu.cn` 且包含该 PM 编号 | `https://pm.edianzu.cn/edianyun/browse/PRJC469-3795/` |
| `kind` | 类型，**必须由用户显式说明**，技能不得自行猜测 | `需求` 或 `缺陷`（兼容 feature/bug/bugfix 等别名） |

编号、文档名、正文标题的派生规则由 [scripts/parse-pm.mjs](scripts/parse-pm.mjs) 统一处理：

- `pmId`：从文本中正则提取的 PM 编号，如 `PRJC469-3795`。
- `docName`：去掉编号后的原始标题，**不带编号、也不带【需求】/【缺陷】标记**，如 `【新人力】全量考勤表的权限开放给BP`。技术文档与工时表同名。
- `fullTitle`：正文回填用的完整标题，**带编号**，如 `PRJC469-3795 【新人力】全量考勤表的权限开放给BP`。
- `branchType`：需求 → `feature`，缺陷 → `bugfix`。

解析失败（缺字段、识别不到编号、链接域名或编号不一致、类型无法识别）时直接停止，向用户说明错误，不得继续创建文档。

## 2. 模板与目标结构

模板与目标位置来自 config.json：

| 用途 | 需求（requirement） | 缺陷（bug） |
|---|---|---|
| 技术方案文档（adoc） | 节点 `G1DK...`《前端技术方案模板》 | 节点 `amwe...`《缺陷技术方案模板》 |
| 工时排期表格（axls） | 共用节点 `AR4G...`《前端工时模板》，Sheet1 | 同左 |

目标知识库 `workspaceId` 与父目录 `targetFolderId` 固定写在 config.json 中。最终结构：

```text
<docName>                      ← 外层：技术方案 adoc，复制到 targetFolderId
└── <docName>                  ← 内层：工时 axls，复制为技术文档的子节点
```

## 3. 执行流程

全程使用 `-y` 跳过交互确认；涉及写入的命令先 `--dry-run` 预览，向用户展示完整计划并获确认后再实际执行。

### 步骤 1：解析与预检

1. 运行解析脚本得到结构化数据（`T` 为解析结果）：

```bash
echo '<输入 JSON>' | node skills/edy-pm-kickoff/scripts/parse-pm.mjs
```

2. 读取 git 用户名（edy 分支名的 user 段）：

```bash
git config user.name
```

3. 防重复：列出目标目录，确认不存在同名技术文档：

```bash
dws drive list --folder <T.target.folderId> --workspace <T.target.workspaceId> --limit 50 -y
```

接口单页上限为 50；若返回 `hasMore: true`，带 `--cursor` 翻页继续比对，直到确认全量节点。若已存在同名节点，停止并提示用户，避免重复复制。

### 步骤 2：创建技术方案文档（外层）

1. 复制对应类型的技术方案模板到目标目录，从返回结果取新节点 `techNodeId`：

```bash
dws drive copy --node <T.templates.techDoc.nodeId> \
  --folder <T.target.folderId> --workspace <T.target.workspaceId> -y
```

2. 重命名为 `docName`：

```bash
dws drive rename --node <techNodeId> --name <T.docName> -y
```

3. 块级回填（不整篇覆盖，保护模板中的表格与样式）。复制后的块 ID 是新生成的，**禁止写死块 ID**，先列出块再按 config 中的占位文本匹配：

```bash
dws doc block list --node <techNodeId> -y
```

在返回块中定位 `paragraph.text` 等于占位文本的两个块：

- 标题占位块（文本 = `T.templates.techDoc.placeholders.title`）→ 更新为 `T.fullTitle`
- 链接占位块（文本 = `T.templates.techDoc.placeholders.link`）→ 更新为 `T.pmUrl`

逐块更新：

```bash
dws doc block update --node <techNodeId> --block-id <匹配到的块ID> \
  --type paragraph --text <T.fullTitle> -y
```

只替换这两个占位块，其余章节（技术架构、缓存、评分表、Bug 定位等）保持模板原样，一律不动。若按占位文本匹配不到块，停止并让用户核对模板是否已变更，不得猜测块位置。

### 步骤 3：创建工时排期表格（内层子节点）

1. 复制工时模板，目标目录传技术文档节点，使其成为技术文档的子节点，取新节点 `sheetNodeId`：

```bash
dws drive copy --node <T.templates.workHourSheet.nodeId> \
  --folder <techNodeId> --workspace <T.target.workspaceId> -y
```

2. 重命名为同一 `docName`：

```bash
dws drive rename --node <sheetNodeId> --name <T.docName> -y
```

3. 回填 Sheet1 的 `A1`、`A2`。模板中 `A1:F1`、`A2:F2` 为合并单元格，先 dry-run 确认写左上角单元格即可覆盖合并区域；若不生效，则按整行同值写入：

```bash
dws sheet csv-put --node <sheetNodeId> --sheet-id <T.templates.workHourSheet.sheetId> \
  --start-cell A1 --csv '<T.fullTitle>' --allow-overwrite --dry-run -y
dws sheet csv-put --node <sheetNodeId> --sheet-id <T.templates.workHourSheet.sheetId> \
  --start-cell A2 --csv '<T.pmUrl>' --allow-overwrite --dry-run -y
```

`A1` 填 `fullTitle`（带编号），`A2` 填 `pmUrl`。负责人、任务分类、工作量等其余行列保持模板原样，不得修改。

### 步骤 4：生成 EDY 分支名

由 LLM 先把 PM 标题提炼为不超过 5 个单词的英文 kebab-case 描述（`description`），再调用生成器。注意 edy preset 的 `type` 与 `description` 都是 LLM 字段，必须放在 `llm_values`；`user`、`id` 放在 `inputs`：

```bash
echo '{
  "preset": "edy",
  "inputs": { "user": "<git config user.name>", "id": "<T.pmId>" },
  "llm_values": { "type": "<T.branchType>", "description": "<英文kebab-case描述>" }
}' | node skills/git-branch-name-generator/scripts/generate-branch-name.mjs
```

输出形如 `Happyileaf-feature-PRJC469-3795-attendance-perm-20261205`。若返回 `TOO_LONG`，缩短英文描述后重试，不得机械截断分支名。只输出名称，不执行任何建分支操作。

### 步骤 5：汇总输出

一次性返回：技术方案文档链接、工时排期表格链接、分支名，并明确这是初始化骨架、技术方案正文仍需人工编写。

## 4. 安全与边界约束

1. **只初始化不代写**：仅做复制、重命名、占位回填，禁止生成或填充技术方案正文、工时工作量等业务内容。
2. **类型必须显式**：需求/缺陷由用户明确给出，禁止根据编号或标题猜测；无法识别时向用户追问。
3. **值来源可追溯**：节点 ID、占位文本、目录、sheetId 全部来自 config.json 或解析脚本输出，不在命令中硬编码。
4. **写前确认**：所有复制、重命名、块更新、表格写入先 `--dry-run` 预览，用户确认后才执行；执行前做同名重复检查。
5. **最小改动**：技术文档只改两个占位块，工时表只改 A1/A2，其余内容保持模板原样。
6. **不碰认证信息**：不输出、不持久化 dws 的 token、cookie 等凭据。

## 5. 完成前检查

- 解析结果中的 `docName` 不带编号、不带【需求】/【缺陷】标记；正文 `fullTitle` 与工时表 A1 带编号。
- 技术文档位于 config 指定的父目录，工时表是技术文档的子节点，两者同名。
- 技术文档仅标题、链接两个占位块被替换；工时表仅 A1、A2 被回填，其余行列未改动。
- 分支名符合 edy 格式 `{user}-{type}-{id}-{description}-{date}`，长度不超过 64，且未实际创建分支。
- 最终输出包含两个文档链接和分支名。
