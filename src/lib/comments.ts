const STORAGE_KEY = "webtoon-viewer-comments";

export type Comment = {
  id: string;
  panelId: string;
  author: string;
  text: string;
  createdAt: number;
};

function readComments(): Comment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeComments(comments: Comment[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
  } catch {
    // ignore
  }
}

export function getComments(panelId?: string): Comment[] {
  const all = readComments();
  if (panelId === undefined) return all;
  return all.filter((c) => c.panelId === panelId);
}

export function addComment(
  panelId: string,
  author: string,
  text: string
): Comment {
  const comment: Comment = {
    id: crypto.randomUUID(),
    panelId,
    author: author.trim() || "Anonymous",
    text: text.trim(),
    createdAt: Date.now(),
  };
  const all = readComments();
  all.push(comment);
  writeComments(all);
  return comment;
}
