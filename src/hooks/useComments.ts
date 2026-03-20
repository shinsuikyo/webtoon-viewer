"use client";

import { useEffect, useState, useCallback } from "react";
import { getComments, addComment, type Comment } from "@/lib/comments";

export function useComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- read localStorage after mount to avoid SSR/client mismatch */
    setComments(getComments());
    setMounted(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const add = useCallback(
    (panelId: string, author: string, text: string) => {
      const next = addComment(panelId, author, text);
      setComments((prev) => [...prev, next]);
      return next;
    },
    []
  );

  const forPanel = useCallback(
    (panelId: string): Comment[] =>
      mounted ? comments.filter((c) => c.panelId === panelId) : [],
    [comments, mounted]
  );

  return { comments, forPanel, add, mounted };
}
