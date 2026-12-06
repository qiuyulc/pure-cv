import { sectionLabels } from "../resumeConfig";
import { hasRichText, richTextHtml } from "../richText";
import type { Resume } from "../types";
import { contactValues, ResumeHeader, ResumeSection, visibleSections } from "./ResumeSections";

export default function Sidebar({ resume }: { resume: Resume }) {
  const contacts = contactValues(resume.profile);
  return (
    <>
      <ResumeHeader resume={resume} />
      <div className="resume-layout">
        <aside className="resume-aside">
          {contacts.length > 0 && (
            <div className="resume-aside-block">
              <h2>联系方式</h2>
              {contacts.map((contact, index) => <span key={index}>{contact}</span>)}
            </div>
          )}
          {!resume.hiddenSections.includes("summary") && hasRichText(resume.summary) && (
            <div className="resume-aside-block">
              <h2>{sectionLabels.summary}</h2>
              <div className="resume-rich" dangerouslySetInnerHTML={{ __html: richTextHtml(resume.summary) }} />
            </div>
          )}
        </aside>
        <div className="resume-content">
          {visibleSections(resume).filter((section) => section !== "summary").map((section) =>
            <ResumeSection key={section} section={section} resume={resume} />)}
        </div>
      </div>
    </>
  );
}
