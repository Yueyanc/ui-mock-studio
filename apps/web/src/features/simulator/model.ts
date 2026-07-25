export type DeviceFrame = "notch" | "island" | "punch" | "flat";
export type Platform = "ios" | "android";

export interface DevicePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  platform: Platform;
  frame: DeviceFrame;
  radius: number;
}

export interface ProfitMetric {
  label: string;
  value: string;
}

export interface ProfitItem {
  id: string;
  title: string;
  status: string;
  category: string;
  date: string;
  amount: string;
  bonus: string;
  footer: string;
  image: string;
}

export interface SimulatorProject {
  version: 1;
  name: string;
  deviceId: string;
  customDevice: DevicePreset;
  statusBar: {
    visible: boolean;
    time: string;
    battery: number;
    signal: number;
    wifi: boolean;
    silent: boolean;
    charging: boolean;
    theme: "dark" | "light";
  };
  theme: {
    brand: string;
    accent: string;
    canvas: string;
    heroImage: boolean;
  };
  page: {
    tabs: [string, string];
    activeTab: 0 | 1;
    totalLabel: string;
    totalAmount: string;
    pending: string;
    actions: [string, string];
    metrics: [ProfitMetric, ProfitMetric, ProfitMetric];
    sectionTitle: string;
    toolbar: [string, string, string];
    items: ProfitItem[];
    nav: [string, string, string, string, string];
    activeNav: number;
  };
}

export const DEVICE_PRESETS: DevicePreset[] = [
  { id: "iphone-13", label: "iPhone 13", width: 390, height: 844, platform: "ios", frame: "notch", radius: 47 },
  { id: "iphone-15-pro", label: "iPhone 15 Pro", width: 393, height: 852, platform: "ios", frame: "island", radius: 50 },
  { id: "iphone-16-pro-max", label: "iPhone 16 Pro Max", width: 440, height: 956, platform: "ios", frame: "island", radius: 54 },
  { id: "pixel-9", label: "Pixel 9", width: 412, height: 915, platform: "android", frame: "punch", radius: 36 },
  { id: "xiaomi-15", label: "Xiaomi 15", width: 393, height: 873, platform: "android", frame: "punch", radius: 34 },
  { id: "custom", label: "自定义", width: 390, height: 844, platform: "ios", frame: "flat", radius: 36 },
];

const defaultItems: ProfitItem[] = [
  {
    id: "project-1",
    title: "拉新",
    status: "冻结",
    category: "品牌投放｜红果短剧",
    date: "2026-07-24",
    amount: "+48,953.88",
    bonus: "含个人加成 +959.88",
    footer: "最新结算日：2026-07-24 20:24",
    image: "assets/project-play.png",
  },
  {
    id: "project-2",
    title: "拉新",
    status: "冻结",
    category: "品牌投放｜红果短剧",
    date: "2026-07-24",
    amount: "+28,921.35",
    bonus: "含个人加成 +286.35",
    footer: "最新结算日：2026-07-24 20:24",
    image: "assets/project-play.png",
  },
  {
    id: "project-3",
    title: "拉新",
    status: "冻结",
    category: "品牌投放｜红果漫剧",
    date: "2026-07-24",
    amount: "+5,470.50",
    bonus: "我的收益",
    footer: "最新结算日：2026-07-24 20:24",
    image: "assets/project-green.png",
  },
];

export const DEFAULT_PROJECT: SimulatorProject = {
  version: 1,
  name: "收益页方案",
  deviceId: "iphone-15-pro",
  customDevice: { ...DEVICE_PRESETS[5] },
  statusBar: {
    visible: true,
    time: "20:28",
    battery: 62,
    signal: 4,
    wifi: true,
    silent: true,
    charging: false,
    theme: "dark",
  },
  theme: {
    brand: "#ff3144",
    accent: "#d92e43",
    canvas: "#f5f6f8",
    heroImage: true,
  },
  page: {
    tabs: ["自推收益", "团长奖励"],
    activeTab: 0,
    totalLabel: "总收益(元)",
    totalAmount: "83,345.73",
    pending: "待结算 1,280.00",
    actions: ["收益日历", "收益规则"],
    metrics: [
      { label: "今日收益", value: "83,345.73" },
      { label: "近7日收益", value: "83,345.73" },
      { label: "本月收益", value: "83,345.73" },
    ],
    sectionTitle: "项目收益",
    toolbar: ["筛选订单", "一键打码", "导出"],
    items: defaultItems,
    nav: ["首页", "项目", "收益", "团队", "我的"],
    activeNav: 2,
  },
};

export function cloneProject(project: SimulatorProject): SimulatorProject {
  return structuredClone(project);
}

export function getActiveDevice(project: SimulatorProject): DevicePreset {
  if (project.deviceId === "custom") return project.customDevice;
  return DEVICE_PRESETS.find((device) => device.id === project.deviceId) ?? DEVICE_PRESETS[1];
}

export function createItem(): ProfitItem {
  return {
    id: `project-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: "新项目",
    status: "进行中",
    category: "项目类型｜业务名称",
    date: new Date().toISOString().slice(0, 10),
    amount: "+0.00",
    bonus: "我的收益",
    footer: "最新结算日：待结算",
    image: "assets/project-play.png",
  };
}

export function parseProject(value: unknown): SimulatorProject {
  if (!value || typeof value !== "object") throw new Error("文件内容不是有效方案");
  const input = value as Partial<SimulatorProject>;
  if (input.version !== 1 || !input.page || !input.statusBar || !input.theme) {
    throw new Error("暂不支持这个方案版本");
  }

  const merged = {
    ...cloneProject(DEFAULT_PROJECT),
    ...input,
    statusBar: { ...DEFAULT_PROJECT.statusBar, ...input.statusBar },
    theme: { ...DEFAULT_PROJECT.theme, ...input.theme },
    customDevice: { ...DEFAULT_PROJECT.customDevice, ...input.customDevice },
    page: { ...DEFAULT_PROJECT.page, ...input.page },
  } as SimulatorProject;

  if (!Array.isArray(merged.page.items)) throw new Error("项目列表格式错误");
  merged.page.items = merged.page.items.map((item, index) => {
    const legacyDefault = item.image === "assets/project-default.png" || item.image === "/assets/project-default.png";
    if (!legacyDefault) return item;
    return {
      ...item,
      image: index === 2 ? "assets/project-green.png" : "assets/project-play.png",
    };
  });
  return merged;
}
