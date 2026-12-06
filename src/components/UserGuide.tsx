import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

const steps = [
  {
    target: "editor-tabs",
    title: "填写简历内容",
    description: "切换模块填写资料和经历；条目可以新增，模块可拖动调整顺序。",
  },
  {
    target: "template-controls",
    title: "选择模板并查看预览",
    description: "切换单栏或双栏模板、调整主题色。预览会实时更新，内容超出时自动续页。",
  },
  {
    target: "header-actions",
    title: "导入与导出",
    description: "可以导出 JSON 备份，或导出 PDF。下载模板规则生成 JSON 后，也能从这里导入。",
  },
] as const;

type GuidePosition = {
  left: number;
  top: number;
  width: number;
  height: number;
  cardLeft: number;
  cardTop: number;
};

export default function UserGuide({ step, onStepChange, onClose }: {
  step: number | null;
  onStepChange: (step: number) => void;
  onClose: () => void;
}) {
  const [position, setPosition] = useState<GuidePosition | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (step === null) return;
    const target = document.querySelector<HTMLElement>(`[data-guide="${steps[step].target}"]`);
    if (!target) return;

    function update() {
      const bounds = target!.getBoundingClientRect();
      const padding = 5;
      const cardWidth = Math.min(320, window.innerWidth - 32);
      const cardHeight = cardRef.current?.offsetHeight || 210;
      const below = bounds.bottom + 15;
      const above = bounds.top - cardHeight - 15;
      setPosition({
        left: Math.max(0, bounds.left - padding),
        top: Math.max(0, bounds.top - padding),
        width: Math.min(window.innerWidth - bounds.left + padding, bounds.width + padding * 2),
        height: Math.min(window.innerHeight - bounds.top + padding, bounds.height + padding * 2),
        cardLeft: Math.max(16, Math.min(window.innerWidth - cardWidth - 16, bounds.left + bounds.width / 2 - cardWidth / 2)),
        cardTop: below + cardHeight + 16 <= window.innerHeight ? below : Math.max(16, above),
      });
    }

    const observer = new ResizeObserver(update);
    observer.observe(target);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    update();
    const frame = requestAnimationFrame(update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      cancelAnimationFrame(frame);
    };
  }, [step]);

  useEffect(() => {
    if (step === null) return;
    const activeStep = step;
    const frame = requestAnimationFrame(() => cardRef.current?.focus());
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && activeStep < steps.length - 1) onStepChange(activeStep + 1);
      if (event.key === "ArrowLeft" && activeStep > 0) onStepChange(activeStep - 1);
      if (event.key !== "Tab" || !cardRef.current) return;
      const buttons = [...cardRef.current.querySelectorAll<HTMLButtonElement>("button")];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [step, onStepChange, onClose]);

  if (step === null || !position) return null;
  const current = steps[step];
  return createPortal(
    <>
      <div className="guide-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="guide-spotlight" style={{ left: position.left, top: position.top, width: position.width, height: position.height }} aria-hidden="true" />
      <section ref={cardRef} className="guide-card" role="dialog" aria-modal="true" aria-labelledby="guide-title"
        aria-describedby="guide-description" tabIndex={-1} style={{ left: position.cardLeft, top: position.cardTop }}>
        <div className="guide-card-top">
          <span>使用导引 {step + 1} / {steps.length}</span>
          <button type="button" onClick={onClose} aria-label="关闭导引" title="关闭导引"><X size={16} /></button>
        </div>
        <h2 id="guide-title">{current.title}</h2>
        <p id="guide-description">{current.description}</p>
        <div className="guide-progress" aria-hidden="true">
          {steps.map((item, index) => <span key={item.target} className={index <= step ? "active" : ""} />)}
        </div>
        <div className="guide-actions">
          {step > 0 && <button type="button" className="guide-back" onClick={() => onStepChange(step - 1)}><ArrowLeft size={15} /> 上一步</button>}
          <button type="button" className="guide-next" onClick={() => step === steps.length - 1 ? onClose() : onStepChange(step + 1)}>
            {step === steps.length - 1 ? "完成" : "下一步"}{step < steps.length - 1 && <ArrowRight size={15} />}
          </button>
        </div>
      </section>
    </>,
    document.body,
  );
}
