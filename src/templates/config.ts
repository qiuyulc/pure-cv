import type { TemplateId } from "../types";

type TemplateDefinition = {
  id: TemplateId;
  label: string;
  className: string;
  description: string;
  guidance: readonly string[];
};

export const templates: Record<TemplateId, TemplateDefinition> = {
  classic: {
    id: "classic",
    label: "经典单栏",
    className: "template-classic",
    description: "姓名和联系方式位于页首，内容按模块顺序从上到下排列。",
    guidance: ["个人简介和各经历模块按 sectionOrder 排列。", "内容超出 A4 时继续排到下一页，不限制条目数量。"],
  },
  sidebar: {
    id: "sidebar",
    label: "简洁双栏",
    className: "template-sidebar",
    description: "姓名位于页首，联系方式和个人简介位于左侧，经历模块位于右侧。",
    guidance: ["个人简介固定显示在侧栏；其他模块按 sectionOrder 排列。", "内容超出 A4 时继续排到下一页，不限制条目数量。"],
  },
};

export const templateList = Object.values(templates);
export const templateIds = templateList.map((template) => template.id);
