"use client";

import { useState, useEffect } from "react";
import type { Comment } from "@/lib/comments";

const AUTHOR_STORAGE_KEY = "webtoon-viewer-author";

type Mode = "viewer" | "collab";

type PanelCommentsProps = {
  panelId: string;
  mode: Mode;
  comments: Comment[];
  onAddComment: (author: string, text: string) => void;
  defaultAuthor?: string;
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

export function PanelComments({
  panelId,
  mode,
  comments,
  onAddComment,
  defaultAuthor = "",
}: PanelCommentsProps) {
  const [expanded, setExpanded] = useState(false);
  const [author, setAuthor] = useState(defaultAuthor);
  const [text, setText] = useState("");

  useEffect(() => {
    setAuthor(defaultAuthor);
  }, [defaultAuthor]);

  const canAdd = mode === "collab";
  const count = comments.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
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
    <div
      id={`panel-comments-${panelId}`}
      className="border-t border-base-300 bg-base-200/50 px-4 py-3"
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between gap-2 text-left text-sm font-medium text-base-content/70 hover:text-base-content min-h-[44px]"
        aria-expanded={expanded}
      >
        <span>Comments {count > 0 ? `(${count})` : ""}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {comments.length === 0 && !canAdd && (
            <p className="text-xs text-base-content/60">No comments yet.</p>
          )}
          {comments.length === 0 && canAdd && (
            <p className="text-xs text-base-content/60">No comments yet. Add one below.</p>
          )}
          <ul className="space-y-2">
            {comments.map((c) => (
              <li
                key={c.id}
                className="rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm shadow-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-primary">{c.author}</span>
                  <span className="text-xs text-base-content/50">{formatDate(c.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-base-content/90 break-words">{c.text}</p>
              </li>
            ))}
          </ul>

          {canAdd && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              {!defaultAuthor && (
                <input
                  type="text"
                  placeholder="Your name (optional)"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="input input-bordered input-sm min-h-[44px] w-full"
                  aria-label="Your name"
                />
              )}
              <textarea
                placeholder="Add a comment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={2}
                className="textarea textarea-bordered textarea-sm min-h-[44px] w-full resize-y"
                aria-label="Comment text"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="btn btn-primary btn-sm min-h-[44px] self-end rounded-full"
              >
                Post
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
