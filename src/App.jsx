import { useEffect, useMemo, useRef, useState } from "react";
import ReactECharts from "echarts-for-react";
import brandMark from "./assets/brand-mark.svg";

const navItems = [
  { key: "task-center", label: "巡检任务中心" },
  { key: "engine", label: "执行引擎" },
  { key: "alerts", label: "异常通知与记录" },
  { key: "dashboard", label: "运营分析看板（可选）" }
];

const templates = {
  login: {
    id: "login",
    title: "登录与连接状态验证",
    description: "适用于开盘前巡检，验证客户端登录、连接建立与基础状态可用性。",
    prompt: "每个交易日开盘前检查测试环境客户端是否可以正常登录，并验证连接状态正常，失败后通知企微值班群。",
    form: {
      name: "登录与连接状态验证",
      frequency: "每个交易日 08:45",
      target: "巡检账户 + 客户端实例01",
      action: "登录客户端并检查连接状态",
      rule: "登录成功，连接状态为正常",
      failure: "登录失败 / 连接异常 / 超时",
      notify: "企业微信值班群",
      priority: "P0"
    }
  },
  deal: {
    id: "deal",
    title: "普通账户成交验证（T7459）",
    description: "检查成交列表字段、排序筛选及导出结果，覆盖账户成交核心链路。",
    prompt: "每30分钟检查普通账户成交列表字段、排序筛选和导出结果是否正确，覆盖用例T7459。",
    form: {
      name: "交易账户成交校验",
      frequency: "每30分钟",
      target: "普通账户（券商版）",
      action: "进入成交页面并验证列表、排序、导出",
      rule: "成交字段完整，排序筛选正常，导出文件正确",
      failure: "字段缺失 / 排序筛选异常 / 导出错误",
      notify: "企业微信测试群",
      priority: "P0"
    }
  },
  order: {
    id: "order",
    title: "普通账户委托验证（T7460）",
    description: "检查委托表格字段、筛选、导出文件命名规则与数据完整性。",
    prompt: "每日10点校验普通账户委托页面字段、筛选和导出文件名规则，覆盖用例T7460。",
    form: {
      name: "普通账户委托导出检查",
      frequency: "每日 10:00",
      target: "普通账户委托页面",
      action: "验证委托字段、筛选按钮和导出",
      rule: "字段正确，筛选正常，文件名符合规则",
      failure: "文件名不匹配 / 字段异常 / 导出失败",
      notify: "企业微信 + 邮件",
      priority: "P0"
    }
  },
  algo: {
    id: "algo",
    title: "算法下单状态巡检",
    description: "面向高频状态验证，关注下单动作、状态轮询、超时与失败重试。",
    prompt: "每10分钟用测试账户发起一笔算法单，并检查3分钟内状态是否进入Running，失败后通知企微值班群。",
    form: {
      name: "算法单状态巡检",
      frequency: "每10分钟",
      target: "测试账户A + 客户端实例01",
      action: "发起算法单",
      rule: "3分钟内状态进入 Running",
      failure: "超时 / 返回错误 / 状态未变化",
      notify: "企业微信值班群",
      priority: "P0"
    }
  }
};

const initialForm = { ...templates.algo.form };

const primaryModuleOptions = ["基础交易", "智能交易", "交易助手", "绩效分析"];
const chartTextStyle = { color: "rgba(0, 0, 0, 0.6)", fontFamily: "PingFang SC, Roboto, Microsoft YaHei, sans-serif" };
const chartAxisLine = { lineStyle: { color: "#DCDDE1" } };
const chartSplitLine = { lineStyle: { color: "#E7E8EB" } };
const chartPalette = ["#247CFF", "#F53F3F", "#00B42A", "#FF7D00", "#4B99FF", "#AFF0B5"];

const secondaryModuleMap = {
  基础交易: ["普通委托", "两融交易", "期货交易", "新股申购"],
  智能交易: ["拆单交易", "拆单结算", "期货拆单交易", "期货拆单结算", "底仓增强交易", "底仓增强结算", "移仓交易", "证券增强文件单", "跨日底仓增强交易", "增强交易"],
  交易助手: [],
  绩效分析: []
};

const allSecondaryModules = [...secondaryModuleMap["基础交易"], ...secondaryModuleMap["智能交易"]];

const initialTasks = [
  {
    id: "task-1",
    name: "算法单状态巡检",
    summary: "3分钟内进入 Running，异常自动企微通知",
    scene: "算法状态 / 子单状态",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-12",
    primaryModule: "智能交易",
    secondaryModule: "拆单交易",
    schedule: "每10分钟",
    target: "测试账户A + 客户端实例01",
    runStatus: "运行中",
    execution: "10:32 执行，耗时 168s",
    detail: "登录成功 -> 下单成功 -> 168秒状态进入 Running",
    priority: "P0"
  },
  {
    id: "task-2",
    name: "交易账户成交校验",
    summary: "覆盖 T7459，验证字段、排序筛选与导出结果",
    scene: "账户查询验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-11",
    primaryModule: "基础交易",
    secondaryModule: "普通委托",
    schedule: "每30分钟",
    target: "普通账户 / 券商版",
    runStatus: "运行成功",
    execution: "10:10 执行，缺失 1 条字段",
    detail: "成交金额字段为空（1条记录），其余字段与导出结果正常。",
    priority: "P0"
  },
  {
    id: "task-3",
    name: "普通账户委托导出检查",
    summary: "覆盖 T7460，校验导出文件命名与委托页字段正确性",
    scene: "回归测试任务",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-10",
    primaryModule: "基础交易",
    secondaryModule: "两融交易",
    schedule: "每日 10:00",
    target: "普通账户 / 委托页面",
    runStatus: "运行失败",
    execution: "09:58 执行，文件名规则不匹配",
    detail: "导出文件名不符合 普通账户委托_YYYY_MM_DD_HH_MM。",
    priority: "P0"
  },
  {
    id: "task-4",
    name: "交易助手回放检查",
    summary: "检查交易助手信息面板加载",
    scene: "功能可用性验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-09",
    primaryModule: "交易助手",
    secondaryModule: "-",
    schedule: "每日 15:00",
    target: "交易助手模块",
    runStatus: "尚未启动",
    execution: "待执行",
    detail: "任务已创建，等待首次调度。",
    priority: "P1"
  },
  {
    id: "task-5",
    name: "绩效分析报表校验",
    summary: "校验绩效分析关键字段完整性",
    scene: "报表验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-08",
    primaryModule: "绩效分析",
    secondaryModule: "-",
    schedule: "每个交易日 17:30",
    target: "绩效分析模块",
    runStatus: "运行成功",
    execution: "17:32 执行成功",
    detail: "字段校验与汇总指标检查通过。",
    priority: "P2"
  },
  {
    id: "task-6",
    name: "普通委托回报链路巡检",
    summary: "校验普通委托下单与回报状态",
    scene: "交易链路验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-12",
    primaryModule: "基础交易",
    secondaryModule: "普通委托",
    schedule: "每15分钟",
    target: "普通委托交易页",
    runStatus: "运行中",
    execution: "10:46 执行中",
    detail: "已完成下单，正在等待成交回报。",
    priority: "P1"
  },
  {
    id: "task-7",
    name: "两融交易额度校验",
    summary: "检查两融交易额度与风控提示",
    scene: "额度校验",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-11",
    primaryModule: "基础交易",
    secondaryModule: "两融交易",
    schedule: "每小时",
    target: "两融交易模块",
    runStatus: "运行失败",
    execution: "10:15 执行失败",
    detail: "额度接口返回超时，重试后仍失败。",
    priority: "P0"
  },
  {
    id: "task-8",
    name: "期货交易持仓检查",
    summary: "校验期货持仓字段完整性",
    scene: "字段校验",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-10",
    primaryModule: "基础交易",
    secondaryModule: "期货交易",
    schedule: "每日 13:30",
    target: "期货交易持仓页",
    runStatus: "运行成功",
    execution: "13:31 执行成功",
    detail: "持仓字段与预期一致。",
    priority: "P1"
  },
  {
    id: "task-9",
    name: "新股申购额度预检查",
    summary: "检查新股申购可用额度和申购入口",
    scene: "入口可用性",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-09",
    primaryModule: "基础交易",
    secondaryModule: "新股申购",
    schedule: "每日 09:20",
    target: "新股申购页面",
    runStatus: "尚未启动",
    execution: "待执行",
    detail: "任务待交易时段启动。",
    priority: "P2"
  },
  {
    id: "task-10",
    name: "拆单结算结果核对",
    summary: "核对拆单结算回传字段",
    scene: "结算校验",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-12",
    primaryModule: "智能交易",
    secondaryModule: "拆单结算",
    schedule: "每30分钟",
    target: "拆单结算页",
    runStatus: "运行成功",
    execution: "10:30 执行成功",
    detail: "回传字段完整，状态正确。",
    priority: "P0"
  },
  {
    id: "task-11",
    name: "期货拆单交易稳定性巡检",
    summary: "检查期货拆单交易链路稳定性",
    scene: "稳定性巡检",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-11",
    primaryModule: "智能交易",
    secondaryModule: "期货拆单交易",
    schedule: "每20分钟",
    target: "期货拆单交易页面",
    runStatus: "运行中",
    execution: "10:42 执行中",
    detail: "链路正常，正在进行下一轮验证。",
    priority: "P0"
  },
  {
    id: "task-12",
    name: "底仓增强结算检查",
    summary: "校验底仓增强结算结果与导出",
    scene: "结算检查",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-10",
    primaryModule: "智能交易",
    secondaryModule: "底仓增强结算",
    schedule: "每日 15:40",
    target: "底仓增强结算页",
    runStatus: "运行失败",
    execution: "15:42 执行失败",
    detail: "导出文件字段缺失。",
    priority: "P1"
  },
  {
    id: "task-13",
    name: "移仓交易回放检查",
    summary: "验证移仓交易回放链路",
    scene: "回放验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-08",
    primaryModule: "智能交易",
    secondaryModule: "移仓交易",
    schedule: "每日 16:10",
    target: "移仓交易模块",
    runStatus: "尚未启动",
    execution: "待执行",
    detail: "等待回放窗口开始。",
    priority: "P2"
  },
  {
    id: "task-14",
    name: "交易助手消息联动检查",
    summary: "验证交易助手消息提醒与跳转",
    scene: "联动验证",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-12",
    primaryModule: "交易助手",
    secondaryModule: "-",
    schedule: "每小时",
    target: "交易助手消息中心",
    runStatus: "运行成功",
    execution: "10:00 执行成功",
    detail: "消息跳转路径正确。",
    priority: "P1"
  },
  {
    id: "task-15",
    name: "绩效分析日终汇总校验",
    summary: "校验绩效分析日终汇总一致性",
    scene: "汇总校验",
    owner: "员工A",
    creator: "员工A",
    createdDate: "2026-05-11",
    primaryModule: "绩效分析",
    secondaryModule: "-",
    schedule: "每日 18:00",
    target: "绩效分析报表页",
    runStatus: "运行中",
    execution: "17:58 执行中",
    detail: "正在校验关键指标汇总。",
    priority: "P2"
  }
];

const formFields = [
  { key: "name", label: "任务名称" },
  { key: "frequency", label: "执行频率" },
  { key: "target", label: "执行对象" },
  { key: "action", label: "执行动作" },
  { key: "rule", label: "校验规则" },
  { key: "failure", label: "失败条件" },
  { key: "notify", label: "通知方式" }
];

const statusTone = {
  运行中: "ok",
  尚未启动: "warn",
  运行成功: "ok",
  运行失败: "danger"
};

const dashboardStatusOptions = ["运行成功", "运行中", "运行失败", "尚未启动"];
const dashboardPriorityOptions = ["P0", "P1", "P2"];
const dashboardDateRangeOptions = ["全部", "近7天", "近30天"];
const priorityRank = { P0: 0, P1: 1, P2: 2 };
const llmConfig = {
  baseUrl: (import.meta.env.VITE_LLM_BASE_URL || "").trim().replace(/\/$/, ""),
  apiKey: (import.meta.env.VITE_LLM_API_KEY || "").trim(),
  model: (import.meta.env.VITE_LLM_MODEL || "").trim(),
  enabled: Boolean(import.meta.env.VITE_LLM_BASE_URL && import.meta.env.VITE_LLM_API_KEY && import.meta.env.VITE_LLM_MODEL)
};
const engineStatusLabelMap = {
  IDLE: "尚未启动",
  QUEUED: "队列中",
  RUNNING: "运行中",
  SUCCESS: "运行成功",
  FAILED: "运行失败",
  CANCELLED: "已停止",
  TIMEOUT: "超时"
};
const stepStatusLabelMap = {
  PENDING: "待执行",
  RUNNING: "执行中",
  SUCCESS: "成功",
  FAILED: "失败",
  SKIPPED: "跳过",
  TIMEOUT: "超时"
};
const mockAlertSeeds = [
  {
    id: "mock-1",
    time: "10:32:21",
    taskName: "普通账户委托导出检查",
    summary: "导出文件名规则不匹配",
    channel: "企微已发送",
    alertStatus: "待处理"
  },
  {
    id: "mock-2",
    time: "10:21:04",
    taskName: "算法单状态巡检",
    summary: "3分钟内未进入 Running",
    channel: "企微 + 邮件",
    alertStatus: "处理中"
  },
  {
    id: "mock-3",
    time: "09:58:43",
    taskName: "交易账户成交校验",
    summary: "字段完整性缺失：成交金额",
    channel: "钉钉已发送",
    alertStatus: "待处理"
  }
];

function buildEngineSteps(task) {
  if (!task) return [];
  if (task.name.includes("登录")) {
    return [
      { name: "登录客户端", timeoutSec: 20, maxRetries: 1 },
      { name: "验证连接状态", timeoutSec: 15, maxRetries: 1 },
      { name: "规则校验与通知", timeoutSec: 10, maxRetries: 0 }
    ];
  }
  if (task.name.includes("算法")) {
    return [
      { name: "登录客户端（测试环境）", timeoutSec: 20, maxRetries: 1 },
      { name: "进入算法交易界面", timeoutSec: 15, maxRetries: 1 },
      { name: "发起算法单", timeoutSec: 25, maxRetries: 2 },
      { name: "轮询状态至 Running", timeoutSec: 180, maxRetries: 0 }
    ];
  }
  if (task.name.includes("委托") || task.name.includes("成交")) {
    return [
      { name: "进入交易页面", timeoutSec: 20, maxRetries: 1 },
      { name: "执行字段与筛选校验", timeoutSec: 40, maxRetries: 1 },
      { name: "导出文件并验证规则", timeoutSec: 45, maxRetries: 1 }
    ];
  }
  return [
    { name: "打开业务模块", timeoutSec: 20, maxRetries: 1 },
    { name: "执行巡检动作", timeoutSec: 45, maxRetries: 1 },
    { name: "规则判定与汇总", timeoutSec: 20, maxRetries: 0 }
  ];
}

function getToneByEngineStatus(status) {
  if (status === "SUCCESS") return "ok";
  if (status === "FAILED" || status === "TIMEOUT") return "danger";
  if (status === "RUNNING" || status === "QUEUED") return "warn";
  return "";
}

function getToneByStepStatus(status) {
  if (status === "SUCCESS") return "ok";
  if (status === "FAILED" || status === "TIMEOUT") return "danger";
  if (status === "RUNNING") return "warn";
  return "";
}

function toDateValue(dateText) {
  if (!dateText) return null;
  const d = new Date(`${dateText}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parsePrompt(text) {
  const normalized = text.trim();
  if (!normalized) {
    return {
      form: { ...initialForm },
      analysis: {
        intent: "巡检任务创建",
        confidence: "0.91",
        entities: ["默认模板", "频率: 每10分钟", "通知: 企业微信值班群"]
      }
    };
  }

  const next = { ...initialForm };
  next.frequency = normalized.includes("每30分钟")
    ? "每30分钟"
    : normalized.includes("每日10点") || normalized.includes("每日 10:00")
      ? "每日 10:00"
      : normalized.includes("开盘前")
        ? "每个交易日 08:45"
        : "每10分钟";
  next.name = normalized.includes("委托")
    ? "普通账户委托导出检查"
    : normalized.includes("成交")
      ? "交易账户成交校验"
      : normalized.includes("登录")
        ? "登录与连接状态验证"
        : "算法单状态巡检";
  next.target = normalized.includes("普通账户")
    ? normalized.includes("委托")
      ? "普通账户 / 委托页面"
      : "普通账户（券商版）"
    : normalized.includes("登录")
      ? "巡检账户 + 客户端实例01"
      : "测试账户A + 客户端实例01";
  next.action = normalized.includes("委托")
    ? "验证委托字段、筛选按钮和导出"
    : normalized.includes("成交")
      ? "进入成交页面并验证列表、排序、导出"
      : normalized.includes("登录")
        ? "登录客户端并检查连接状态"
        : "发起算法单";
  next.rule = normalized.includes("Running")
    ? "3分钟内状态进入 Running"
    : normalized.includes("导出")
      ? "字段与导出结果符合预期"
      : "登录成功，连接状态正常";
  next.failure = normalized.includes("导出")
    ? "文件名不匹配 / 字段异常 / 导出失败"
    : normalized.includes("登录")
      ? "登录失败 / 连接异常 / 超时"
      : "超时 / 返回错误 / 状态未变化";
  next.notify = normalized.includes("邮件")
    ? "企业微信 + 邮件"
    : normalized.includes("钉钉")
      ? "钉钉"
      : "企业微信值班群";
  next.priority = normalized.includes("P1") ? "P1" : "P0";

  const entities = [];
  entities.push(`频率: ${next.frequency}`);
  entities.push(`动作: ${next.action}`);
  entities.push(`对象: ${next.target}`);
  entities.push(`规则: ${next.rule}`);
  entities.push(`通知: ${next.notify}`);

  return {
    form: next,
    analysis: {
      intent: "巡检任务创建",
      confidence: normalized.length > 20 ? "0.96" : "0.89",
      entities
    }
  };
}

function extractJsonObject(text) {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("LLM 未返回可解析的 JSON 对象");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

function normalizeLlmTaskResult(raw, promptText) {
  const fallback = parsePrompt(promptText);
  const form = {
    ...fallback.form,
    ...(raw?.form && typeof raw.form === "object" ? raw.form : raw)
  };

  const analysis = {
    intent: typeof raw?.analysis?.intent === "string" && raw.analysis.intent.trim() ? raw.analysis.intent.trim() : "巡检任务创建",
    confidence: String(raw?.analysis?.confidence || "0.95"),
    entities: Array.isArray(raw?.analysis?.entities) && raw.analysis.entities.length
      ? raw.analysis.entities.map((item) => String(item))
      : [
          `频率: ${form.frequency}`,
          `动作: ${form.action}`,
          `对象: ${form.target}`,
          `规则: ${form.rule}`,
          `通知: ${form.notify}`
        ]
  };

  form.priority = form.priority === "P1" ? "P1" : "P0";
  return { form, analysis };
}

async function requestLlmTaskParse(promptText) {
  const response = await fetch(`${llmConfig.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${llmConfig.apiKey}`
    },
    body: JSON.stringify({
      model: llmConfig.model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: [
            "你是自动化测试任务解析助手。",
            "把用户输入的自然语言巡检需求解析成 JSON。",
            "只返回一个 JSON 对象，不要输出解释、不要输出 markdown。",
            "JSON 结构必须为：",
            "{",
            '  "form": {',
            '    "name": "任务名称",',
            '    "frequency": "执行频率",',
            '    "target": "执行对象",',
            '    "action": "执行动作",',
            '    "rule": "校验规则",',
            '    "failure": "失败条件",',
            '    "notify": "通知方式",',
            '    "priority": "P0 或 P1"',
            "  },",
            '  "analysis": {',
            '    "intent": "巡检任务创建",',
            '    "confidence": "0到1之间的小数",',
            '    "entities": ["频率: ...", "动作: ...", "对象: ..."]',
            "  }",
            "}",
            "如果用户信息不完整，请结合常见巡检任务场景补全合理默认值。"
          ].join("\n")
        },
        {
          role: "user",
          content: promptText
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LLM 请求失败: ${response.status} ${errorText}`.slice(0, 400));
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("LLM 返回内容为空");
  }
  return normalizeLlmTaskResult(extractJsonObject(content), promptText);
}

function App() {
  const [activeTab, setActiveTab] = useState("task-center");
  const [prompt, setPrompt] = useState(templates.algo.prompt);
  const [form, setForm] = useState(initialForm);
  const [tasks, setTasks] = useState(initialTasks);
  const [runStatusFilter, setRunStatusFilter] = useState("全部");
  const [priorityFilter, setPriorityFilter] = useState("全部");
  const [primaryFilter, setPrimaryFilter] = useState("全部");
  const [secondaryFilter, setSecondaryFilter] = useState("全部");
  const [creatorFilter, setCreatorFilter] = useState("全部");
  const [createdDateFilter, setCreatedDateFilter] = useState("");
  const [dashboardRunStatusFilter, setDashboardRunStatusFilter] = useState("全部");
  const [dashboardPriorityFilter, setDashboardPriorityFilter] = useState("全部");
  const [dashboardPrimaryFilter, setDashboardPrimaryFilter] = useState("全部");
  const [dashboardSecondaryFilter, setDashboardSecondaryFilter] = useState("全部");
  const [dashboardCreatorFilter, setDashboardCreatorFilter] = useState("全部");
  const [dashboardDateRange, setDashboardDateRange] = useState("近7天");
  const [alertPolicy, setAlertPolicy] = useState({
    channel: "企业微信",
    level: "P0",
    merge: "开启",
    silentWindow: "非交易时段 22:00 - 08:00"
  });
  const [isAlertPolicyOpen, setIsAlertPolicyOpen] = useState(false);
  const [alertRunStatusFilter, setAlertRunStatusFilter] = useState("全部");
  const [alertPriorityFilter, setAlertPriorityFilter] = useState("全部");
  const [alertPrimaryFilter, setAlertPrimaryFilter] = useState("全部");
  const [alertSecondaryFilter, setAlertSecondaryFilter] = useState("全部");
  const [alertCreatorFilter, setAlertCreatorFilter] = useState("全部");
  const [alertCreatedDateFilter, setAlertCreatedDateFilter] = useState("");
  const [alertStatusFilter, setAlertStatusFilter] = useState("全部");
  const [alertChannelFilter, setAlertChannelFilter] = useState("全部");
  const [alertSourceFilter, setAlertSourceFilter] = useState("全部");
  const [alertStatusById, setAlertStatusById] = useState({});
  const [banner, setBanner] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState(initialTasks[0]?.id || null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [engineRunsByTask, setEngineRunsByTask] = useState({});
  const [engineActionFlash, setEngineActionFlash] = useState({ taskId: "", action: "" });
  const [engineActionLoading, setEngineActionLoading] = useState({ taskId: "", action: "" });
  const [engineSelectMode, setEngineSelectMode] = useState("single");
  const [engineSelectedIds, setEngineSelectedIds] = useState(initialTasks[0]?.id ? [initialTasks[0].id] : []);
  const [engineExpandedTaskId, setEngineExpandedTaskId] = useState(initialTasks[0]?.id || null);
  const [llmResult, setLlmResult] = useState(parsePrompt(templates.algo.prompt).analysis);
  const [llmRuntimeStatus, setLlmRuntimeStatus] = useState(llmConfig.enabled ? "已配置 LLM 测试接口" : "未配置 LLM，当前使用本地解析回退");
  const [isParsing, setIsParsing] = useState(false);
  const stopFlagsRef = useRef({});

  const secondaryOptions = useMemo(() => {
    if (primaryFilter === "全部") return allSecondaryModules;
    return secondaryModuleMap[primaryFilter] || [];
  }, [primaryFilter]);

  useEffect(() => {
    if (secondaryFilter !== "全部" && !secondaryOptions.includes(secondaryFilter)) {
      setSecondaryFilter("全部");
    }
  }, [secondaryFilter, secondaryOptions]);

  const dashboardSecondaryOptions = useMemo(() => {
    if (dashboardPrimaryFilter === "全部") return allSecondaryModules;
    return secondaryModuleMap[dashboardPrimaryFilter] || [];
  }, [dashboardPrimaryFilter]);

  useEffect(() => {
    if (dashboardSecondaryFilter !== "全部" && !dashboardSecondaryOptions.includes(dashboardSecondaryFilter)) {
      setDashboardSecondaryFilter("全部");
    }
  }, [dashboardSecondaryFilter, dashboardSecondaryOptions]);

  const alertSecondaryOptions = useMemo(() => {
    if (alertPrimaryFilter === "全部") return allSecondaryModules;
    return secondaryModuleMap[alertPrimaryFilter] || [];
  }, [alertPrimaryFilter]);

  useEffect(() => {
    if (alertSecondaryFilter !== "全部" && !alertSecondaryOptions.includes(alertSecondaryFilter)) {
      setAlertSecondaryFilter("全部");
    }
  }, [alertSecondaryFilter, alertSecondaryOptions]);

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (runStatusFilter !== "全部" && task.runStatus !== runStatusFilter) return false;
      if (priorityFilter !== "全部" && task.priority !== priorityFilter) return false;
      if (primaryFilter !== "全部" && task.primaryModule !== primaryFilter) return false;
      if (secondaryFilter !== "全部" && task.secondaryModule !== secondaryFilter) return false;
      if (creatorFilter !== "全部" && task.creator !== creatorFilter) return false;
      if (createdDateFilter && task.createdDate !== createdDateFilter) return false;
      return true;
    });
  }, [tasks, runStatusFilter, priorityFilter, primaryFilter, secondaryFilter, creatorFilter, createdDateFilter]);

  const stats = useMemo(() => {
    const total = visibleTasks.length;
    const alerts = visibleTasks.filter((task) => task.runStatus === "运行失败").length;
    const running = visibleTasks.filter((task) => task.runStatus === "运行中").length;
    const success = visibleTasks.filter((task) => task.runStatus === "运行成功").length;
    const successRate = total ? `${((success / total) * 100).toFixed(1)}%` : "0.0%";
    return {
      total,
      successRate,
      alerts,
      running
    };
  }, [visibleTasks]);

  const creatorOptions = useMemo(() => ["全部", ...new Set(tasks.map((task) => task.creator))], [tasks]);

  const dashboardVisibleTasks = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    let minDate = null;
    if (dashboardDateRange === "近7天") {
      const d = new Date(`${todayKey}T00:00:00`);
      d.setDate(d.getDate() - 6);
      minDate = d;
    }
    if (dashboardDateRange === "近30天") {
      const d = new Date(`${todayKey}T00:00:00`);
      d.setDate(d.getDate() - 29);
      minDate = d;
    }

    return tasks.filter((task) => {
      if (dashboardRunStatusFilter !== "全部" && task.runStatus !== dashboardRunStatusFilter) return false;
      if (dashboardPriorityFilter !== "全部" && task.priority !== dashboardPriorityFilter) return false;
      if (dashboardPrimaryFilter !== "全部" && task.primaryModule !== dashboardPrimaryFilter) return false;
      if (dashboardSecondaryFilter !== "全部" && task.secondaryModule !== dashboardSecondaryFilter) return false;
      if (dashboardCreatorFilter !== "全部" && task.creator !== dashboardCreatorFilter) return false;
      if (!minDate) return true;
      const taskDate = toDateValue(task.createdDate);
      if (!taskDate) return false;
      return taskDate >= minDate;
    });
  }, [
    tasks,
    dashboardRunStatusFilter,
    dashboardPriorityFilter,
    dashboardPrimaryFilter,
    dashboardSecondaryFilter,
    dashboardCreatorFilter,
    dashboardDateRange
  ]);

  const dashboardStats = useMemo(() => {
    const total = dashboardVisibleTasks.length;
    const running = dashboardVisibleTasks.filter((task) => task.runStatus === "运行中").length;
    const failed = dashboardVisibleTasks.filter((task) => task.runStatus === "运行失败").length;
    const success = dashboardVisibleTasks.filter((task) => task.runStatus === "运行成功").length;
    const p0 = dashboardVisibleTasks.filter((task) => task.priority === "P0").length;
    const today = new Date().toISOString().slice(0, 10);
    const todayCreated = dashboardVisibleTasks.filter((task) => task.createdDate === today).length;
    const successRate = total ? `${((success / total) * 100).toFixed(1)}%` : "0.0%";
    return { total, running, failed, successRate, p0, todayCreated };
  }, [dashboardVisibleTasks]);

  const alertRecords = useMemo(() => {
    const derived = tasks
      .filter((task) => task.runStatus === "运行失败")
      .map((task, index) => ({
        id: `task-alert-${task.id}`,
        time: task.execution.split(" 执行")[0] || "--:--:--",
        taskId: task.id,
        taskName: task.name,
        priority: task.priority,
        primaryModule: task.primaryModule,
        secondaryModule: task.secondaryModule,
        creator: task.creator,
        createdDate: task.createdDate,
        runStatus: task.runStatus,
        summary: task.detail || "执行失败",
        channel: task.priority === "P0" ? "企微 + 邮件" : "企微已发送",
        source: "task_derived",
        alertStatus: alertStatusById[`task-alert-${task.id}`] || "待处理",
        order: index
      }));

    const mock = mockAlertSeeds.map((seed, index) => {
      const matched = tasks.find((task) => task.name === seed.taskName);
      const id = `mock-alert-${seed.id}`;
      return {
        id,
        time: seed.time,
        taskId: matched?.id || "",
        taskName: seed.taskName,
        priority: matched?.priority || "P0",
        primaryModule: matched?.primaryModule || "基础交易",
        secondaryModule: matched?.secondaryModule || "普通委托",
        creator: matched?.creator || "员工A",
        createdDate: matched?.createdDate || "2026-05-10",
        runStatus: matched?.runStatus || "运行失败",
        summary: seed.summary,
        channel: seed.channel,
        source: "mock_seed",
        alertStatus: alertStatusById[id] || seed.alertStatus,
        order: index
      };
    });

    const dedup = new Map();
    [...mock, ...derived].forEach((record) => {
      const key = `${record.taskName}|${record.summary}|${record.time}`;
      if (!dedup.has(key)) dedup.set(key, record);
    });
    return [...dedup.values()];
  }, [tasks, alertStatusById]);

  const filteredAlertRecords = useMemo(() => {
    return alertRecords.filter((record) => {
      if (alertRunStatusFilter !== "全部" && record.runStatus !== alertRunStatusFilter) return false;
      if (alertPriorityFilter !== "全部" && record.priority !== alertPriorityFilter) return false;
      if (alertPrimaryFilter !== "全部" && record.primaryModule !== alertPrimaryFilter) return false;
      if (alertSecondaryFilter !== "全部" && record.secondaryModule !== alertSecondaryFilter) return false;
      if (alertCreatorFilter !== "全部" && record.creator !== alertCreatorFilter) return false;
      if (alertCreatedDateFilter && record.createdDate !== alertCreatedDateFilter) return false;
      if (alertStatusFilter !== "全部" && record.alertStatus !== alertStatusFilter) return false;
      if (alertChannelFilter !== "全部" && record.channel !== alertChannelFilter) return false;
      if (alertSourceFilter !== "全部" && record.source !== alertSourceFilter) return false;
      return true;
    });
  }, [
    alertRecords,
    alertRunStatusFilter,
    alertPriorityFilter,
    alertPrimaryFilter,
    alertSecondaryFilter,
    alertCreatorFilter,
    alertCreatedDateFilter,
    alertStatusFilter,
    alertChannelFilter,
    alertSourceFilter
  ]);

  const alertStats = useMemo(() => {
    const total = filteredAlertRecords.length;
    const pending = filteredAlertRecords.filter((item) => item.alertStatus === "待处理").length;
    const processing = filteredAlertRecords.filter((item) => item.alertStatus === "处理中").length;
    const recovered = filteredAlertRecords.filter((item) => item.alertStatus === "已恢复").length;
    return { total, pending, processing, recovered };
  }, [filteredAlertRecords]);

  const statusPieOption = useMemo(() => ({
    tooltip: { trigger: "item" },
    color: chartPalette,
    textStyle: chartTextStyle,
    legend: { bottom: 0, textStyle: chartTextStyle },
    series: [
      {
        type: "pie",
        radius: ["45%", "72%"],
        itemStyle: { borderRadius: 8, borderColor: "#FFFFFF", borderWidth: 2 },
        label: { formatter: "{b}: {d}%" },
        data: dashboardStatusOptions.map((status) => ({
          name: status,
          value: dashboardVisibleTasks.filter((task) => task.runStatus === status).length
        }))
      }
    ]
  }), [dashboardVisibleTasks]);

  const moduleBarOption = useMemo(() => {
    const moduleNames = primaryModuleOptions;
    const values = moduleNames.map(
      (moduleName) => dashboardVisibleTasks.filter((task) => task.primaryModule === moduleName).length
    );
    return {
      color: ["#247CFF"],
      textStyle: chartTextStyle,
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      grid: { left: 84, right: 20, top: 20, bottom: 20 },
      xAxis: { type: "value", axisLabel: chartTextStyle, axisLine: chartAxisLine, splitLine: chartSplitLine },
      yAxis: { type: "category", data: moduleNames, axisLabel: chartTextStyle, axisLine: chartAxisLine },
      series: [{ type: "bar", data: values, barWidth: 18, itemStyle: { borderRadius: [0, 8, 8, 0] } }]
    };
  }, [dashboardVisibleTasks]);

  const priorityBarOption = useMemo(() => ({
    color: ["#FF7D00"],
    textStyle: chartTextStyle,
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: { type: "category", data: dashboardPriorityOptions, axisLabel: chartTextStyle, axisLine: chartAxisLine },
    yAxis: { type: "value", axisLabel: chartTextStyle, axisLine: chartAxisLine, splitLine: chartSplitLine },
    series: [
      {
        type: "bar",
        data: dashboardPriorityOptions.map((priority) => dashboardVisibleTasks.filter((task) => task.priority === priority).length),
        barWidth: 30,
        itemStyle: { borderRadius: [8, 8, 0, 0] }
      }
    ]
  }), [dashboardVisibleTasks]);

  const trendOption = useMemo(() => {
    const today = new Date();
    const labels = [];
    const values = [];
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      const key = day.toISOString().slice(0, 10);
      labels.push(key.slice(5));
      values.push(dashboardVisibleTasks.filter((task) => task.createdDate === key).length);
    }
    return {
      color: ["#247CFF"],
      textStyle: chartTextStyle,
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: labels, axisLabel: chartTextStyle, axisLine: chartAxisLine },
      yAxis: { type: "value", minInterval: 1, axisLabel: chartTextStyle, axisLine: chartAxisLine, splitLine: chartSplitLine },
      series: [{
        type: "line",
        smooth: true,
        lineStyle: { width: 3, color: "#247CFF" },
        itemStyle: { color: "#165BD2" },
        areaStyle: { color: "#E8F5FF" },
        data: values
      }]
    };
  }, [dashboardVisibleTasks]);

  const heatmapOption = useMemo(() => {
    const xData = dashboardStatusOptions;
    const yData = primaryModuleOptions;
    const matrix = [];
    yData.forEach((moduleName, yIndex) => {
      xData.forEach((status, xIndex) => {
        const value = dashboardVisibleTasks.filter(
          (task) => task.primaryModule === moduleName && task.runStatus === status
        ).length;
        matrix.push([xIndex, yIndex, value]);
      });
    });
    return {
      textStyle: chartTextStyle,
      tooltip: { position: "top" },
      grid: { top: 24, left: 72, right: 20, bottom: 56 },
      xAxis: { type: "category", data: xData, axisLabel: chartTextStyle, axisLine: chartAxisLine },
      yAxis: { type: "category", data: yData, axisLabel: chartTextStyle, axisLine: chartAxisLine },
      visualMap: {
        min: 0,
        max: Math.max(1, ...matrix.map((item) => item[2])),
        calculable: false,
        orient: "horizontal",
        left: "center",
        bottom: 10,
        textStyle: chartTextStyle,
        inRange: {
          color: ["#E8F5FF", "#9ACFFF", "#247CFF", "#165BD2"]
        }
      },
      series: [{ type: "heatmap", data: matrix, label: { show: true } }]
    };
  }, [dashboardVisibleTasks]);

  const riskTopTasks = useMemo(() => {
    return [...dashboardVisibleTasks]
      .sort((a, b) => {
        if (a.runStatus !== b.runStatus) {
          if (a.runStatus === "运行失败") return -1;
          if (b.runStatus === "运行失败") return 1;
        }
        const p = (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9);
        if (p !== 0) return p;
        return b.createdDate.localeCompare(a.createdDate);
      })
      .slice(0, 6);
  }, [dashboardVisibleTasks]);

  useEffect(() => {
    if (!tasks.length) {
      setSelectedTaskId(null);
      return;
    }
    if (!tasks.some((task) => task.id === selectedTaskId)) {
      setSelectedTaskId(tasks[0].id);
    }
  }, [tasks, selectedTaskId]);

  const currentTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) || tasks[0] || null,
    [tasks, selectedTaskId]
  );

  useEffect(() => {
    if (engineSelectMode === "single" && engineSelectedIds.length > 1) {
      const first = engineSelectedIds[0];
      setEngineSelectedIds([first]);
      setSelectedTaskId(first);
      setEngineExpandedTaskId(first);
    }
  }, [engineSelectMode, engineSelectedIds]);

  function flashEngineAction(taskId, action) {
    setEngineActionFlash({ taskId, action });
    setTimeout(() => {
      setEngineActionFlash((prev) => (prev.taskId === taskId && prev.action === action ? { taskId: "", action: "" } : prev));
    }, 520);
  }

  function getTaskEngine(taskId) {
    return engineRunsByTask[taskId] || { currentRun: null, runHistory: [] };
  }

  function handleEngineSelect(taskId, checked) {
    if (engineSelectMode === "single") {
      if (checked) {
        setEngineSelectedIds([taskId]);
        setSelectedTaskId(taskId);
        setEngineExpandedTaskId(taskId);
      } else {
        setEngineSelectedIds([]);
      }
      return;
    }

    setEngineSelectedIds((current) => {
      if (checked) {
        if (current.includes(taskId)) return current;
        return [...current, taskId];
      }
      return current.filter((id) => id !== taskId);
    });
  }

  function handleEngineSelectAll() {
    setEngineSelectedIds(tasks.map((task) => task.id));
  }

  function handleEngineBatchSelect() {
    const failedOrRunning = tasks
      .filter((task) => task.runStatus === "运行失败" || task.runStatus === "运行中")
      .map((task) => task.id);
    setEngineSelectedIds(failedOrRunning);
  }

  function handleEngineClearSelect() {
    setEngineSelectedIds([]);
  }

  function upsertEngineRun(taskId, updater) {
    setEngineRunsByTask((current) => {
      const prev = current[taskId] || { currentRun: null, runHistory: [] };
      const next = updater(prev);
      return { ...current, [taskId]: next };
    });
  }

  async function runTaskEngine(task, trigger = "manual") {
    if (!task) return;
    flashEngineAction(task.id, trigger === "retry" ? "retry" : "start");
    setEngineActionLoading({ taskId: task.id, action: trigger === "retry" ? "retry" : "start" });
    const existing = engineRunsByTask[task.id]?.currentRun;
    if (existing && (existing.status === "RUNNING" || existing.status === "QUEUED")) {
      setBanner(`任务正在执行中：${task.name}`);
      setEngineActionLoading({ taskId: "", action: "" });
      return;
    }

    stopFlagsRef.current[task.id] = false;
    const now = new Date();
    const runId = `run-${task.id}-${now.getTime()}`;
    const stepTemplates = buildEngineSteps(task);
    const run = {
      id: runId,
      taskId: task.id,
      status: "RUNNING",
      trigger,
      startedAt: now.toISOString(),
      endedAt: null,
      steps: stepTemplates.map((step, index) => ({
        id: `${runId}-step-${index + 1}`,
        order: index + 1,
        action: step.name,
        timeoutSec: step.timeoutSec,
        maxRetries: step.maxRetries,
        retriesUsed: 0,
        status: "PENDING",
        startedAt: null,
        endedAt: null,
        durationMs: 0,
        errorCode: "",
        errorMessage: ""
      })),
      events: [{ time: now.toISOString(), message: `任务开始执行（触发方式：${trigger}）` }]
    };
    setBanner(`已启动执行：${task.name}`);

    upsertEngineRun(task.id, (prev) => ({ ...prev, currentRun: run }));
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? { ...item, runStatus: "运行中", execution: "执行中...", detail: "执行引擎运行中" } : item))
    );

    let finalStatus = "SUCCESS";
    let detailText = "规则校验通过。";
    for (let i = 0; i < run.steps.length; i += 1) {
      if (stopFlagsRef.current[task.id]) {
        finalStatus = "CANCELLED";
        detailText = "执行被手动停止。";
        for (let k = i; k < run.steps.length; k += 1) {
          run.steps[k].status = "SKIPPED";
        }
        break;
      }

      const step = run.steps[i];
      step.status = "RUNNING";
      step.startedAt = new Date().toISOString();
      upsertEngineRun(task.id, (prev) => ({
        ...prev,
        currentRun: { ...run, steps: [...run.steps], events: [...run.events] }
      }));

      await new Promise((resolve) => setTimeout(resolve, 900 + Math.round(Math.random() * 500)));

      let stepFailed = false;
      let failCode = "";
      let failMessage = "";
      const isLast = i === run.steps.length - 1;
      const likelyFail = task.runStatus === "运行失败" || task.name.includes("额度") || task.name.includes("导出");
      if (isLast && likelyFail && trigger !== "retry") {
        stepFailed = true;
        failCode = "E_TIMEOUT";
        failMessage = "目标状态在时限内未达成";
      }

      if (stepFailed) {
        step.status = "TIMEOUT";
        step.endedAt = new Date().toISOString();
        step.durationMs = new Date(step.endedAt).getTime() - new Date(step.startedAt).getTime();
        step.retriesUsed = step.maxRetries;
        step.errorCode = failCode;
        step.errorMessage = failMessage;
        run.events.push({ time: step.endedAt, message: `步骤失败：${step.action}（${failCode}）` });
        finalStatus = "FAILED";
        detailText = `${step.action}失败：${failMessage}`;
        break;
      }

      step.status = "SUCCESS";
      step.endedAt = new Date().toISOString();
      step.durationMs = new Date(step.endedAt).getTime() - new Date(step.startedAt).getTime();
      run.events.push({ time: step.endedAt, message: `步骤成功：${step.action}` });
      upsertEngineRun(task.id, (prev) => ({
        ...prev,
        currentRun: { ...run, steps: [...run.steps], events: [...run.events] }
      }));
    }

    run.status = finalStatus;
    run.endedAt = new Date().toISOString();
    run.events.push({
      time: run.endedAt,
      message: finalStatus === "SUCCESS" ? "任务执行完成" : finalStatus === "CANCELLED" ? "任务已停止" : "任务执行失败"
    });

    upsertEngineRun(task.id, (prev) => ({
      ...prev,
      currentRun: { ...run, steps: [...run.steps], events: [...run.events] },
      runHistory: [{ ...run, steps: [...run.steps], events: [...run.events] }, ...prev.runHistory].slice(0, 20)
    }));

    const elapsedSec = Math.max(1, Math.round((new Date(run.endedAt).getTime() - new Date(run.startedAt).getTime()) / 1000));
    const taskRunStatus = finalStatus === "SUCCESS" ? "运行成功" : finalStatus === "CANCELLED" ? "尚未启动" : "运行失败";
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? {
              ...item,
              runStatus: taskRunStatus,
              execution: `${new Date().toLocaleTimeString("zh-CN", { hour12: false })} 执行，耗时 ${elapsedSec}s`,
              detail: detailText
            }
          : item
      )
    );
    setEngineActionLoading({ taskId: "", action: "" });
    setBanner(
      finalStatus === "SUCCESS"
        ? `执行完成：${task.name}`
        : finalStatus === "CANCELLED"
          ? `执行已停止：${task.name}`
          : `执行失败：${task.name}`
    );
  }

  function applyTemplate(templateId) {
    const template = templates[templateId];
    const parsed = parsePrompt(template.prompt);
    setPrompt(template.prompt);
    setForm(template.form);
    setLlmResult(parsed.analysis);
    setBanner(`已应用模板：${template.title}`);
  }

  function handleFormChange(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleParse() {
    setIsParsing(true);
    try {
      let parsed;
      if (llmConfig.enabled) {
        parsed = await requestLlmTaskParse(prompt);
        setLlmRuntimeStatus(`已接入 LLM：${llmConfig.model}`);
        setBanner(`LLM解析完成：已根据自然语言生成结构化任务“${parsed.form.name}”。`);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 450));
        parsed = parsePrompt(prompt);
        setLlmRuntimeStatus("未配置 LLM，当前使用本地解析回退");
        setBanner(`本地解析完成：已根据自然语言生成结构化任务“${parsed.form.name}”。`);
      }
      setForm(parsed.form);
      setLlmResult(parsed.analysis);
    } catch (error) {
      const fallback = parsePrompt(prompt);
      setForm(fallback.form);
      setLlmResult(fallback.analysis);
      setLlmRuntimeStatus("LLM 请求失败，已回退到本地解析");
      setBanner(`LLM 请求失败，已回退本地解析：${error.message}`);
    } finally {
      setIsParsing(false);
    }
  }

  function handleCreateTask() {
    const newTask = {
      id: `task-${Date.now()}`,
      name: form.name,
      summary: `${form.action}，${form.rule}`,
      scene: form.name.includes("算法") ? "算法状态 / 子单状态" : form.name.includes("登录") ? "登录与连接验证" : "账户查询验证",
      owner: "员工A",
      creator: "员工A",
      createdDate: new Date().toISOString().slice(0, 10),
      primaryModule: "基础交易",
      secondaryModule: "普通委托",
      schedule: form.frequency,
      target: form.target,
      runStatus: "运行中",
      execution: "刚刚创建，待首次执行",
      detail: `通知方式：${form.notify}；失败条件：${form.failure}`,
      priority: form.priority
    };

    setTasks((current) => [newTask, ...current]);
    setSelectedTaskId(newTask.id);
    setEngineExpandedTaskId(newTask.id);
    setEngineSelectedIds((current) => (engineSelectMode === "single" ? [newTask.id] : [...current, newTask.id]));
    setBanner(`任务已创建：${form.name}，并已插入任务列表首位。`);
    setTimeout(() => {
      runTaskEngine(newTask, "auto");
    }, 0);
  }

  function handleTaskAction(task, action) {
    if (action === "停用") {
      flashEngineAction(task.id, "stop");
      const running = engineRunsByTask[task.id]?.currentRun?.status === "RUNNING";
      if (running) {
        stopFlagsRef.current[task.id] = true;
        setBanner(`已请求停止：${task.name}`);
      } else {
        setTasks((current) =>
          current.map((item) =>
            item.id === task.id ? { ...item, runStatus: "尚未启动", execution: "已手动停用，等待再次启用" } : item
          )
        );
        setBanner(`任务未在运行，已置为停用：${task.name}`);
      }
      return;
    }

    if (action === "重试") {
      runTaskEngine(task, "retry");
      setBanner(`已触发重试：${task.name}`);
    }
  }

  function updateAlertStatus(recordId, nextStatus) {
    setAlertStatusById((current) => ({ ...current, [recordId]: nextStatus }));
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <div className="topbar topbar-spotlight">
          <div className="brand topbar-brand">
            <img className="brand-mark" src={brandMark} alt="自动化巡检 Agent 标志" />
            <div>
              <div className="brand-title">自动化巡检 Agent</div>
            </div>
          </div>
          <div className="topbar-actions">
            <button className="btn">导入测试用例</button>
          </div>
        </div>

        <div className="nav-list page-nav-list">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`nav-btn${activeTab === item.key ? " active" : ""}`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {banner ? <div className="banner banner-spotlight">{banner}</div> : null}

        {activeTab === "task-center" && (
          <>
            <section className="card hero-card hero-card-brand dark-panel">
              <div className="section-label">自然语言创建任务</div>
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="输入巡检任务描述，例如：每10分钟检查算法单状态..."
              />
              <div className="meta llm-runtime-note">{llmRuntimeStatus}</div>
              <div className="hero-actions">
                <button className="btn primary" onClick={handleParse} disabled={isParsing}>
                  {isParsing ? "LLM解析中..." : "解析任务"}
                </button>
                <button className="btn" onClick={() => setPrompt("")}>清空输入</button>
              </div>
              <div className="task-creation-divider" />
              <div className="section-label llm-confirm-title">结构化任务确认</div>
              <div className="form-grid">
                {formFields.map((field) => (
                  <label className="field" key={field.key}>
                    <span>{field.label}</span>
                    <input
                      value={form[field.key]}
                      onChange={(event) => handleFormChange(field.key, event.target.value)}
                    />
                  </label>
                ))}
                <label className="field">
                  <span>优先级</span>
                  <select value={form.priority} onChange={(event) => handleFormChange("priority", event.target.value)}>
                    <option value="P0">P0</option>
                    <option value="P1">P1</option>
                  </select>
                </label>
              </div>
              <div className="hero-submit-row">
                <button className="btn hero-submit-btn" onClick={handleCreateTask}>确认并创建任务</button>
              </div>
            </section>

            <section className="card light-panel">
              <div className="section-label llm-confirm-title">任务模板</div>
              <div className="template-grid">
                {Object.values(templates).map((template) => (
                  <button className="template-pill-btn" key={template.id} onClick={() => applyTemplate(template.id)}>
                    {template.title}
                  </button>
                ))}
              </div>
            </section>

            <section className="kpi-zone data-board data-board-brand">
              <div className="section-label data-board-title">任务数据面板</div>
              <div className="kpi-grid">
                <div className="kpi-card kpi-card--brand"><span>巡检任务数</span><strong>{stats.total}</strong></div>
                <div className="kpi-card kpi-card--warning"><span>成功率（24h）</span><strong>{stats.successRate}</strong></div>
                <div className="kpi-card kpi-card--danger"><span>P0 异常待处理</span><strong>{stats.alerts}</strong></div>
              </div>
            </section>

            <section className="card">
              <div className="section-label">运行总览</div>
              <div className="meta table-meta">今日执行 124 次，运行中 {stats.running} 个，异常 {stats.alerts} 个</div>

              <div className="table-wrap">
                <table className="task-table">
                  <thead>
                    <tr>
                      <th>任务名称</th>
                      <th>
                        <div className="th-filter">
                          <span>运行情况</span>
                          <select value={runStatusFilter} onChange={(event) => setRunStatusFilter(event.target.value)}>
                            <option value="全部">全部</option>
                            <option value="运行中">运行中</option>
                            <option value="尚未启动">尚未启动</option>
                            <option value="运行成功">运行成功</option>
                            <option value="运行失败">运行失败</option>
                          </select>
                        </div>
                      </th>
                      <th>
                        <div className="th-filter">
                          <span>任务优先级</span>
                          <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                            <option value="全部">全部</option>
                            <option value="P0">P0</option>
                            <option value="P1">P1</option>
                            <option value="P2">P2</option>
                          </select>
                        </div>
                      </th>
                      <th>
                        <div className="th-filter">
                          <span>一级功能模块</span>
                          <select value={primaryFilter} onChange={(event) => setPrimaryFilter(event.target.value)}>
                            <option value="全部">全部</option>
                            {primaryModuleOptions.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </div>
                      </th>
                      <th>
                        <div className="th-filter">
                          <span>二级功能模块</span>
                          <select value={secondaryFilter} onChange={(event) => setSecondaryFilter(event.target.value)}>
                            <option value="全部">全部</option>
                            {secondaryOptions.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </div>
                      </th>
                      <th>
                        <div className="th-filter">
                          <span>创建人</span>
                          <select value={creatorFilter} onChange={(event) => setCreatorFilter(event.target.value)}>
                            <option value="全部">全部</option>
                            <option value="员工A">员工A</option>
                          </select>
                        </div>
                      </th>
                      <th>
                        <div className="th-filter">
                          <span>创建日期</span>
                          <input
                            type="date"
                            value={createdDateFilter}
                            onChange={(event) => setCreatedDateFilter(event.target.value)}
                          />
                        </div>
                      </th>
                      <th>调度与对象</th>
                      <th>最近执行</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTasks.map((task) => (
                      <tr key={task.id}>
                        <td>
                          <div className="task-name">{task.name}</div>
                          <div className="task-sub">{task.summary}</div>
                        </td>
                        <td>
                          <span className={`tag ${statusTone[task.runStatus] || ""}`}>{task.runStatus}</span>
                        </td>
                        <td>
                          <span className="tag">{task.priority}</span>
                        </td>
                        <td>
                          <div>{task.primaryModule}</div>
                        </td>
                        <td>
                          <div>{task.secondaryModule}</div>
                        </td>
                        <td>
                          <div>{task.creator}</div>
                        </td>
                        <td>
                          <div>{task.createdDate}</div>
                        </td>
                        <td>
                          <div>{task.schedule}</div>
                          <div className="task-sub">{task.target}</div>
                        </td>
                        <td>
                          <div className="task-sub">{task.execution}</div>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="btn"
                              onClick={() => {
                                setSelectedTaskId(task.id);
                                setIsDetailOpen(true);
                              }}
                            >
                              执行详情
                            </button>
                            <button
                              className="btn"
                              onClick={() => handleTaskAction(task, task.runStatus === "运行失败" ? "重试" : "停用")}
                            >
                              {task.runStatus === "运行失败" ? "重试" : "停用"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === "engine" && (
          <section className="card">
            <div className="engine-batch-head">
              <div className="section-label">执行情况日志与最近运行历史</div>
              <div className="engine-batch-controls">
                <select value={engineSelectMode} onChange={(event) => setEngineSelectMode(event.target.value)}>
                  <option value="single">单选模式</option>
                  <option value="multi">多选模式</option>
                </select>
                <button className="btn engine-mini-btn" onClick={handleEngineBatchSelect}>批量选中</button>
                <button className="btn engine-mini-btn" onClick={handleEngineSelectAll}>一键全选</button>
                <button className="btn engine-mini-btn" onClick={handleEngineClearSelect}>清空</button>
              </div>
            </div>
            <div className="meta">已选中 {engineSelectedIds.length} / {tasks.length} 个任务</div>

            <div className="engine-task-list">
              {tasks.map((task) => {
                const taskEngine = getTaskEngine(task.id);
                const run = taskEngine.currentRun;
                const runHistory = taskEngine.runHistory || [];
                const isExpanded = engineExpandedTaskId === task.id;
                const isSelected = engineSelectedIds.includes(task.id);
                const isTaskRetryLoading = engineActionLoading.taskId === task.id && engineActionLoading.action === "retry";
                const steps = run?.steps || buildEngineSteps(task).map((step, index) => ({
                  id: `${task.id}-preview-${index}`,
                  order: index + 1,
                  action: step.name,
                  timeoutSec: step.timeoutSec,
                  maxRetries: step.maxRetries,
                  retriesUsed: 0,
                  status: "PENDING"
                }));

                return (
                  <div className={`engine-task-item${isExpanded ? " expanded" : ""}`} key={task.id}>
                    <div
                      className="engine-task-row"
                      onClick={() => {
                        setSelectedTaskId(task.id);
                        setEngineExpandedTaskId((current) => (current === task.id ? null : task.id));
                      }}
                    >
                      <label className="engine-check" onClick={(event) => event.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(event) => handleEngineSelect(task.id, event.target.checked)}
                        />
                      </label>
                      <div className="engine-task-main">
                        <div className="task-name">{task.name}</div>
                        <div className="task-sub">{task.primaryModule} · {task.secondaryModule} · {task.execution}</div>
                      </div>
                      <span className={`tag ${statusTone[task.runStatus] || ""}`}>{task.runStatus}</span>
                      <div className="engine-row-actions" onClick={(event) => event.stopPropagation()}>
                        <button
                          className={`btn engine-mini-btn ${engineActionFlash.taskId === task.id && engineActionFlash.action === "start" ? "engine-btn-flash" : ""}`}
                          onClick={() => runTaskEngine(task, "manual")}
                        >
                          启动
                        </button>
                        <button
                          className={`btn engine-mini-btn ${(task.runStatus === "运行失败" || isTaskRetryLoading) ? "engine-btn-warn" : ""} ${engineActionFlash.taskId === task.id && engineActionFlash.action === "retry" ? "engine-btn-flash" : ""}`}
                          onClick={() => runTaskEngine(task, "retry")}
                        >
                          {isTaskRetryLoading ? "重试中" : "重试"}
                        </button>
                        <button
                          className={`btn engine-mini-btn ${engineActionFlash.taskId === task.id && engineActionFlash.action === "stop" ? "engine-btn-danger engine-btn-flash" : ""}`}
                          onClick={() => handleTaskAction(task, "停用")}
                        >
                          停止
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="engine-drawer">
                        <div className="engine-drawer-grid">
                          <div>
                            <div className="section-label">执行步骤日志</div>
                            <table className="simple-table">
                              <thead>
                                <tr><th>步骤</th><th>动作</th><th>超时</th><th>重试</th><th>状态</th></tr>
                              </thead>
                              <tbody>
                                {steps.map((step) => (
                                  <tr key={step.id}>
                                    <td>{step.order}</td>
                                    <td>{step.action}</td>
                                    <td>{step.timeoutSec}s</td>
                                    <td>{step.retriesUsed}/{step.maxRetries}</td>
                                    <td><span className={`tag ${getToneByStepStatus(step.status)}`}>{stepStatusLabelMap[step.status] || step.status}</span></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="detail-stack">
                            <div className="section-label">执行事件日志</div>
                            <div className="engine-events">
                              {(run?.events || []).length === 0 && <div className="meta">暂无执行日志</div>}
                              {(run?.events || []).map((event) => (
                                <div className="engine-event" key={`${task.id}-${event.time}-${event.message}`}>
                                  <span>{new Date(event.time).toLocaleTimeString("zh-CN", { hour12: false })}</span>
                                  <span>{event.message}</span>
                                </div>
                              ))}
                            </div>
                            <div className="section-label">最近运行历史</div>
                            <div className="engine-history">
                              {runHistory.length === 0 && <div className="meta">暂无历史记录</div>}
                              {runHistory.slice(0, 5).map((history) => (
                                <div className="engine-history-item" key={history.id}>
                                  <span>{new Date(history.startedAt).toLocaleTimeString("zh-CN", { hour12: false })}</span>
                                  <span className={`tag ${getToneByEngineStatus(history.status)}`}>{engineStatusLabelMap[history.status] || history.status}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "alerts" && (
          <section className="alerts-page">
            <div className="alerts-topbar">
              <button
                className={`btn primary alerts-policy-toggle${isAlertPolicyOpen ? " open" : ""}`}
                onClick={() => setIsAlertPolicyOpen((current) => !current)}
              >
                {isAlertPolicyOpen ? "收起异常通知策略" : "异常通知策略"}
              </button>
            </div>

            {isAlertPolicyOpen && (
              <div className="card alerts-policy-drawer">
                <div className="section-label">异常通知策略设置</div>
                <div className="alerts-policy-grid">
                  <label className="field">
                    <span>通知渠道</span>
                    <select value={alertPolicy.channel} onChange={(event) => setAlertPolicy((current) => ({ ...current, channel: event.target.value }))}>
                      <option>企业微信</option><option>钉钉</option><option>邮件</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>告警级别</span>
                    <select value={alertPolicy.level} onChange={(event) => setAlertPolicy((current) => ({ ...current, level: event.target.value }))}>
                      <option>P0</option><option>P1</option><option>P2</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>同类问题合并</span>
                    <select value={alertPolicy.merge} onChange={(event) => setAlertPolicy((current) => ({ ...current, merge: event.target.value }))}>
                      <option>开启</option><option>关闭</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>静默窗口</span>
                    <input
                      value={alertPolicy.silentWindow}
                      onChange={(event) => setAlertPolicy((current) => ({ ...current, silentWindow: event.target.value }))}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="card alerts-records">
              <div className="section-label">数据筛选项</div>
              <div className="alerts-filter-grid">
                <label className="field"><span>运行情况</span><select value={alertRunStatusFilter} onChange={(event) => setAlertRunStatusFilter(event.target.value)}><option value="全部">全部</option><option value="运行中">运行中</option><option value="尚未启动">尚未启动</option><option value="运行成功">运行成功</option><option value="运行失败">运行失败</option></select></label>
                <label className="field"><span>任务优先级</span><select value={alertPriorityFilter} onChange={(event) => setAlertPriorityFilter(event.target.value)}><option value="全部">全部</option><option value="P0">P0</option><option value="P1">P1</option><option value="P2">P2</option></select></label>
                <label className="field"><span>一级功能模块</span><select value={alertPrimaryFilter} onChange={(event) => setAlertPrimaryFilter(event.target.value)}><option value="全部">全部</option>{primaryModuleOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                <label className="field"><span>二级功能模块</span><select value={alertSecondaryFilter} onChange={(event) => setAlertSecondaryFilter(event.target.value)}><option value="全部">全部</option>{alertSecondaryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                <label className="field"><span>创建人</span><select value={alertCreatorFilter} onChange={(event) => setAlertCreatorFilter(event.target.value)}>{creatorOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                <label className="field"><span>创建日期</span><input type="date" value={alertCreatedDateFilter} onChange={(event) => setAlertCreatedDateFilter(event.target.value)} /></label>
                <label className="field"><span>处理状态</span><select value={alertStatusFilter} onChange={(event) => setAlertStatusFilter(event.target.value)}><option value="全部">全部</option><option value="待处理">待处理</option><option value="处理中">处理中</option><option value="已恢复">已恢复</option><option value="已忽略">已忽略</option></select></label>
                <label className="field"><span>通知渠道</span><select value={alertChannelFilter} onChange={(event) => setAlertChannelFilter(event.target.value)}><option value="全部">全部</option><option value="企微已发送">企微已发送</option><option value="企微 + 邮件">企微 + 邮件</option><option value="钉钉已发送">钉钉已发送</option></select></label>
                <label className="field"><span>记录来源</span><select value={alertSourceFilter} onChange={(event) => setAlertSourceFilter(event.target.value)}><option value="全部">全部</option><option value="task_derived">任务联动</option><option value="mock_seed">Mock样例</option></select></label>
              </div>

              <div className="alerts-kpis">
                <span className="alerts-kpi-chip alerts-kpi-chip--danger">总异常：<strong>{alertStats.total}</strong></span>
                <span className="alerts-kpi-chip alerts-kpi-chip--warning">待处理：<strong>{alertStats.pending}</strong></span>
                <span className="alerts-kpi-chip alerts-kpi-chip--warning">处理中：<strong>{alertStats.processing}</strong></span>
                <span className="alerts-kpi-chip alerts-kpi-chip--brand">已恢复：<strong>{alertStats.recovered}</strong></span>
              </div>

              <div className="table-wrap">
                <table className="simple-table">
                  <thead>
                    <tr>
                      <th>时间</th><th>任务</th><th>异常摘要</th><th>通知</th><th>状态</th><th>来源</th><th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAlertRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.time}</td>
                        <td>{record.taskName}</td>
                        <td>{record.summary}</td>
                        <td>{record.channel}</td>
                        <td><span className="tag">{record.alertStatus}</span></td>
                        <td><span className="tag">{record.source === "mock_seed" ? "Mock样例" : "任务联动"}</span></td>
                        <td>
                          <div className="table-actions">
                            <button className="btn" onClick={() => updateAlertStatus(record.id, "处理中")}>处理中</button>
                            <button className="btn" onClick={() => updateAlertStatus(record.id, "已恢复")}>恢复</button>
                            <button className="btn" onClick={() => updateAlertStatus(record.id, "已忽略")}>忽略</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === "dashboard" && (
          <>
            <section className="card">
              <div className="section-label">看板筛选（独立口径）</div>
              <div className="dashboard-filter-grid">
                <label className="field">
                  <span>运行情况</span>
                  <select value={dashboardRunStatusFilter} onChange={(event) => setDashboardRunStatusFilter(event.target.value)}>
                    <option value="全部">全部</option>
                    {dashboardStatusOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>优先级</span>
                  <select value={dashboardPriorityFilter} onChange={(event) => setDashboardPriorityFilter(event.target.value)}>
                    <option value="全部">全部</option>
                    {dashboardPriorityOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>一级模块</span>
                  <select value={dashboardPrimaryFilter} onChange={(event) => setDashboardPrimaryFilter(event.target.value)}>
                    <option value="全部">全部</option>
                    {primaryModuleOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>二级模块</span>
                  <select value={dashboardSecondaryFilter} onChange={(event) => setDashboardSecondaryFilter(event.target.value)}>
                    <option value="全部">全部</option>
                    {dashboardSecondaryOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>创建人</span>
                  <select value={dashboardCreatorFilter} onChange={(event) => setDashboardCreatorFilter(event.target.value)}>
                    {creatorOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>时间窗口</span>
                  <select value={dashboardDateRange} onChange={(event) => setDashboardDateRange(event.target.value)}>
                    {dashboardDateRangeOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
              </div>
            </section>

            <section className="kpi-grid dashboard-kpi-grid">
              <div className="kpi-card kpi-card--brand"><span>任务总数</span><strong>{dashboardStats.total}</strong></div>
              <div className="kpi-card kpi-card--brand"><span>运行中</span><strong>{dashboardStats.running}</strong></div>
              <div className="kpi-card kpi-card--danger"><span>运行失败</span><strong>{dashboardStats.failed}</strong></div>
              <div className="kpi-card kpi-card--warning"><span>成功率</span><strong>{dashboardStats.successRate}</strong></div>
              <div className="kpi-card kpi-card--danger"><span>P0任务数</span><strong>{dashboardStats.p0}</strong></div>
              <div className="kpi-card kpi-card--warning"><span>今日新增</span><strong>{dashboardStats.todayCreated}</strong></div>
            </section>

            <section className="dashboard-chart-grid">
              <div className="card chart-card chart-card--brand">
                <div className="section-label">任务状态分布</div>
                <ReactECharts option={statusPieOption} style={{ height: 280 }} />
              </div>
              <div className="card chart-card chart-card--brand">
                <div className="section-label">模块任务分布</div>
                <ReactECharts option={moduleBarOption} style={{ height: 280 }} />
              </div>
              <div className="card chart-card chart-card--warning">
                <div className="section-label">优先级分布</div>
                <ReactECharts option={priorityBarOption} style={{ height: 280 }} />
              </div>
              <div className="card chart-card chart-card--brand">
                <div className="section-label">近7日任务创建趋势</div>
                <ReactECharts option={trendOption} style={{ height: 280 }} />
              </div>
              <div className="card chart-card chart-card--brand">
                <div className="section-label">模块-状态热力矩阵</div>
                <ReactECharts option={heatmapOption} style={{ height: 320 }} />
              </div>
              <div className="card chart-card chart-card--danger">
                <div className="section-label">高风险任务Top6</div>
                <div className="risk-list">
                  {riskTopTasks.length === 0 && <div className="meta">当前筛选条件下暂无数据</div>}
                  {riskTopTasks.map((task, index) => (
                    <div className={`risk-item risk-item--${statusTone[task.runStatus] || "brand"}`} key={task.id}>
                      <div className="risk-index">{index + 1}</div>
                      <div>
                        <div className="task-name">{task.name}</div>
                        <div className="task-sub">{task.primaryModule} · {task.secondaryModule} · {task.createdDate}</div>
                      </div>
                      <span className={`tag ${statusTone[task.runStatus] || ""}`}>{task.runStatus}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {isDetailOpen && currentTask && (
        <div className="modal-mask" onClick={() => setIsDetailOpen(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <strong>执行记录详情</strong>
              <button className="btn" onClick={() => setIsDetailOpen(false)}>关闭</button>
            </div>
            <div className="detail-stack">
              <div><strong>任务：</strong>{currentTask.name}</div>
              <div><strong>状态：</strong><span className={`tag ${statusTone[currentTask.runStatus] || ""}`}>{currentTask.runStatus}</span></div>
              <div><strong>最近执行：</strong>{currentTask.execution}</div>
              <div className="detail-box">{currentTask.detail}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
