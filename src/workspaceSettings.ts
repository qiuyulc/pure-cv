export type WorkspaceLayout = "stacked" | "side";

const STORAGE_KEY = "pure-cv:workspace-layout";

export function loadWorkspaceLayout(): WorkspaceLayout {
  try {
    return localStorage.getItem(STORAGE_KEY) === "side" ? "side" : "stacked";
  } catch {
    return "stacked";
  }
}

export function saveWorkspaceLayout(layout: WorkspaceLayout): void {
  try {
    localStorage.setItem(STORAGE_KEY, layout);
  } catch {
    // The layout remains available for this session when storage is disabled.
  }
}
