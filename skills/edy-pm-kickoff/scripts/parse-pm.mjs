#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** PM 编号格式：大写字母开头、大写字母与数字组成的项目码 + 连字符 + 数字序号，如 PRJC469-3795、PRJC4RW-1000028640 */
const PM_ID_PATTERN = /([A-Z][A-Z0-9]*-\d+)/;

/** 文件名中需要剔除的需求/缺陷类型标记，避免用户输入里自带时重复出现在文档名中 */
const KIND_TAG_PATTERN = /^【(需求|缺陷)】/;

/** 允许的 PM 链接域名前缀，用于防止把非 PM 系统链接写入模板 */
const PM_URL_HOST = 'pm.edianzu.cn';

/**
 * 读取与脚本同目录上层的 skill 配置
 *
 * @returns 解析后的 config.json 对象
 * @throws 当配置文件缺失或不是合法 JSON 时抛出异常
 */
const loadConfig = () => {
  const configPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'config.json');
  return JSON.parse(readFileSync(configPath, 'utf8'));
};

/**
 * 读取命令行负载：优先取第一个参数中的 JSON 字符串，否则从标准输入读取
 *
 * @param argv - 命令行参数
 * @returns 解析后的负载对象
 * @throws 当 JSON 解析失败时抛出异常
 */
const parsePayload = async (argv) => {
  if (argv[2]) {
    return JSON.parse(argv[2]);
  }
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
};

/**
 * 将用户输入的类型描述归一化为 config 中的模板键
 *
 * @param kindInput - 用户显式给出的类型，如「需求」「bug」
 * @param config - skill 配置
 * @returns 模板键 requirement 或 bug，无法识别时返回 null
 */
const resolveKind = (kindInput, config) => {
  const normalized = String(kindInput || '').trim().toLowerCase();
  const entries = Object.entries(config.templates);
  const matched = entries.find(([, template]) =>
    template.aliases.some((alias) => alias.toLowerCase() === normalized),
  );
  return matched ? matched[0] : null;
};

/**
 * 从 PM 文本中提取编号并推导文档名
 *
 * @param pmText - 用户输入的 PM 字符串，如「PRJC469-3795 【新人力】全量考勤表...」
 * @returns 编号与标题解析结果，失败时返回 error
 */
const parsePmText = (pmText) => {
  const text = String(pmText || '').trim();
  if (!text) {
    return { error: { code: 'MISSING_PM_TEXT', field: 'pmText', message: '缺少 PM 编号与标题文本' } };
  }
  const match = text.match(PM_ID_PATTERN);
  if (!match) {
    return { error: { code: 'INVALID_PM_ID', field: 'pmText', message: `未从文本中识别到 PM 编号: ${text}` } };
  }
  const pmId = match[1];
  const rawTitle = text
    .replace(pmId, '')
    .replace(KIND_TAG_PATTERN, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!rawTitle) {
    return { error: { code: 'MISSING_PM_TITLE', field: 'pmText', message: `识别到编号 ${pmId}，但缺少 PM 标题` } };
  }
  return { pmId, rawTitle, docName: rawTitle, fullTitle: `${pmId} ${rawTitle}` };
};

/**
 * 校验 PM 链接的域名与编号一致性
 *
 * @param pmUrl - 用户输入的 PM 链接
 * @param pmId - 从文本中提取的 PM 编号
 * @returns 校验通过返回 null，否则返回错误对象
 */
const validatePmUrl = (pmUrl, pmId) => {
  const url = String(pmUrl || '').trim();
  if (!url) {
    return { code: 'MISSING_PM_URL', field: 'pmUrl', message: '缺少 PM 链接' };
  }
  if (!url.includes(PM_URL_HOST)) {
    return { code: 'INVALID_PM_URL_HOST', field: 'pmUrl', message: `PM 链接域名必须为 ${PM_URL_HOST}: ${url}` };
  }
  if (!url.includes(pmId)) {
    return { code: 'PM_URL_ID_MISMATCH', field: 'pmUrl', message: `PM 链接中未包含编号 ${pmId}: ${url}` };
  }
  return null;
};

/**
 * 以非零状态输出统一结构的错误
 *
 * @param errors - 错误对象列表
 */
const outputErrors = (errors) => {
  process.stdout.write(`${JSON.stringify({ ok: false, errors }, null, 2)}\n`);
  process.exit(1);
};

/**
 * 主流程：解析负载、归一化类型、提取 PM 信息并输出 kickoff 所需的结构化数据
 *
 * @param argv - 命令行参数
 */
const main = async (argv) => {
  const config = loadConfig();

  let payload;
  try {
    payload = await parsePayload(argv);
  } catch {
    outputErrors([{ code: 'INVALID_PAYLOAD', field: null, message: '输入负载不是合法 JSON' }]);
    return;
  }

  const kind = resolveKind(payload.kind, config);
  if (!kind) {
    outputErrors([{
      code: 'INVALID_KIND',
      field: 'kind',
      message: `无法识别的类型「${payload.kind}」，请显式指定：需求 或 缺陷`,
    }]);
    return;
  }

  const parsed = parsePmText(payload.pmText);
  if (parsed.error) {
    outputErrors([parsed.error]);
    return;
  }

  const urlError = validatePmUrl(payload.pmUrl, parsed.pmId);
  if (urlError) {
    outputErrors([urlError]);
    return;
  }

  const template = config.templates[kind];
  process.stdout.write(`${JSON.stringify({
    ok: true,
    pmId: parsed.pmId,
    rawTitle: parsed.rawTitle,
    docName: parsed.docName,
    fullTitle: parsed.fullTitle,
    pmUrl: String(payload.pmUrl).trim(),
    kind,
    kindLabel: template.label,
    branchType: template.branchType,
    templates: {
      techDoc: template.techDoc,
      workHourSheet: template.workHourSheet,
    },
    target: {
      workspaceId: config.workspaceId,
      folderId: config.targetFolderId,
    },
    branch: {
      preset: config.branch.preset,
      generatorScript: config.branch.generatorScript,
      inputs: {
        id: parsed.pmId,
      },
      llmValues: {
        type: template.branchType,
      },
    },
  }, null, 2)}\n`);
};

main(process.argv);
