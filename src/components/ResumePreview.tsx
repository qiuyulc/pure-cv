import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { paginateResume } from "../pagination";
import ResumePaper from "../templates/ResumePaper";
import type { Resume } from "../types";

type PagedPreviewer = import("pagedjs").Previewer;

function stopPreviewer(previewer: PagedPreviewer) {
  previewer.chunker.stop();
  previewer.chunker.pages.forEach((page) => page.removeListeners());
}

function destroyPreviewer(previewer: PagedPreviewer) {
  stopPreviewer(previewer);
  previewer.polisher.destroy();
}

export default function ResumePreview({ resume }: { resume: Resume }) {
  const usePaged = resume.template === "classic";
  const hostRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const renderQueue = useRef<Promise<void>>(Promise.resolve());
  const activePreviewer = useRef<PagedPreviewer | null>(null);
  const [scale, setScale] = useState(1);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const update = () => {
      setScale(Math.min(1, Math.max(0.35, (host.clientWidth - 40) / 794)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(host);
    update();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (usePaged) return;
    if (activePreviewer.current) {
      destroyPreviewer(activePreviewer.current);
      activePreviewer.current = null;
    }
    const paper = sourceRef.current?.querySelector<HTMLElement>(".resume-paper");
    const pages = pagesRef.current;
    if (!paper || !pages) return;
    const update = () => {
      const transform = pages.style.transform;
      pages.style.transform = "none";
      try {
        setPageCount(paginateResume(paper, pages));
      } finally {
        pages.style.transform = transform;
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(paper);
    update();
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && pages.isConnected) update();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [resume, usePaged]);

  useEffect(() => () => {
    if (activePreviewer.current) destroyPreviewer(activePreviewer.current);
    activePreviewer.current = null;
  }, []);

  useEffect(() => {
    if (!usePaged) return;
    const source = sourceRef.current?.querySelector<HTMLElement>(".resume-paper");
    const output = pagesRef.current;
    if (!source || !output) return;
    let cancelled = false;
    let previewer: PagedPreviewer | null = null;
    let worker: HTMLDivElement | null = null;
    const timer = window.setTimeout(() => {
      const task = renderQueue.current.then(async () => {
        try {
          await document.fonts.ready;
          if (cancelled) return;
          const { Previewer } = await import("pagedjs");
          if (cancelled) return;
          worker = document.createElement("div");
          worker.className = "paged-worker is-pending";
          output.appendChild(worker);
          previewer = new Previewer();
          const flow = await previewer.preview(source.cloneNode(true) as HTMLElement, [
            { [window.location.href]: "@page { size: A4; margin: 16mm 17.5mm; }" },
          ], worker);
          stopPreviewer(previewer);
          if (cancelled) {
            worker.remove();
            destroyPreviewer(previewer);
            return;
          }
          const previous = activePreviewer.current;
          worker.classList.remove("is-pending");
          output.replaceChildren(worker);
          activePreviewer.current = previewer;
          setPageCount(flow.total);
          if (previous) destroyPreviewer(previous);
        } catch (error) {
          worker?.remove();
          if (previewer) destroyPreviewer(previewer);
          if (!cancelled) {
            console.error("Paged.js 分页失败，改用内置分页。", error);
            if (activePreviewer.current) destroyPreviewer(activePreviewer.current);
            activePreviewer.current = null;
            setPageCount(paginateResume(source, output));
          }
        }
      });
      renderQueue.current = task.catch(() => {});
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (previewer && previewer !== activePreviewer.current) stopPreviewer(previewer);
    };
  }, [resume, usePaged]);

  return (
    <div className="preview-pane" ref={hostRef}>
      <div className="preview-heading">
        <div>
          <span className="eyebrow">实时预览</span>
          <strong>A4 页面</strong>
        </div>
        <span className="preview-scale">{pageCount} 页 · {Math.round(scale * 100)}%</span>
      </div>
      <div className={"paper-stage" + (usePaged ? " paged-preview" : "")} style={{ "--accent": resume.accent } as CSSProperties}>
        <div className="paper-stack" style={{ width: 794 * scale, height: (pageCount * 1123 + (pageCount - 1) * 18) * scale }}>
          <div ref={pagesRef} className="paper-pages" style={{ transform: `scale(${scale})` }} />
        </div>
      </div>
      <div ref={sourceRef} className="paper-source" aria-hidden="true"><ResumePaper resume={resume} /></div>
    </div>
  );
}
