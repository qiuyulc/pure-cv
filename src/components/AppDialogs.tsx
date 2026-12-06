import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Toast from "@radix-ui/react-toast";
import { Check, CircleAlert, Download, X } from "lucide-react";
import { templates } from "../templates/config";
import type { Resume, TemplateId } from "../types";

export type PendingAction = { type: "new" } | { type: "import"; resume: Resume };
export type Notice = { id: string; text: string; error: boolean };

export default function AppDialogs({
  pendingAction, onPendingActionOpenChange, onConfirmPendingAction,
  rulesOpen, onRulesOpenChange, onDownloadRules,
  pdfOpen, onPdfOpenChange, onConfirmExportPdf,
  templateId, notice, onNoticeClose,
}: {
  pendingAction: PendingAction | null;
  onPendingActionOpenChange: (open: boolean) => void;
  onConfirmPendingAction: () => void;
  rulesOpen: boolean;
  onRulesOpenChange: (open: boolean) => void;
  onDownloadRules: () => void;
  pdfOpen: boolean;
  onPdfOpenChange: (open: boolean) => void;
  onConfirmExportPdf: () => void;
  templateId: TemplateId;
  notice: Notice | null;
  onNoticeClose: () => void;
}) {
  return (
    <Toast.Provider duration={4500} swipeDirection="right">
      <AlertDialog.Root open={pendingAction !== null} onOpenChange={onPendingActionOpenChange}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="dialog-overlay" />
          <AlertDialog.Content className="confirm-dialog">
            <AlertDialog.Title>覆盖当前简历？</AlertDialog.Title>
            <AlertDialog.Description>
              {pendingAction?.type === "import"
                ? `将按${templates[pendingAction.resume.template].label}模板导入，当前草稿会被覆盖。`
                : "新建空白简历后，当前草稿会被覆盖。"}
            </AlertDialog.Description>
            <div className="confirm-dialog-actions">
              <AlertDialog.Cancel asChild><button type="button" className="dialog-cancel">取消</button></AlertDialog.Cancel>
              <AlertDialog.Action asChild><button type="button" className="dialog-confirm" onClick={onConfirmPendingAction}>确认覆盖</button></AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <AlertDialog.Root open={rulesOpen} onOpenChange={onRulesOpenChange}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="dialog-overlay" />
          <AlertDialog.Content className="confirm-dialog rules-dialog">
            <div className="rules-dialog-template">当前模板 · {templates[templateId].label}</div>
            <AlertDialog.Title>用模板规则生成简历</AlertDialog.Title>
            <AlertDialog.Description>
              这份规则文件会告诉 AI 当前模板需要哪些资料、应该生成什么格式。你可以把它当作写简历的说明书。
            </AlertDialog.Description>
            <ol className="rules-dialog-steps">
              <li>下载规则文件，再把它和你的真实经历一起交给 AI。</li>
              <li>请 AI 按规则生成简历 JSON；也可以参照文件里的示例自己填写。</li>
              <li>点击页面顶部的“导入 JSON”，上传生成的简历文件，继续预览和修改。</li>
            </ol>
            <p className="rules-dialog-note">规则文件只是说明，不能直接作为简历导入。</p>
            <div className="confirm-dialog-actions">
              <AlertDialog.Cancel asChild><button type="button" className="dialog-cancel">取消</button></AlertDialog.Cancel>
              <AlertDialog.Action asChild><button type="button" className="dialog-confirm" onClick={onDownloadRules}><Download size={15} /> 下载规则</button></AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <AlertDialog.Root open={pdfOpen} onOpenChange={onPdfOpenChange}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="dialog-overlay" />
          <AlertDialog.Content className="confirm-dialog">
            <AlertDialog.Title>导出 PDF 前请留意</AlertDialog.Title>
            <AlertDialog.Description>
              PDF 由当前设备和浏览器的打印功能生成，无法保证排版完全正确。如果导出出现问题，请先导出 JSON 数据，再在电脑上的 Google Chrome 或 Microsoft Edge 中导入并重新导出 PDF。
            </AlertDialog.Description>
            <div className="confirm-dialog-actions">
              <AlertDialog.Cancel asChild><button type="button" className="dialog-cancel">取消</button></AlertDialog.Cancel>
              <AlertDialog.Action asChild><button type="button" className="dialog-confirm" onClick={onConfirmExportPdf}>继续导出</button></AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      {notice && (
        <Toast.Root key={notice.id} className={"toast " + (notice.error ? "toast-error" : "")} open onOpenChange={(open) => { if (!open) onNoticeClose(); }}>
          {notice.error ? <CircleAlert size={17} /> : <Check size={17} />}
          <Toast.Description className="toast-message">{notice.text}</Toast.Description>
          <Toast.Close asChild><button type="button" aria-label="关闭提示"><X size={15} /></button></Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport className="toast-viewport" />
    </Toast.Provider>
  );
}
