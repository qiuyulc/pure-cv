import { useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import AppDialogs, { type Notice, type PendingAction } from "./components/AppDialogs";
import AppHeader from "./components/AppHeader";
import EditorDrawer from "./components/EditorDrawer";
import ResumePreview from "./components/ResumePreview";
import SettingsDialog from "./components/SettingsDialog";
import TemplateToolbar from "./components/TemplateToolbar";
import { createBlankResume } from "./data";
import { loadResume, parseResume, saveResume } from "./storage";
import { templates } from "./templates/config";
import { createTemplateRules } from "./templates/rules";
import type { Resume, SectionId } from "./types";
import UserGuide from "./components/UserGuide";
import { loadWorkspaceLayout, saveWorkspaceLayout } from "./workspaceSettings";

export default function App() {
  const [resume, setResume] = useState<Resume>(loadResume);
  const [active, setActive] = useState<SectionId>("profile");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [rulesDialogOpen, setRulesDialogOpen] = useState(false);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [guideStep, setGuideStep] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [workspaceLayout, setWorkspaceLayout] = useState(loadWorkspaceLayout);
  const [editTarget, setEditTarget] = useState<{ section: SectionId; itemId?: string; request: number } | null>(null);

  useEffect(() => {
    try {
      saveResume(resume);
    } catch {
      showNotice("浏览器未能保存草稿，请导出 JSON 备份。", true);
    }
  }, [resume]);

  useEffect(() => {
    saveWorkspaceLayout(workspaceLayout);
  }, [workspaceLayout]);

  useLayoutEffect(() => {
    if (!editTarget || active !== editTarget.section) return;
    const pane = document.querySelector<HTMLElement>(".editor-pane");
    if (!pane) return;
    const key = `${editTarget.section}:${editTarget.itemId}`;
    const item = editTarget.itemId
      ? Array.from(pane.querySelectorAll<HTMLElement>("[data-editor-item]")).find((element) => element.dataset.editorItem === key)
      : null;
    pane.scrollTop = item
      ? pane.scrollTop + item.getBoundingClientRect().top - pane.getBoundingClientRect().top - 20
      : 0;
  }, [active, editTarget]);

  function openEditor(section: SectionId, itemId?: string) {
    setDrawerOpen(true);
    setActive(section);
    setEditTarget((current) => ({ section, itemId, request: (current?.request || 0) + 1 }));
  }

  function changeSection(section: SectionId) {
    setActive(section);
    setEditTarget(null);
  }

  function showNotice(text: string, error = false) {
    setNotice({ id: crypto.randomUUID(), text, error });
  }

  function downloadFile(content: string, filename: string) {
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadJson() {
    downloadFile(JSON.stringify(resume, null, 2), (resume.profile.name.trim() || "我的简历") + "-简历数据.json");
    showNotice("JSON 数据已导出。");
  }

  function downloadRules() {
    downloadFile(JSON.stringify(createTemplateRules(resume.template), null, 2), `pure-cv-${resume.template}-规则.json`);
    setRulesDialogOpen(false);
    showNotice(`${templates[resume.template].label}规则已下载。`);
  }

  function confirmExportPdf() {
    flushSync(() => setPdfDialogOpen(false));
    window.print();
  }

  async function importJson(file?: File) {
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("文件超过 5 MB，无法导入。");
      setPendingAction({ type: "import", resume: parseResume(JSON.parse(await file.text())) });
    } catch (error) {
      showNotice(error instanceof Error ? error.message : "导入失败，请检查文件。", true);
    }
  }

  function confirmPendingAction() {
    if (!pendingAction) return;
    setResume(pendingAction.type === "new" ? createBlankResume() : pendingAction.resume);
    setActive("profile");
    showNotice(pendingAction.type === "new" ? "已新建空白简历。" : "简历数据已导入。");
    setPendingAction(null);
  }

  function closeGuide() {
    setGuideStep(null);
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".guide-trigger")?.focus());
  }

  return (
    <div className="app-shell" inert={guideStep !== null}>
      <AppHeader
        onGuide={() => { setDrawerOpen(true); setGuideStep(0); }}
        onSettings={() => setSettingsOpen(true)}
        onNew={() => setPendingAction({ type: "new" })}
        onImportFile={importJson}
        onExportJson={downloadJson}
        onExportPdf={() => setPdfDialogOpen(true)}
      />
      <main className={"workspace layout-" + workspaceLayout + " " + (drawerOpen ? "drawer-open" : "drawer-closed")}>
        <aside className="right-pane">
          <TemplateToolbar resume={resume} setResume={setResume} onRulesClick={() => setRulesDialogOpen(true)} />
          <ResumePreview resume={resume} onEdit={openEditor} />
        </aside>
        <EditorDrawer resume={resume} setResume={setResume} active={active} onSectionChange={changeSection}
          selectedItemId={editTarget?.section === active ? editTarget.itemId : undefined}
          open={drawerOpen} setOpen={setDrawerOpen} />
      </main>
      <AppDialogs
        pendingAction={pendingAction}
        onPendingActionOpenChange={(open) => { if (!open) setPendingAction(null); }}
        onConfirmPendingAction={confirmPendingAction}
        rulesOpen={rulesDialogOpen}
        onRulesOpenChange={setRulesDialogOpen}
        onDownloadRules={downloadRules}
        pdfOpen={pdfDialogOpen}
        onPdfOpenChange={setPdfDialogOpen}
        onConfirmExportPdf={confirmExportPdf}
        templateId={resume.template}
        notice={notice}
        onNoticeClose={() => setNotice(null)}
      />
      <UserGuide step={guideStep} onStepChange={setGuideStep} onClose={closeGuide} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen}
        layout={workspaceLayout} onLayoutChange={setWorkspaceLayout} />
    </div>
  );
}
