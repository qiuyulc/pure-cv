import { exampleResume } from "../data";
import { profileAdditionalField, resumeVersion, sectionDefinitions, sectionIds } from "../resumeConfig";
import type { TemplateId } from "../types";
import { templates } from "./config";

export function createTemplateRules(id: TemplateId) {
  const template = templates[id];
  return {
    format: "pure-cv-template-rules",
    ruleVersion: 1,
    template: { id: template.id, label: template.label, description: template.description },
    instructions: [
      "请根据 example 生成一个可上传的简历 JSON 对象，只输出 JSON，不要 Markdown 代码块。",
      "顶层 version 必须为 1，template 必须与本规则的 template.id 相同。",
      "所有字段都必须存在；没有内容时使用空字符串或空数组，不要填 null。",
      "重复模块中的每个条目都需要唯一的非空 id。",
      "profile.additional 必须存在；没有其他资料时写空数组 []，有资料时每项包含唯一 id、资料名称 label 和资料内容 value。",
      "经历、教育和项目的 start/end 可填写 YYYY.MM；end 也可填写“至今”。",
      "sectionOrder 要包含全部模块且 profile 排在第一位；hiddenSections 可列出不显示的模块。",
      "文本首尾及连续空格会被保留，不要替用户清理用于排版的空格。",
      "富文本字段可以使用普通文本和换行，或仅使用 p、br、b、strong、i、em、u、ul、ol、li 标签。",
      "没有一页内放下的限制；内容超出 A4 时预览和打印都会自动续页。",
      ...template.guidance,
    ],
    structure: {
      version: resumeVersion,
      template: template.id,
      accent: "#RRGGBB 颜色值",
      sectionOrder: sectionIds,
      hiddenSections: "sectionOrder 中除 profile 外的模块 ID 数组",
      sections: sectionDefinitions.map((section) => ({
        id: section.id,
        label: section.label,
        repeatable: section.repeatable,
        fields: section.id === "profile" ? [...section.fields, profileAdditionalField] : section.fields,
      })),
    },
    example: { ...exampleResume, template: id },
  };
}
