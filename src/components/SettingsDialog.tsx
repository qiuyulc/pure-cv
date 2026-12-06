import * as Dialog from "@radix-ui/react-dialog";
import { Columns2, Rows2, X } from "lucide-react";
import type { WorkspaceLayout } from "../workspaceSettings";

const layouts = [
  { value: "stacked", label: "上下布局", icon: Rows2 },
  { value: "side", label: "左右布局", icon: Columns2 },
] as const;

export default function SettingsDialog({ open, onOpenChange, layout, onLayoutChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  layout: WorkspaceLayout;
  onLayoutChange: (layout: WorkspaceLayout) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="confirm-dialog settings-dialog">
          <div className="settings-dialog-header">
            <Dialog.Title>设置</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" className="settings-close" aria-label="关闭设置"><X size={17} /></button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">调整编辑器的工作区布局。</Dialog.Description>
          <fieldset className="settings-group">
            <legend>操作布局</legend>
            <div className="settings-layout-options">
              {layouts.map(({ value, label, icon: Icon }) => (
                <label key={value}>
                  <input type="radio" name="workspace-layout" value={value}
                    checked={layout === value} onChange={() => onLayoutChange(value)} />
                  <span><Icon size={20} /><strong>{label}</strong></span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="settings-mobile-note">窄屏幕自动使用上下布局。</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
