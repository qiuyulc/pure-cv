import { useLayoutEffect, useRef, useState, type Dispatch, type PointerEvent as ReactPointerEvent, type SetStateAction } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Switch from "@radix-ui/react-switch";
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, GripVertical } from "lucide-react";
import { sectionIds, sectionLabels } from "../resumeConfig";
import type { Resume, SectionId } from "../types";
import EditorForm from "./EditorForm";

type DropPosition = { target: SectionId; side: "before" | "after" };

export default function EditorDrawer({ resume, setResume, active, onSectionChange, selectedItemId, open, setOpen }: {
  resume: Resume;
  setResume: Dispatch<SetStateAction<Resume>>;
  active: SectionId;
  onSectionChange: (section: SectionId) => void;
  selectedItemId?: string;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const [dragSource, setDragSource] = useState<SectionId | null>(null);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const [dropPosition, setDropPosition] = useState<DropPosition | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const dragPreviewRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ section: SectionId; pointerId: number } | null>(null);

  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const selected = tabs?.querySelector<HTMLElement>(".drawer-tab-item.is-active");
    if (!tabs || !selected) return;
    const viewport = tabs.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    if (item.left < viewport.left) tabs.scrollLeft -= viewport.left - item.left;
    else if (item.right > viewport.right) tabs.scrollLeft += item.right - viewport.right;
  }, [active, open]);

  function moveSection(id: SectionId, direction: -1 | 1) {
    setResume((current) => {
      const next = [...current.sectionOrder];
      const index = next.indexOf(id);
      const other = index + direction;
      if (other < 1 || other >= next.length) return current;
      [next[index], next[other]] = [next[other], next[index]];
      return { ...current, sectionOrder: next };
    });
  }

  function moveSectionTo(source: SectionId, target: SectionId, side: "before" | "after") {
    if (source === "profile" || target === "profile" || source === target) return;
    setResume((current) => {
      const next = [...current.sectionOrder];
      const sourceIndex = next.indexOf(source);
      const targetIndex = next.indexOf(target);
      if (sourceIndex < 1 || targetIndex < 1) return current;
      const insertionIndex = targetIndex + (side === "after" ? 1 : 0) - (sourceIndex < targetIndex ? 1 : 0);
      if (insertionIndex === sourceIndex) return current;
      next.splice(sourceIndex, 1);
      next.splice(insertionIndex, 0, source);
      return { ...current, sectionOrder: next };
    });
  }

  function positionAtPointer(event: ReactPointerEvent<HTMLButtonElement>): DropPosition | null {
    const element = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-section-id]");
    const section = element?.dataset.sectionId;
    if (!element || !sectionIds.some((id) => id === section && id !== "profile")) return null;
    const source = dragRef.current?.section;
    if (!source || source === section) return null;
    const bounds = element.getBoundingClientRect();
    const side = event.clientX < bounds.left + bounds.width / 2 ? "before" : "after";
    const sourceIndex = resume.sectionOrder.indexOf(source);
    const targetIndex = resume.sectionOrder.indexOf(section as SectionId);
    const insertionIndex = targetIndex + (side === "after" ? 1 : 0) - (sourceIndex < targetIndex ? 1 : 0);
    return insertionIndex === sourceIndex ? null : { target: section as SectionId, side };
  }

  function startSectionDrag(section: SectionId, event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { section, pointerId: event.pointerId };
    setDragSource(section);
    setDragPoint({ x: event.clientX, y: event.clientY });
    setDropPosition(null);
  }

  function updateSectionDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    if (dragPreviewRef.current) {
      dragPreviewRef.current.style.left = event.clientX + 14 + "px";
      dragPreviewRef.current.style.top = event.clientY + 14 + "px";
    }
    const tabs = tabsRef.current;
    if (tabs) {
      const bounds = tabs.getBoundingClientRect();
      if (event.clientX < bounds.left + 30) tabs.scrollLeft -= 12;
      if (event.clientX > bounds.right - 30) tabs.scrollLeft += 12;
    }
    const position = positionAtPointer(event);
    setDropPosition((current) => current?.target === position?.target && current?.side === position?.side ? current : position);
  }

  function finishSectionDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const dragging = dragRef.current;
    if (!dragging || dragging.pointerId !== event.pointerId) return;
    const position = positionAtPointer(event);
    if (position) moveSectionTo(dragging.section, position.target, position.side);
    dragRef.current = null;
    setDragSource(null);
    setDragPoint(null);
    setDropPosition(null);
  }

  function cancelSectionDrag() {
    dragRef.current = null;
    setDragSource(null);
    setDragPoint(null);
    setDropPosition(null);
  }

  function toggleSection(id: SectionId) {
    if (id === "profile") return;
    setResume((current) => ({
      ...current,
      hiddenSections: current.hiddenSections.includes(id)
        ? current.hiddenSections.filter((section) => section !== id)
        : [...current.hiddenSections, id],
    }));
  }

  return (
    <div className="drawer-shell">
      <button type="button" className="drawer-handle" onClick={() => setOpen((current) => !current)} aria-expanded={open} aria-controls="resume-editor">
        <span className="drawer-handle-stacked">{open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}</span>
        <span className="drawer-handle-side">{open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}</span>
        <span>{open ? "收起编辑区" : "编辑简历"}</span>
      </button>
      <Tabs.Root id="resume-editor" className="editor-drawer" value={active} onValueChange={(value) => onSectionChange(value as SectionId)}>
        <div className="drawer-top">
          <div className="drawer-title"><span className="eyebrow">工作区</span><strong>简历内容</strong></div>
          <Tabs.List ref={tabsRef} className="drawer-tabs" aria-label="简历模块" data-guide="editor-tabs">
            {resume.sectionOrder.map((section) => (
              <div
                key={section}
                className={"drawer-tab-item" + (active === section ? " is-active" : "") + (dragSource === section ? " is-dragging" : "") + (dropPosition?.target === section ? " is-drop-target" : "")}
                data-section-id={section}
                data-drop-side={dropPosition?.target === section ? dropPosition.side : undefined}
                role="presentation"
              >
                {section !== "profile" && (
                  <button
                    type="button"
                    className="tab-drag-handle"
                    title="拖动调整模块顺序"
                    aria-label={"拖动调整" + sectionLabels[section] + "顺序，或用左右方向键移动"}
                    onPointerDown={(event) => startSectionDrag(section, event)}
                    onPointerMove={updateSectionDrag}
                    onPointerUp={finishSectionDrag}
                    onPointerCancel={cancelSectionDrag}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                        event.preventDefault();
                        moveSection(section, event.key === "ArrowLeft" ? -1 : 1);
                      }
                    }}
                  >
                    <GripVertical size={14} />
                  </button>
                )}
                <Tabs.Trigger value={section} className="drawer-tab">{sectionLabels[section]}</Tabs.Trigger>
                {section !== "profile" && (
                  <Switch.Root
                    className="visibility-switch tab-switch"
                    checked={!resume.hiddenSections.includes(section)}
                    onCheckedChange={() => toggleSection(section)}
                    aria-label={"在简历中显示" + sectionLabels[section]}
                    title={resume.hiddenSections.includes(section) ? "显示模块" : "隐藏模块"}
                  >
                    <Switch.Thumb className="visibility-thumb" />
                  </Switch.Root>
                )}
              </div>
            ))}
          </Tabs.List>
          {dragSource && dragPoint && (
            <div ref={dragPreviewRef} className="tab-drag-preview" style={{ left: dragPoint.x + 14, top: dragPoint.y + 14 }} aria-hidden="true">
              <GripVertical size={14} />{sectionLabels[dragSource]}
            </div>
          )}
          <span className="drawer-save"><Check size={14} /> 自动保存</span>
        </div>
        <EditorForm resume={resume} setResume={setResume} active={active} selectedItemId={selectedItemId} />
      </Tabs.Root>
    </div>
  );
}
