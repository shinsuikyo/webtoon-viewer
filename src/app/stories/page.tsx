"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/trpc/client";
import { trpcErrorMessage } from "@/lib/trpc-error";
import { Navbar } from "@/components/Navbar";

export default function StoriesPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const utils = api.useUtils();
  const { data: storyList, isLoading } = api.story.list.useQuery();
  const createStory = api.story.create.useMutation({
    onSuccess: () => {
      void utils.story.list.invalidate();
      setTitle("");
      setDescription("");
      setCreateOpen(false);
      setCreateError(null);
    },
    onError: (err) => setCreateError(trpcErrorMessage(err)),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreateError(null);
    createStory.mutate({ title: title.trim(), description: description.trim() || undefined });
  };

  return (
    <>
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-display font-bold text-base-content">Stories</h1>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateOpen(true)}
          >
            New story
          </button>
        </div>

        {createOpen && (
          <div className="modal modal-open">
            <div className="modal-box">
              <h2 className="text-xl font-semibold">Create story</h2>
              {createError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error"
                >
                  {createError}
                </div>
              )}
              <form onSubmit={handleCreate} className="mt-4 space-y-4">
                <label className="form-control w-full">
                  <span className="label-text">Title</span>
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Story title"
                    required
                  />
                </label>
                <label className="form-control w-full">
                  <span className="label-text">Description (optional)</span>
                  <textarea
                    className="textarea textarea-bordered w-full"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description"
                    rows={3}
                  />
                </label>
                <div className="modal-action">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setCreateOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={createStory.isPending || !title.trim()}
                  >
                    {createStory.isPending ? "Creating…" : "Create"}
                  </button>
                </div>
              </form>
            </div>
            <div className="modal-backdrop bg-black/50" onClick={() => setCreateOpen(false)} />
          </div>
        )}

        {isLoading ? (
          <p className="mt-8 text-base-content/70">Loading stories…</p>
        ) : !storyList?.length ? (
          <p className="mt-8 text-base-content/70">No stories yet. Create one to get started.</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {storyList.map((story) => (
              <li key={story.id}>
                <Link
                  href={`/stories/${story.id}`}
                  className="card card-bordered bg-base-200 transition hover:bg-base-300"
                >
                  <div className="card-body">
                    <h2 className="card-title text-base-content">{story.title}</h2>
                    {story.description && (
                      <p className="line-clamp-2 text-sm text-base-content/80">
                        {story.description}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
