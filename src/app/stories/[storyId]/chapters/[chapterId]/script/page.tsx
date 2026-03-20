"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef } from "react";
import { api } from "@/trpc/client";
import { Navbar } from "@/components/Navbar";
import { ScriptEditor, type ScriptEditorRef } from "@/components/ScriptEditor";
import { PanelsSection } from "@/components/PanelsSection";
import { useChapterPresence } from "@/components/SocketProvider";

const COLLAB_WS_URL =
  typeof process.env.NEXT_PUBLIC_COLLAB_WS_URL === "string" &&
  process.env.NEXT_PUBLIC_COLLAB_WS_URL.length > 0
    ? process.env.NEXT_PUBLIC_COLLAB_WS_URL
    : "ws://localhost:1234";

export default function ChapterScriptPage() {
  const params = useParams();
  const storyId = params.storyId as string;
  const chapterId = params.chapterId as string;
  const scriptEditorRef = useRef<ScriptEditorRef>(null);

  const { editors } = useChapterPresence(chapterId);
  const { data: chapter, isLoading } = api.chapter.get.useQuery(
    { id: chapterId },
    { enabled: !!chapterId }
  );

  if (!chapterId || (!chapter && !isLoading)) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto max-w-4xl px-4 py-8">
          <p className="text-base-content/80">Chapter not found.</p>
          <Link href={storyId ? `/stories/${storyId}` : "/stories"} className="link link-primary mt-4 inline-block">
            Back
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <Link
            href={`/stories/${storyId}`}
            className="text-base-content/80 hover:text-base-content"
          >
            ← Story
          </Link>
          {chapter && (
            <>
              <h1 className="text-2xl font-display font-bold text-base-content">
                Script: {chapter.title}
              </h1>
              {editors.length > 0 && (
                <span className="badge badge-ghost text-base-content/70">
                  {editors.length} editor{editors.length !== 1 ? "s" : ""}
                </span>
              )}
            </>
          )}
        </div>

        {isLoading ? (
          <p className="text-base-content/70">Loading…</p>
        ) : chapter ? (
          <div className="space-y-8">
            <ScriptEditor
              ref={scriptEditorRef}
              documentId={chapter.id}
              wsUrl={COLLAB_WS_URL}
            />
            <PanelsSection chapterId={chapterId} />
          </div>
        ) : null}
      </main>
    </>
  );
}
