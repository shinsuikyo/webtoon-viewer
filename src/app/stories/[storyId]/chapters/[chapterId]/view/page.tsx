"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState, useRef, useCallback } from "react";
import { PanelComments } from "@/components/PanelComments";
import { CommentsSidebar } from "@/components/CommentsSidebar";
import { Navbar } from "@/components/Navbar";
import { useComments } from "@/hooks/useComments";
import { api } from "@/trpc/client";

const AUTHOR_STORAGE_KEY = "webtoon-viewer-author";

function ChapterViewContent() {
  const params = useParams();
  const storyId = params.storyId as string;
  const chapterId = params.chapterId as string;

  const { data: chapter, isLoading: chapterLoading } = api.chapter.get.useQuery(
    { id: chapterId },
    { enabled: !!chapterId }
  );
  const { data: panelsList, isLoading: panelsLoading } =
    api.panel.listByChapter.useQuery({ chapterId }, { enabled: !!chapterId });

  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [defaultAuthor, setDefaultAuthor] = useState("");
  const [activePanelId, setActivePanelId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const { forPanel, add, mounted } = useComments();

  const setPanelRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) panelRefs.current.set(id, el);
    else panelRefs.current.delete(id);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage after mount for hydration safety
      setDefaultAuthor(window.localStorage.getItem(AUTHOR_STORAGE_KEY) || "");
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
      setShowTopBtn(scrollTop > window.innerHeight);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mounted || !panelsList) return;
    const updateActivePanel = () => {
      const viewportCenter = window.innerHeight / 2;
      let bestId: string | null = null;
      let bestDist = Infinity;
      panelRefs.current.forEach((el, id) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - viewportCenter);
        if (rect.top < window.innerHeight && rect.bottom > 0 && dist < bestDist) {
          bestDist = dist;
          bestId = id;
        }
      });
      setActivePanelId((prev) => (bestId !== prev ? bestId : prev));
    };
    const raf = requestAnimationFrame(updateActivePanel);
    window.addEventListener("scroll", updateActivePanel, { passive: true });
    window.addEventListener("resize", updateActivePanel);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", updateActivePanel);
      window.removeEventListener("resize", updateActivePanel);
    };
  }, [mounted, panelsList]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activePanel = panelsList?.find((p) => p.id === activePanelId);
  const activePanelLabel = activePanel?.alt ?? activePanelId ?? "";

  if (chapterLoading || !chapter) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto max-w-4xl px-4 py-8">
          <p className="text-base-content/80">Chapter not found.</p>
          <Link
            href={storyId ? `/stories/${storyId}` : "/stories"}
            className="link link-primary mt-4 inline-block"
          >
            Back
          </Link>
        </main>
      </>
    );
  }

  if (panelsLoading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center">
          <span className="loading loading-dots loading-md text-primary" />
        </main>
      </>
    );
  }

  if (!panelsList || panelsList.length === 0) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto max-w-4xl px-4 py-8">
          <p className="text-base-content/80">No panels in this chapter yet.</p>
          <Link
            href={`/stories/${storyId}/chapters/${chapterId}/script`}
            className="link link-primary mt-4 inline-block"
          >
            Add panels
          </Link>
        </main>
      </>
    );
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen min-h-[100dvh] bg-neutral overflow-x-hidden"
    >
      <div className="fixed top-0 left-0 right-0 z-50 h-1 w-full bg-base-300 safe-top">
        <div
          className="h-full bg-primary transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar scrollProgress={scrollProgress} mode="viewer" />

      <div className="mx-auto flex max-w-7xl justify-center gap-0 lg:gap-0">
        <main className="min-w-0 max-w-2xl flex-1 px-0 safe-left safe-right lg:mx-0">
          <div className="mb-4 px-4">
            <Link
              href={`/stories/${storyId}`}
              className="text-sm text-base-content/60 hover:text-base-content"
            >
              ← {chapter.title}
            </Link>
          </div>
          {panelsList.map((panel, index) => (
            <div
              key={panel.id}
              ref={(el) => setPanelRef(panel.id, el)}
              data-panel-id={panel.id}
              className="relative w-full"
              style={{
                animation: `fadeInUp 0.5s ease-out ${index * 0.05}s both`,
              }}
            >
              <Image
                src={panel.imageUrl}
                alt={panel.alt ?? `Panel ${index + 1}`}
                width={800}
                height={1200}
                quality={90}
                priority={index < 3}
                sizes="(max-width: 640px) 100vw, (max-width: 672px) 100vw, 672px"
                className="block w-full h-auto select-none"
                style={{ display: "block" }}
                draggable={false}
              />
              <div className="lg:hidden">
                {mounted && (
                  <PanelComments
                    panelId={panel.id}
                    mode="viewer"
                    comments={forPanel(panel.id)}
                    onAddComment={(author, text) => add(panel.id, author, text)}
                    defaultAuthor={defaultAuthor}
                  />
                )}
              </div>
            </div>
          ))}
        </main>

        {mounted && (
          <CommentsSidebar
            activePanelId={activePanelId}
            activePanelLabel={activePanelLabel}
            comments={activePanelId ? forPanel(activePanelId) : []}
            onAddComment={(author, text) =>
              activePanelId && add(activePanelId, author, text)
            }
            mode="viewer"
            defaultAuthor={defaultAuthor}
          />
        )}
      </div>

      <footer className="flex flex-col items-center gap-3 py-12 sm:py-16 text-base-content/70 safe-bottom">
        <div className="h-px w-16 bg-base-300" />
        <p className="text-sm font-medium">End of panels</p>
        <button
          onClick={scrollToTop}
          type="button"
          className="btn btn-primary btn-sm mt-2 rounded-full"
        >
          Back to top
        </button>
      </footer>

      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`fixed z-50 btn btn-circle btn-ghost
          w-12 h-12 sm:w-10 sm:h-10
          bottom-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.5rem))]
          right-[max(1rem,calc(env(safe-area-inset-right)+0.5rem))]
          ${
            showTopBtn
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0 pointer-events-none"
          }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sm:w-[18px] sm:h-[18px]"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </div>
  );
}

export default function ChapterViewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen min-h-[100dvh] bg-neutral flex items-center justify-center">
          <span className="loading loading-dots loading-md text-primary" />
        </div>
      }
    >
      <ChapterViewContent />
    </Suspense>
  );
}
