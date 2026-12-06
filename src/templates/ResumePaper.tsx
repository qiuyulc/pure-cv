import type { ComponentType, CSSProperties } from "react";
import type { Resume, TemplateId } from "../types";
import Classic from "./Classic";
import { templates } from "./config";
import Sidebar from "./Sidebar";

const renderers: Record<TemplateId, ComponentType<{ resume: Resume }>> = { classic: Classic, sidebar: Sidebar };

export default function ResumePaper({ resume }: { resume: Resume }) {
  const Renderer = renderers[resume.template];
  return (
    <article className={"resume-paper " + templates[resume.template].className} style={{ "--accent": resume.accent } as CSSProperties}>
      <Renderer resume={resume} />
    </article>
  );
}
