declare module "pagedjs" {
  export class Previewer {
    chunker: { stop(): void; pages: Array<{ removeListeners(): void }> };
    polisher: { destroy(): void };
    preview(content: HTMLElement, stylesheets: Array<Record<string, string>>, renderTo: HTMLElement): Promise<{ total: number }>;
  }
}
