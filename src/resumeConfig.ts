import type { SectionId } from "./types";

export const resumeVersion = 1 as const;

export const profileAdditionalField = {
  key: "additional",
  label: "其他资料",
  kind: "array",
  emptyValue: [],
  itemFields: [
    { key: "id", label: "唯一且非空的 ID" },
    { key: "label", label: "资料名称" },
    { key: "value", label: "资料内容" },
  ],
} as const;

type FieldDefinition = { key: string; label: string; kind: "text" | "month" | "richText"; placeholder?: string; wide?: boolean };
type SectionDefinition = { id: SectionId; label: string; repeatable: boolean; titleKey?: string; fields: readonly FieldDefinition[] };

export const sectionDefinitions = [
  {
    id: "profile", label: "基本信息", repeatable: false,
    fields: [
      { key: "name", label: "姓名", kind: "text", placeholder: "你的姓名" },
      { key: "title", label: "目标职位", kind: "text", placeholder: "例如：前端开发工程师" },
      { key: "phone", label: "手机号", kind: "text", placeholder: "手机号" },
      { key: "email", label: "电子邮箱", kind: "text", placeholder: "name@example.com" },
      { key: "location", label: "所在城市", kind: "text", placeholder: "例如：上海" },
      { key: "website", label: "个人链接", kind: "text", placeholder: "作品集或 GitHub 地址" },
    ],
  },
  { id: "summary", label: "个人简介", repeatable: false, fields: [{ key: "summary", label: "简要介绍", kind: "richText", placeholder: "介绍你的经验、优势和求职方向" }] },
  {
    id: "experience", label: "工作经历", repeatable: true, titleKey: "company",
    fields: [
      { key: "company", label: "公司名称", kind: "text", placeholder: "公司名称" },
      { key: "role", label: "担任职位", kind: "text", placeholder: "职位名称" },
      { key: "start", label: "开始时间", kind: "month", placeholder: "2022.07" },
      { key: "end", label: "结束时间", kind: "month", placeholder: "至今" },
      { key: "description", label: "工作内容与成果", kind: "richText", placeholder: "描述职责与成果" },
    ],
  },
  {
    id: "education", label: "教育背景", repeatable: true, titleKey: "school",
    fields: [
      { key: "school", label: "学校名称", kind: "text", placeholder: "学校名称" },
      { key: "degree", label: "学历", kind: "text", placeholder: "本科 / 硕士" },
      { key: "major", label: "专业", kind: "text", placeholder: "所学专业" },
      { key: "start", label: "开始时间", kind: "month", placeholder: "2018.09" },
      { key: "end", label: "结束时间", kind: "month", placeholder: "2022.06" },
      { key: "description", label: "补充说明", kind: "richText", placeholder: "课程、荣誉或其他补充信息" },
    ],
  },
  {
    id: "projects", label: "项目经验", repeatable: true, titleKey: "name",
    fields: [
      { key: "name", label: "项目名称", kind: "text", placeholder: "项目名称" },
      { key: "role", label: "担任角色", kind: "text", placeholder: "例如：前端负责人" },
      { key: "start", label: "开始时间", kind: "month", placeholder: "2023.03" },
      { key: "end", label: "结束时间", kind: "month", placeholder: "2024.05" },
      { key: "link", label: "项目链接", kind: "text", placeholder: "可选", wide: true },
      { key: "description", label: "项目描述与成果", kind: "richText", placeholder: "描述项目工作与成果" },
    ],
  },
  {
    id: "skills", label: "专业技能", repeatable: true, titleKey: "name",
    fields: [
      { key: "name", label: "技能分类", kind: "text", placeholder: "例如：开发技术" },
      { key: "items", label: "技能内容", kind: "text", placeholder: "用顿号或逗号分隔" },
    ],
  },
] as const satisfies readonly SectionDefinition[];

export const sectionIds = sectionDefinitions.map((section) => section.id);
export const sectionLabels = Object.fromEntries(sectionDefinitions.map((section) => [section.id, section.label])) as Record<SectionId, string>;
export function getSectionDefinition(id: SectionId): SectionDefinition {
  return sectionDefinitions.find((section) => section.id === id)!;
}
