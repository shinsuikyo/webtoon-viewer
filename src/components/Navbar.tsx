"use client";

import Link from "next/link";

type Mode = "viewer" | "collab";

type NavbarProps = {
  scrollProgress?: number;
  mode?: Mode;
};

export function Navbar({ scrollProgress = 0, mode }: NavbarProps) {
  const isViewerPage = mode !== undefined;

  return (
    <div className="navbar sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur-md safe-top">
      <div className="navbar-start">
        <Link href="/" className="btn btn-ghost text-lg font-display font-semibold text-base-content">
          Webtoon Viewer
        </Link>
      </div>
      <div className="navbar-center hidden sm:flex">
        <ul className="menu menu-horizontal gap-1 px-1">
          <li>
            <Link href="/" className="text-base-content/80 hover:text-base-content">
              Home
            </Link>
          </li>
          <li>
            <Link href="/stories" className="text-base-content/80 hover:text-base-content">
              Stories
            </Link>
          </li>
          <li>
            <Link href="/viewer" className="text-base-content/80 hover:text-base-content">
              Viewer
            </Link>
          </li>
          <li>
            <Link
              href="/viewer?mode=collab"
              className="text-base-content/80 hover:text-base-content"
            >
              Collaboration
            </Link>
          </li>
        </ul>
      </div>
      <div className="navbar-end gap-2">
        {isViewerPage && (
          <>
            <span
              className="hidden text-sm tabular-nums text-base-content/60 sm:inline"
              aria-label="Scroll progress"
            >
              {Math.round(scrollProgress)}%
            </span>
            <div role="tablist" className="tabs tabs-boxed tabs-sm bg-base-200/80 p-0.5">
              <Link
                href="/viewer"
                role="tab"
                className={`tab ${mode === "viewer" ? "tab-active" : ""}`}
              >
                Viewer
              </Link>
              <Link
                href="/viewer?mode=collab"
                role="tab"
                className={`tab ${mode === "collab" ? "tab-active" : ""}`}
              >
                Collaboration
              </Link>
            </div>
          </>
        )}
        {/* Mobile menu */}
        <div className="dropdown dropdown-end sm:hidden">
          <label tabIndex={0} className="btn btn-ghost btn-circle">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </label>
          <ul
            tabIndex={0}
            className="menu dropdown-content menu-sm z-50 mt-3 w-52 rounded-box bg-base-100 p-2 shadow-lg border border-base-300"
          >
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/stories">Stories</Link>
            </li>
            <li>
              <Link href="/viewer">Viewer</Link>
            </li>
            <li>
              <Link href="/viewer?mode=collab">Collaboration</Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
