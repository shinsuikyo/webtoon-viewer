"use client";

import Image from "next/image";
import { useEffect, useState, useRef } from "react";

const PANELS = Array.from({ length: 9 }, (_, i) => ({
  src: `/panels/pg${i + 1}.jpg`,
  alt: `Panel ${i + 1}`,
}));

export default function Home() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-black">
      {/* Progress bar */}
      <div className="fixed top-0 left-0 z-50 h-1 w-full bg-zinc-900">
        <div
          className="h-full bg-green-500 transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-black/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <h1 className="text-lg font-semibold tracking-tight text-white">
            Webtoon Viewer
          </h1>
          <span className="text-xs tabular-nums text-zinc-500">
            {Math.round(scrollProgress)}%
          </span>
        </div>
      </header>

      {/* Panels */}
      <main className="mx-auto max-w-2xl">
        {PANELS.map((panel, index) => (
          <div
            key={panel.src}
            className="relative w-full"
            style={{
              animation: `fadeInUp 0.5s ease-out ${index * 0.05}s both`,
            }}
          >
            <Image
              src={panel.src}
              alt={panel.alt}
              width={800}
              height={1200}
              quality={90}
              priority={index < 3}
              sizes="(max-width: 672px) 100vw, 672px"
              className="block w-full h-auto"
              style={{ display: "block" }}
            />
          </div>
        ))}
      </main>

      {/* End marker */}
      <footer className="flex flex-col items-center gap-3 py-16 text-zinc-500">
        <div className="h-px w-16 bg-zinc-800" />
        <p className="text-sm font-medium">End of panels</p>
        <button
          onClick={scrollToTop}
          className="mt-2 rounded-full border border-zinc-800 px-5 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white"
        >
          Back to top
        </button>
      </footer>

      {/* Floating scroll-to-top */}
      <button
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`fixed right-4 bottom-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 shadow-lg transition-all duration-300 hover:bg-zinc-800 hover:text-white ${
          showTopBtn
            ? "translate-y-0 opacity-100"
            : "translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </div>
  );
}
