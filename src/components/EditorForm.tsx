import type { Dispatch, SetStateAction } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import RichTextField from "./RichTextField";
import { getSectionDefinition, sectionLabels } from "../resumeConfig";
import type { Education, Experience, Profile, ProfileDetail, Project, Resume, SectionId, SkillGroup } from "../types";
import { Field, MonthField } from "./FormFields";
import IconButton from "./IconButton";

type RepeatSection = "experience" | "education" | "projects" | "skills";
type Item = Experience | Education | Project | SkillGroup;

function itemTitle(section: RepeatSection, item: Item, index: number) {
  const definition = getSectionDefinition(section);
  return (item as unknown as Record<string, string>)[definition.titleKey!] || definition.label + " " + (index + 1);
}

export default function EditorForm({ resume, setResume, active, selectedItemId }: {
  resume: Resume;
  setResume: Dispatch<SetStateAction<Resume>>;
  active: SectionId;
  selectedItemId?: string;
}) {
  function updateProfile(field: keyof Omit<Profile, "additional">, value: string) {
    setResume((current) => ({ ...current, profile: { ...current.profile, [field]: value } }));
  }

  function addProfileDetail() {
    const detail: ProfileDetail = { id: crypto.randomUUID(), label: "", value: "" };
    setResume((current) => ({ ...current, profile: { ...current.profile, additional: [...current.profile.additional, detail] } }));
  }

  function updateProfileDetail(id: string, field: "label" | "value", value: string) {
    setResume((current) => ({ ...current, profile: {
      ...current.profile,
      additional: current.profile.additional.map((detail) => detail.id === id ? { ...detail, [field]: value } : detail),
    } }));
  }

  function removeProfileDetail(id: string) {
    setResume((current) => ({ ...current, profile: {
      ...current.profile,
      additional: current.profile.additional.filter((detail) => detail.id !== id),
    } }));
  }

  function updateItem(section: RepeatSection, id: string, field: string, value: string) {
    setResume((current) => ({
      ...current,
      [section]: current[section].map((item) => item.id === id ? { ...item, [field]: value } : item),
    }));
  }

  function addItem(section: RepeatSection) {
    const blank = Object.fromEntries(getSectionDefinition(section).fields.map((field) => [field.key, ""])) as unknown as Item;
    blank.id = crypto.randomUUID();
    setResume((current) => ({ ...current, [section]: [...current[section], blank] }));
  }

  function removeItem(section: RepeatSection, id: string) {
    setResume((current) => ({ ...current, [section]: current[section].filter((item) => item.id !== id) }));
  }

  function moveItem(section: RepeatSection, index: number, direction: -1 | 1) {
    setResume((current) => {
      const next = [...current[section]];
      const other = index + direction;
      if (other < 0 || other >= next.length) return current;
      [next[index], next[other]] = [next[other], next[index]];
      return { ...current, [section]: next };
    });
  }

  const activeItems = active === "profile" || active === "summary" ? [] : resume[active];

  return (
    <section className="editor-pane">
      <div className="editor-inner">
        <div className="editor-heading">
          <div>
            <span className="eyebrow">编辑简历</span>
            <h1>{sectionLabels[active]}</h1>
            <p>{active === "profile" ? "填写姓名与联系方式。" : active === "summary" ? "概括经验、优势和求职方向。" : "按实际经历填写，留空的内容不会显示在简历中。"}</p>
          </div>
        </div>

        {active === "profile" ? (
          <div className="form-stack">
            <div className="form-group-title">个人资料</div>
            <div className="field-grid">
              {getSectionDefinition("profile").fields.map((field) => (
                <Field key={field.key} label={field.label} value={resume.profile[field.key as keyof Omit<Profile, "additional">]}
                  onChange={(value) => updateProfile(field.key as keyof Omit<Profile, "additional">, value)} placeholder={field.placeholder} />
              ))}
            </div>
            <div className="form-group-title second-title">其他资料</div>
            <div className="profile-detail-list">
              {resume.profile.additional.map((detail, index) => (
                <div className="profile-detail-row" key={detail.id}>
                  <Field label="资料名称" value={detail.label} placeholder="例如：作品集"
                    onChange={(value) => updateProfileDetail(detail.id, "label", value)} />
                  <Field label="资料内容" value={detail.value} placeholder="填写展示内容"
                    onChange={(value) => updateProfileDetail(detail.id, "value", value)} />
                  <IconButton label={`删除资料 ${detail.label || index + 1}`} onClick={() => removeProfileDetail(detail.id)} className="danger-button"><Trash2 size={15} /></IconButton>
                </div>
              ))}
            </div>
            <button type="button" className="add-item-button" onClick={addProfileDetail}><Plus size={18} /> 新增资料</button>
          </div>
        ) : active === "summary" ? (
          <div className="form-stack">
            {getSectionDefinition("summary").fields.map((field) => (
              <RichTextField key={field.key} label={field.label} value={resume.summary}
                onChange={(value) => setResume((current) => ({ ...current, summary: value }))}
                placeholder={field.placeholder || ""} />
            ))}
          </div>
        ) : (
          <div className="form-stack">
            {activeItems.map((item, index) => (
              <div className={"item-editor" + (selectedItemId === item.id ? " is-preview-selected" : "")}
                key={item.id} data-editor-item={`${active}:${item.id}`}>
                <div className="item-editor-head">
                  <div className="item-editor-title"><GripVertical size={16} /><strong>{itemTitle(active, item, index)}</strong></div>
                  <div className="item-actions">
                    <IconButton label="条目上移" onClick={() => moveItem(active, index, -1)} disabled={index === 0}><ArrowUp size={15} /></IconButton>
                    <IconButton label="条目下移" onClick={() => moveItem(active, index, 1)} disabled={index === activeItems.length - 1}><ArrowDown size={15} /></IconButton>
                    <IconButton label="删除条目" onClick={() => removeItem(active, item.id)} className="danger-button"><Trash2 size={15} /></IconButton>
                  </div>
                </div>
                <div className={"field-grid" + (active === "skills" ? " skill-fields" : "")}>
                  {getSectionDefinition(active).fields.filter((field) => field.kind !== "richText").map((field) =>
                    field.kind === "month" ? (
                      <MonthField key={field.key} label={field.label}
                        value={(item as unknown as Record<string, string>)[field.key]}
                        onChange={(value) => updateItem(active, item.id, field.key, value)}
                        placeholder={field.placeholder} allowCurrent={field.key === "end"} />
                    ) : (
                      <Field key={field.key} label={field.label}
                        value={(item as unknown as Record<string, string>)[field.key]}
                        onChange={(value) => updateItem(active, item.id, field.key, value)}
                        placeholder={field.placeholder} className={field.wide ? "wide-field" : ""} />
                    ))}
                </div>
                {getSectionDefinition(active).fields.filter((field) => field.kind === "richText").map((field) => (
                  <RichTextField key={field.key} label={field.label}
                    value={(item as unknown as Record<string, string>)[field.key]}
                    onChange={(value) => updateItem(active, item.id, field.key, value)}
                    placeholder={field.placeholder || ""} />
                ))}
              </div>
            ))}
            <button type="button" className="add-item-button" onClick={() => addItem(active)}>
              <Plus size={18} /> 新增{sectionLabels[active].replace("背景", "经历")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
