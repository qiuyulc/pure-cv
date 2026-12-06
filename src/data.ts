import { resumeVersion, sectionIds } from "./resumeConfig";
import type { Resume } from "./types";

export const accents = [
  { label: "墨绿", value: "#246354" },
  { label: "深蓝", value: "#315d82" },
  { label: "砖红", value: "#a34e42" },
  { label: "炭黑", value: "#323b3b" },
];

export const exampleResume: Resume = {
  version: resumeVersion,
  template: "classic",
  accent: "#246354",
  profile: {
    name: "陈明",
    title: "前端开发工程师",
    email: "chenming@example.com",
    phone: "138 0000 0000",
    location: "上海",
    website: "github.com/chenming",
    additional: [],
  },
  summary: "4 年前端开发经验，专注于复杂业务系统和产品体验。熟悉 React、TypeScript 和工程化实践，能够独立推进需求落地并持续改进性能与可维护性。",
  experience: [
    {
      id: "example-work",
      company: "远景科技",
      role: "前端开发工程师",
      start: "2022.07",
      end: "至今",
      description: "负责企业管理平台的核心模块开发与维护，推动组件复用和交互规范统一。\n主导数据看板重构，优化首屏加载和大数据量表格的操作体验。",
    },
  ],
  education: [
    {
      id: "example-education",
      school: "华东理工大学",
      degree: "本科",
      major: "计算机科学与技术",
      start: "2018.09",
      end: "2022.06",
      description: "",
    },
  ],
  projects: [
    {
      id: "example-project",
      name: "企业协作工作台",
      role: "前端负责人",
      start: "2023.03",
      end: "2024.05",
      link: "",
      description: "基于 React 和 TypeScript 搭建可配置工作台，覆盖任务、审批与报表等业务场景。\n设计通用表单和权限控制方案，缩短新模块的交付周期。",
    },
  ],
  skills: [
    { id: "example-skill-1", name: "开发技术", items: "React、TypeScript、JavaScript、HTML、CSS / SCSS" },
    { id: "example-skill-2", name: "工程实践", items: "Vite、组件设计、性能优化、Git、单元测试" },
  ],
  sectionOrder: [...sectionIds],
  hiddenSections: [],
};

export function createBlankResume(): Resume {
  return {
    version: resumeVersion,
    template: "classic",
    accent: "#246354",
    profile: { name: "", title: "", email: "", phone: "", location: "", website: "", additional: [] },
    summary: "",
    experience: [],
    education: [],
    projects: [],
    skills: [],
    sectionOrder: [...sectionIds],
    hiddenSections: [],
  };
}
