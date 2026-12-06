const allowedTags = new Set(["P", "BR", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI"]);
const blockedTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "SVG", "MATH"]);

function cleanNode(node: Node): Node {
  if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || "");
  if (node.nodeType !== Node.ELEMENT_NODE) return document.createDocumentFragment();

  const element = node as Element;
  if (blockedTags.has(element.tagName)) return document.createDocumentFragment();
  const tag = element.tagName === "DIV" ? "P" : element.tagName;
  const target = allowedTags.has(tag) ? document.createElement(tag.toLowerCase()) : document.createDocumentFragment();
  element.childNodes.forEach((child) => target.appendChild(cleanNode(child)));
  return target;
}

export function richTextHtml(value: string): string {
  if (!value) return "";
  const source = document.createElement("div");
  if (/<\/?[a-z][^>]*>/i.test(value)) {
    source.innerHTML = value;
  } else {
    value.split("\n").forEach((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      source.appendChild(paragraph);
    });
  }
  const clean = document.createElement("div");
  source.childNodes.forEach((child) => clean.appendChild(cleanNode(child)));
  return clean.innerHTML;
}

export function hasRichText(value: string): boolean {
  const content = document.createElement("div");
  content.innerHTML = richTextHtml(value);
  return Boolean(content.textContent);
}
