// Leave room for subpixel rounding when the same pages are printed.
const PRINT_SAFETY = 4;

type Page = {
  paper: HTMLElement;
  aside: HTMLElement | null;
  content: HTMLElement;
};

function fits(node: Node, bottom: number): boolean {
  let rect: DOMRect;
  if (node instanceof Element) {
    rect = node.getBoundingClientRect();
  } else {
    const range = document.createRange();
    range.selectNode(node);
    rect = range.getBoundingClientRect();
  }
  const margin = node instanceof HTMLElement ? parseFloat(getComputedStyle(node).marginBottom) || 0 : 0;
  if (rect.bottom + margin > bottom) return false;
  if (node instanceof Element) {
    for (const child of node.querySelectorAll("*")) {
      if (child.getBoundingClientRect().bottom > bottom) return false;
    }
  }
  return true;
}

function takeFitting(node: Node, destination: HTMLElement, bottom: number, freshPage: boolean): Node | null {
  const whole = node.cloneNode(true);
  destination.appendChild(whole);
  if (fits(whole, bottom)) return null;
  destination.removeChild(whole);

  if (node instanceof Element && node.matches(".resume-entry, .resume-skill, .resume-rich li, .resume-rich p")) {
    const hasEarlierContent = Array.from(destination.children).some((child) => child.tagName !== "H2");
    if (!freshPage || hasEarlierContent) return node;
  }

  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || "";
    const characters = Array.from(text);
    let low = 0;
    let high = characters.length;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      const prefix = document.createTextNode(characters.slice(0, middle).join(""));
      destination.appendChild(prefix);
      const valid = fits(prefix, bottom);
      prefix.remove();
      if (valid) low = middle;
      else high = middle - 1;
    }
    if (low === 0) return node;
    destination.appendChild(document.createTextNode(characters.slice(0, low).join("")));
    return low === characters.length ? null : document.createTextNode(characters.slice(low).join(""));
  }

  if (!(node instanceof Element) || !node.hasChildNodes()) return node;
  const partial = node.cloneNode(false) as HTMLElement;
  destination.appendChild(partial);
  const children = Array.from(node.childNodes);
  for (let index = 0; index < children.length; index++) {
    const remainder = takeFitting(children[index], partial, bottom, freshPage);
    if (remainder) {
      if (!partial.hasChildNodes()) {
        partial.remove();
        return node;
      }
      if (node instanceof Element && node.matches(".resume-section") &&
          partial.children.length === 1 && partial.firstElementChild?.tagName === "H2" && !freshPage) {
        partial.remove();
        return node;
      }
      const rest = node.cloneNode(false);
      rest.appendChild(remainder.cloneNode(true));
      for (const child of children.slice(index + 1)) rest.appendChild(child.cloneNode(true));
      return rest;
    }
  }
  if (!partial.hasChildNodes()) partial.remove();
  return null;
}

function createPage(source: HTMLElement, output: HTMLElement, index: number): Page {
  const frame = document.createElement("div");
  frame.className = "paper-frame";
  frame.dataset.page = String(index + 1);
  const paper = source.cloneNode(false) as HTMLElement;
  paper.classList.add("is-paginated");
  if (index === 0) {
    const header = source.querySelector(":scope > .resume-header");
    if (header) paper.appendChild(header.cloneNode(true));
  }
  const sourceLayout = source.querySelector(":scope > .resume-layout")!;
  const layout = sourceLayout.cloneNode(false) as HTMLElement;
  const sourceAside = sourceLayout.querySelector(":scope > .resume-aside");
  const aside = sourceAside?.cloneNode(false) as HTMLElement | undefined;
  const content = sourceLayout.querySelector(":scope > .resume-content")!.cloneNode(false) as HTMLElement;
  if (aside) layout.appendChild(aside);
  layout.appendChild(content);
  paper.appendChild(layout);
  frame.appendChild(paper);
  output.appendChild(frame);
  return { paper, aside: aside || null, content };
}

function availableBottom(page: Page, destination: HTMLElement): number {
  const paperBottom = page.paper.getBoundingClientRect().bottom;
  const inset = page.aside ? parseFloat(getComputedStyle(destination).paddingBottom) || 0
    : parseFloat(getComputedStyle(page.paper).paddingBottom) || 0;
  return paperBottom - inset - PRINT_SAFETY;
}

function placeFlow(nodes: Node[], getPage: (index: number) => Page, column: "aside" | "content") {
  let pageIndex = 0;
  for (const sourceNode of nodes) {
    let remainder: Node | null = sourceNode;
    while (remainder) {
      const page = getPage(pageIndex);
      const destination = column === "aside" ? page.aside! : page.content;
      const next = takeFitting(remainder, destination, availableBottom(page, destination), !destination.hasChildNodes());
      if (next === remainder && !destination.hasChildNodes()) {
        throw new Error("内容无法放入页面，请检查是否有不可分页的超高元素。");
      }
      remainder = next;
      if (remainder) pageIndex++;
    }
  }
}

function placeSidebarSections(sections: Element[], getPage: (index: number) => Page) {
  let pageIndex = 0;
  for (const source of sections) {
    const heading = source.querySelector(":scope > h2");
    const blocks = Array.from(source.children).filter((child) => child !== heading);
    let firstFragment = true;
    let sectionPage = -1;
    let section: HTMLElement | null = null;

    for (const block of blocks) {
      let remainder: Node | null = block;
      while (remainder) {
        const page = getPage(pageIndex);
        if (sectionPage !== pageIndex) {
          section = source.cloneNode(false) as HTMLElement;
          if (firstFragment && heading) section.appendChild(heading.cloneNode(true));
          page.content.appendChild(section);
          sectionPage = pageIndex;
        }
        const emptySection = section!.childNodes.length === (firstFragment && heading ? 1 : 0);
        const freshPage = page.content.children.length === 1 && emptySection;
        const next = takeFitting(remainder, section!, availableBottom(page, page.content), freshPage);
        if (next === remainder) {
          if (emptySection) {
            section!.remove();
            sectionPage = -1;
            if (!page.content.hasChildNodes() && pageIndex > 0) {
              throw new Error("内容无法放入页面，请检查是否有不可分页的超高元素。");
            }
          }
          pageIndex++;
          continue;
        }
        firstFragment = false;
        remainder = next;
        if (remainder) pageIndex++;
      }
    }
  }
}

export function paginateResume(source: HTMLElement, output: HTMLElement): number {
  output.replaceChildren();
  const pages: Page[] = [];
  const getPage = (index: number) => {
    while (pages.length <= index) pages.push(createPage(source, output, pages.length));
    return pages[index];
  };
  getPage(0);
  const layout = source.querySelector(":scope > .resume-layout")!;
  const aside = layout.querySelector(":scope > .resume-aside");
  if (aside) placeFlow(Array.from(aside.children), getPage, "aside");
  const content = layout.querySelector(":scope > .resume-content")!;
  if (aside) {
    try {
      placeSidebarSections(Array.from(content.children), getPage);
    } catch (error) {
      console.error("双栏分页失败，剩余条目将放入后续页面。", error);
    }
  } else {
    placeFlow(Array.from(content.children), getPage, "content");
  }
  const rendered = new Set(Array.from(output.querySelectorAll<HTMLElement>("[data-page-item]"), (item) => item.dataset.pageItem));
  for (const item of source.querySelectorAll<HTMLElement>("[data-page-item]")) {
    if (rendered.has(item.dataset.pageItem)) continue;
    const section = item.closest<HTMLElement>(".resume-section")!;
    const page = getPage(pages.length);
    const continuation = section.cloneNode(false) as HTMLElement;
    const heading = section.querySelector(":scope > h2");
    if (heading) continuation.appendChild(heading.cloneNode(true));
    continuation.appendChild(item.cloneNode(true));
    page.content.appendChild(continuation);
    rendered.add(item.dataset.pageItem);
  }
  return pages.length;
}
