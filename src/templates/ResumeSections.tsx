import { sectionLabels } from "../resumeConfig";
import { hasRichText, richTextHtml } from "../richText";
import type { Profile, Resume, SectionId } from "../types";

export function contactValues(profile: Profile) {
  return [
    profile.phone, profile.email, profile.location, profile.website,
    ...profile.additional.filter((detail) => detail.value).map((detail) => detail.label ? `${detail.label}：${detail.value}` : detail.value),
  ].filter(Boolean);
}

export function visibleSections(resume: Resume) {
  return resume.sectionOrder.filter((id) => id !== "profile" && !resume.hiddenSections.includes(id));
}

export function ResumeHeader({ resume, showContacts }: { resume: Resume; showContacts?: boolean }) {
  const contacts = showContacts ? contactValues(resume.profile) : [];
  return (
    <header className="resume-header" data-edit-section="profile" role="button" tabIndex={0} title="编辑基本信息">
      <div className="resume-identity">
        <h1>{resume.profile.name || "你的姓名"}</h1>
        <p className="resume-title">{resume.profile.title || "目标职位"}</p>
      </div>
      {contacts.length > 0 && (
        <div className="resume-contacts">{contacts.map((contact, index) => <span key={index}>{contact}</span>)}</div>
      )}
    </header>
  );
}

function PreviewEntry({
  id, heading, subtitle, dates, description, link,
}: {
  id: string;
  heading: string;
  subtitle?: string;
  dates?: string;
  description?: string;
  link?: string;
}) {
  if (!heading && !subtitle && !hasRichText(description || "")) return null;
  return (
    <div className="resume-entry" data-page-item={id} role="button" tabIndex={0} title="编辑此条目">
      <div className="resume-entry-head">
        <strong>{heading || subtitle}</strong>
        {dates && <span>{dates}</span>}
      </div>
      {subtitle && <div className="resume-entry-subtitle">{subtitle}</div>}
      {hasRichText(description || "") && <div className="resume-entry-description resume-rich" dangerouslySetInnerHTML={{ __html: richTextHtml(description || "") }} />}
      {link && <div className="resume-entry-link">{link}</div>}
    </div>
  );
}

function dateRange(start: string, end: string) {
  return [start, end].filter(Boolean).join(" - ");
}

export function ResumeSection({ section, resume }: { section: SectionId; resume: Resume }) {
  if (section === "profile") return null;
  if (section === "summary") {
    if (!hasRichText(resume.summary)) return null;
    return (
      <section className="resume-section resume-summary" data-edit-section="summary">
        <h2 role="button" tabIndex={0} title="编辑个人简介">{sectionLabels.summary}</h2>
        <div className="resume-rich" dangerouslySetInnerHTML={{ __html: richTextHtml(resume.summary) }} />
      </section>
    );
  }
  const hasContent = {
    experience: resume.experience.some((item) => item.company || item.role || hasRichText(item.description)),
    education: resume.education.some((item) => item.school || item.degree || item.major || hasRichText(item.description)),
    projects: resume.projects.some((item) => item.name || item.role || hasRichText(item.description)),
    skills: resume.skills.some((item) => item.name || item.items),
  }[section];
  if (!hasContent) return null;
  return (
    <section className="resume-section" data-edit-section={section}>
      <h2 role="button" tabIndex={0} title={`编辑${sectionLabels[section]}`}>{sectionLabels[section]}</h2>
      {section === "experience" && resume.experience.map((item) => (
        <PreviewEntry key={item.id} id={section + ":" + item.id} heading={item.company} subtitle={item.role} dates={dateRange(item.start, item.end)} description={item.description} />
      ))}
      {section === "education" && resume.education.map((item) => (
        <PreviewEntry key={item.id} id={section + ":" + item.id} heading={item.school} subtitle={[item.degree, item.major].filter(Boolean).join(" · ")} dates={dateRange(item.start, item.end)} description={item.description} />
      ))}
      {section === "projects" && resume.projects.map((item) => (
        <PreviewEntry key={item.id} id={section + ":" + item.id} heading={item.name} subtitle={item.role} dates={dateRange(item.start, item.end)} description={item.description} link={item.link} />
      ))}
      {section === "skills" && resume.skills.map((item) => (
        <div className="resume-skill" key={item.id} data-page-item={section + ":" + item.id} role="button" tabIndex={0} title="编辑此条目">
          <strong>{item.name}</strong>
          <span>{item.items}</span>
        </div>
      ))}
    </section>
  );
}
