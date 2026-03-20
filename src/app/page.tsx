import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col bg-base-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero — figure-ground */}
        <section className="px-4 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-base-content sm:text-5xl lg:text-6xl">
              Webtoon Viewer
            </h1>
            <p className="mt-4 text-lg text-base-content/80 sm:text-xl">
              Scroll through webtoon panels in a seamless reading experience.
              Share designs and collaborate with comments.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/viewer" className="btn btn-primary btn-lg rounded-full">
                Open viewer
              </Link>
              <Link
                href="/viewer?mode=collab"
                className="btn btn-secondary btn-lg rounded-full"
              >
                Collaboration mode
              </Link>
            </div>
          </div>
        </section>

        {/* Features — proximity & similarity */}
        <section className="border-t border-base-300 bg-base-200/50 px-4 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-2xl font-semibold text-base-content sm:text-3xl text-center">
              What you get
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="card card-compact bg-base-100 shadow-sm border border-base-300">
                <div className="card-body">
                  <h3 className="card-title text-base-content">Scroll panels</h3>
                  <p className="text-base-content/80">
                    Vertical scroll through panels, just like webtoon. Clean and
                    focused.
                  </p>
                </div>
              </div>
              <div className="card card-compact bg-base-100 shadow-sm border border-base-300">
                <div className="card-body">
                  <h3 className="card-title text-base-content">Comment per panel</h3>
                  <p className="text-base-content/80">
                    Add comments to each panel. On desktop, the comments sidebar
                    follows the panel in view.
                  </p>
                </div>
              </div>
              <div className="card card-compact bg-base-100 shadow-sm border border-base-300 sm:col-span-2 lg:col-span-1">
                <div className="card-body">
                  <h3 className="card-title text-base-content">Viewer & collaboration</h3>
                  <p className="text-base-content/80">
                    Switch between read-only viewer and collaboration mode to
                    add or read comments.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA — continuity */}
        <section className="px-4 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-semibold text-base-content sm:text-3xl">
              Ready to view?
            </h2>
            <p className="mt-2 text-base-content/80">
              Open the viewer and start scrolling.
            </p>
            <Link
              href="/viewer"
              className="btn btn-primary btn-lg mt-6 rounded-full"
            >
              Open viewer
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-base-300 bg-base-200/30 px-4 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="font-display font-semibold text-base-content">
            Webtoon Viewer
          </span>
          <Link href="/viewer" className="link link-hover text-base-content/80">
            Go to viewer
          </Link>
        </div>
      </footer>
    </div>
  );
}
