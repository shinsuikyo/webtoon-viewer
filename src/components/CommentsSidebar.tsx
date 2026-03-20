"use client";

import { useState, useEffect } from "react";
import type { Comment } from "@/lib/comments";

const AUTHOR_STORAGE_KEY = "webtoon-viewer-author";

type Mode = "viewer" | "collab";

type CommentsSidebarProps = {
  activePanelId: string | null;
  activePanelLabel: string;
  comments: Comment[];
  onAddComment: (author: string, text: string) => void;
  mode: Mode;
  defaultAuthor: string;
};

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CommentsSidebar({
  activePanelId,
  activePanelLabel,
  comments,
  onAddComment,
  mode,
  defaultAuthor,
}: CommentsSidebarProps) {
  const [author, setAuthor] = useState(defaultAuthor);
  const [text, setText] = useState("");

  useEffect(() => {
    setAuthor(defaultAuthor);
  }, [defaultAuthor]);

  const canAdd = mode === "collab";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || !activePanelId) return;
    const name =
      typeof window !== "undefined"
        ? (author.trim() || window.localStorage.getItem(AUTHOR_STORAGE_KEY) || "").trim() || "Anonymous"
        : author.trim() || "Anonymous";
    onAddComment(name, t);
    setText("");
    if (typeof window !== "undefined")
      window.localStorage.setItem(AUTHOR_STORAGE_KEY, name);
    setAuthor(name);
  };

  return (
    <aside
      className="hidden w-full flex-col border-l border-base-300 bg-base-200/95 lg:flex lg:max-w-[320px] lg:shrink-0"
      aria-label="Comments"
    >
      <div className="sticky top-14 flex h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] flex-col overflow-hidden lg:top-[calc(env(safe-area-inset-top)+3.5rem)]">
        <div className="border-b border-base-300 px-4 py-3">
          <h2 className="text-sm font-semibold text-base-content">
            Comments — {activePanelLabel}
          </h2>
          {!activePanelId && (
            <p className="mt-1 text-xs text-base-content/60">
              Scroll to a panel to see its comments.
            </p>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {!activePanelId ? (
            <p className="text-sm text-base-content/60">No panel selected.</p>
          ) : (
            <>
              {comments.length === 0 && !canAdd && (
                <p className="text-sm text-base-content/60">No comments yet.</p>
              )}
              {comments.length === 0 && canAdd && (
                <p className="text-sm text-base-content/60">
                  No comments yet. Add one below.
                </p>
              )}
              <ul className="space-y-2">
                {comments.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm shadow-sm"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-medium text-primary">
                        {c.author}
                      </span>
                      <span className="text-xs text-base-content/50">
                        {formatDate(c.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-base-content/90 break-words">{c.text}</p>
                  </li>
                ))}
              </ul>

              {canAdd && activePanelId && (
                <form
                  onSubmit={handleSubmit}
                  className="mt-4 flex flex-col gap-2 border-t border-base-300 pt-4"
                >
                  {!defaultAuthor && (
                    <input
                      type="text"
                      placeholder="Your name (optional)"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="input input-bordered input-sm w-full"
                      aria-label="Your name"
                    />
                  )}
                  <textarea
                    placeholder="Add a comment..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    className="textarea textarea-bordered textarea-sm w-full resize-y"
                    aria-label="Comment text"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="btn btn-primary btn-sm self-end rounded-full"
                  >
                    Post
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
