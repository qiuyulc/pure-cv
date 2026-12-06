import type { Dispatch, SetStateAction } from "react";
import { FileCode2, LayoutTemplate } from "lucide-react";
import { accents } from "../data";
import { templateList } from "../templates/config";
import type { Resume } from "../types";

export default function TemplateToolbar({ resume, setResume, onRulesClick }: {
  resume: Resume;
  setResume: Dispatch<SetStateAction<Resume>>;
  onRulesClick: () => void;
}) {
  return (
    <div className="template-toolbar">
      <div className="template-heading"><LayoutTemplate size={17} /><span>简历模板</span></div>
      <div className="template-controls" data-guide="template-controls">
        <fieldset className="template-segment">
          <legend className="sr-only">选择简历模板</legend>
          {templateList.map((template) => (
            <label key={template.id}>
              <input
                type="radio"
                name="resume-template"
                value={template.id}
                checked={resume.template === template.id}
                onChange={() => setResume((current) => ({ ...current, template: template.id }))}
              />
              <span>{template.label}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="template-rule-button" onClick={onRulesClick} title="了解并下载当前模板规则">
          <FileCode2 size={15} /><span>下载规则</span>
        </button>
        <div className="accent-swatches" role="group" aria-label="主题色">
          {accents.map((accent) => (
            <button
              type="button"
              key={accent.value}
              className={"accent-swatch " + (resume.accent === accent.value ? "chosen" : "")}
              style={{ backgroundColor: accent.value }}
              title={accent.label}
              aria-label={accent.label}
              aria-pressed={resume.accent === accent.value}
              onClick={() => setResume((current) => ({ ...current, accent: accent.value }))}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
