export type SectionId = "profile" | "summary" | "experience" | "education" | "projects" | "skills";
export type TemplateId = "classic" | "sidebar";

export interface Profile {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  additional: ProfileDetail[];
}

export interface ProfileDetail {
  id: string;
  label: string;
  value: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  start: string;
  end: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  start: string;
  end: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  role: string;
  start: string;
  end: string;
  link: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string;
}

export interface Resume {
  version: 1;
  template: TemplateId;
  accent: string;
  profile: Profile;
  summary: string;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: SkillGroup[];
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
}
