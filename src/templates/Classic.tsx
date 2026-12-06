import type { Resume } from "../types";
import { ResumeHeader, ResumeSection, visibleSections } from "./ResumeSections";

export default function Classic({ resume }: { resume: Resume }) {
  return (
    <>
      <ResumeHeader resume={resume} showContacts />
      <div className="resume-layout">
        <div className="resume-content">
          {visibleSections(resume).map((section) => <ResumeSection key={section} section={section} resume={resume} />)}
        </div>
      </div>
    </>
  );
}
