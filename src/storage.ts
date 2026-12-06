import { exampleResume } from "./data";
import { profileAdditionalField, resumeVersion, sectionDefinitions, sectionIds } from "./resumeConfig";
import { templateIds } from "./templates/config";
import type { Resume, TemplateId } from "./types";

const STORAGE_KEY = "pure-cv:resume:v1";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateFields(value: unknown, fields: readonly { key: string; label: string }[], path: string): void {
  if (!isObject(value)) throw new Error(`${path} 必须是对象。`);
  for (const field of fields) {
    if (typeof value[field.key] !== "string") throw new Error(`${path}.${field.key}（${field.label}）必须是字符串。`);
  }
}

export function parseResume(value: unknown): Resume {
  if (!isObject(value)) throw new Error("文件内容必须是简历 JSON 对象。");
  if (value.format === "pure-cv-template-rules") throw new Error("这是模板规则文件，请上传按规则生成的简历 JSON。");
  if (value.version !== resumeVersion) throw new Error("文件版本不受支持。");
  if (typeof value.template !== "string" || !templateIds.includes(value.template as TemplateId)) throw new Error("template 不是可用的简历模板 ID。");
  if (typeof value.accent !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value.accent)) throw new Error("accent 必须是 #RRGGBB 颜色值。");

  const profile = sectionDefinitions[0];
  validateFields(value.profile, profile.fields, "profile");
  const additional = (value.profile as Record<string, unknown>)[profileAdditionalField.key];
  if (!Array.isArray(additional)) throw new Error(`profile.${profileAdditionalField.key}（${profileAdditionalField.label}）必须是数组。`);
  const detailIds = new Set<string>();
  additional.forEach((detail, index) => {
    const path = `profile.additional[${index}]`;
    if (!isObject(detail) || typeof detail.id !== "string" || !detail.id || detailIds.has(detail.id)) {
      throw new Error(`${path}.id 必须是非空且不重复的字符串。`);
    }
    detailIds.add(detail.id);
    validateFields(detail, profileAdditionalField.itemFields.filter((field) => field.key !== "id"), path);
  });
  if (typeof value.summary !== "string") throw new Error("summary（个人简介）必须是字符串。");
  for (const section of sectionDefinitions) {
    if (!section.repeatable) continue;
    const entries = value[section.id];
    if (!Array.isArray(entries)) throw new Error(`${section.id}（${section.label}）必须是数组。`);
    const ids = new Set<string>();
    entries.forEach((entry, index) => {
      const path = `${section.id}[${index}]`;
      if (!isObject(entry) || typeof entry.id !== "string" || !entry.id || ids.has(entry.id)) {
        throw new Error(`${path}.id 必须是非空且不重复的字符串。`);
      }
      ids.add(entry.id);
      validateFields(entry, section.fields, path);
    });
  }

  const validSections = new Set(sectionIds);
  const order = value.sectionOrder;
  const hidden = value.hiddenSections;
  if (!Array.isArray(order) || order.length !== sectionIds.length || order[0] !== "profile" ||
      new Set(order).size !== sectionIds.length || !order.every((id) => validSections.has(id))) {
    throw new Error("sectionOrder 必须包含全部模块，且 profile 排在第一位。");
  }
  if (!Array.isArray(hidden) || new Set(hidden).size !== hidden.length ||
      !hidden.every((id) => id !== "profile" && validSections.has(id))) {
    throw new Error("hiddenSections 必须是不重复的有效模块 ID 数组。");
  }
  return value as unknown as Resume;
}

export function loadResume(): Resume {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? parseResume(JSON.parse(saved)) : structuredClone(exampleResume);
  } catch {
    return structuredClone(exampleResume);
  }
}

export function saveResume(resume: Resume): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
}
