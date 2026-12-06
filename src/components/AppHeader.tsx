import { useRef, type ChangeEvent } from "react";
import { Check, CircleHelp, Download, FileDown, FilePlus2, FileText, Settings2, Upload } from "lucide-react";
import IconButton from "./IconButton";

export default function AppHeader({ onGuide, onSettings, onNew, onImportFile, onExportJson, onExportPdf }: {
  onGuide: () => void;
  onSettings: () => void;
  onNew: () => void;
  onImportFile: (file?: File) => Promise<void>;
  onExportJson: () => void;
  onExportPdf: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    void onImportFile(input.files?.[0]).finally(() => { input.value = ""; });
  }

  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark"><FileText size={21} strokeWidth={2.1} /></span>
        <span>Pure CV</span>
        <span className="brand-divider" />
        <span className="brand-caption">简历编辑器</span>
      </div>
      <div className="header-actions" data-guide="header-actions">
        <span className="save-status"><Check size={14} /> 已自动保存</span>
        <div className="header-separator" />
        <IconButton label="使用导引" className="guide-trigger" onClick={onGuide}><CircleHelp size={18} /></IconButton>
        <IconButton label="设置" onClick={onSettings}><Settings2 size={18} /></IconButton>
        <IconButton label="新建空白简历" onClick={onNew}><FilePlus2 size={18} /></IconButton>
        <IconButton label="导入 JSON" onClick={() => fileInputRef.current?.click()}><Upload size={18} /></IconButton>
        <IconButton label="导出 JSON" onClick={onExportJson}><Download size={18} /></IconButton>
        <button type="button" className="primary-button print-button" onClick={onExportPdf}>
          <FileDown size={17} />
          <span>导出 PDF</span>
        </button>
      </div>
      <input ref={fileInputRef} type="file" accept=".json,application/json" hidden onChange={handleImport} />
    </header>
  );
}
