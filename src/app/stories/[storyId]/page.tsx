"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/trpc/client";
import { trpcErrorMessage } from "@/lib/trpc-error";
import { Navbar } from "@/components/Navbar";
import { Whiteboard } from "@/components/Whiteboard";
import { useStoryPresence } from "@/components/SocketProvider";

type TabId = "overview" | "arcs" | "chapters" | "characters" | "brainstorm";

export default function StoryDetailPage() {
  const params = useParams();
  const storyId = params.storyId as string;
  const [tab, setTab] = useState<TabId>("overview");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { viewers } = useStoryPresence(storyId);

  const { data: story, isLoading: storyLoading } = api.story.get.useQuery(
    { id: storyId },
    { enabled: !!storyId }
  );
  const { data: arcs } = api.arc.listByStory.useQuery({ storyId }, { enabled: !!storyId });
  const { data: chapters } = api.chapter.listByStory.useQuery({ storyId }, { enabled: !!storyId });
  const { data: characters } = api.character.listByStory.useQuery(
    { storyId },
    { enabled: !!storyId }
  );

  const utils = api.useUtils();
  const deleteStory = api.story.delete.useMutation({
    onSuccess: () => {
      void utils.story.list.invalidate();
      window.location.href = "/stories";
    },
    onError: (err) => setDeleteError(trpcErrorMessage(err)),
  });

  if (storyId && !storyLoading && !story) {
    return (
      <>
        <Navbar />
        <main className="container mx-auto max-w-4xl px-4 py-8">
          <p className="text-base-content/80">Story not found.</p>
          <Link href="/stories" className="link link-primary mt-4 inline-block">
            Back to stories
          </Link>
        </main>
      </>
    );
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "arcs", label: "Arcs" },
    { id: "chapters", label: "Chapters" },
    { id: "characters", label: "Characters" },
    { id: "brainstorm", label: "Brainstorm" },
  ];

  return (
    <>
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <Link href="/stories" className="text-base-content/80 hover:text-base-content">
            ← Stories
          </Link>
          {story && (
            <>
              <h1 className="text-2xl font-display font-bold text-base-content">
                {story.title}
              </h1>
              {viewers.length > 0 && (
                <span className="badge badge-ghost text-base-content/70">
                  {viewers.length} viewer{viewers.length !== 1 ? "s" : ""}
                </span>
              )}
              <button
                type="button"
                className="btn btn-error btn-sm"
                onClick={() => {
                  if (confirm("Delete this story and all its arcs, chapters, and characters?")) {
                    setDeleteError(null);
                    deleteStory.mutate({ id: storyId });
                  }
                }}
              >
                Delete story
              </button>
            </>
          )}
        </div>

        {deleteError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error"
          >
            {deleteError}
          </div>
        )}

        {story && (
          <>
            <div role="tablist" className="tabs tabs-boxed mb-6 bg-base-200/80 p-1">
              {tabs.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  className={`tab ${tab === id ? "tab-active" : ""}`}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "overview" && (
              <div className="space-y-4">
                {story.description && (
                  <p className="text-base-content/80 whitespace-pre-wrap">{story.description}</p>
                )}
                <p className="text-sm text-base-content/60">
                  Slug: {story.slug}
                </p>
              </div>
            )}

            {tab === "arcs" && (
              <ArcsSection storyId={storyId} arcs={arcs ?? []} onInvalidate={() => void utils.arc.listByStory.invalidate({ storyId })} />
            )}

            {tab === "chapters" && (
              <ChaptersSection
                storyId={storyId}
                arcs={arcs ?? []}
                chapters={chapters ?? []}
                onInvalidate={() => {
                  void utils.chapter.listByStory.invalidate({ storyId });
                }}
              />
            )}

            {tab === "characters" && (
              <CharactersSection
                storyId={storyId}
                characters={characters ?? []}
                onInvalidate={() => void utils.character.listByStory.invalidate({ storyId })}
              />
            )}

            {tab === "brainstorm" && (
              <Whiteboard roomId={`whiteboard-${storyId}`} storyId={storyId} />
            )}
          </>
        )}

        {storyLoading && <p className="text-base-content/70">Loading…</p>}
      </main>
    </>
  );
}

function ArcsSection({
  storyId,
  arcs,
  onInvalidate,
}: {
  storyId: string;
  arcs: { id: string; title: string; order: number; summary: string | null }[];
  onInvalidate: () => void;
}) {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [order, setOrder] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const createArc = api.arc.create.useMutation({
    onSuccess: () => {
      onInvalidate();
      setTitle("");
      setSummary("");
      setShowForm(false);
      setFormError(null);
    },
    onError: (err) => setFormError(trpcErrorMessage(err)),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setFormError(null);
    createArc.mutate({ storyId, title: title.trim(), summary: summary.trim() || undefined, order });
  };

  return (
    <div className="space-y-4">
      {formError && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error">
          {formError}
        </div>
      )}
      <div className="flex justify-end">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "Add arc"}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card card-bordered bg-base-200 p-4">
          <label className="form-control w-full">
            <span className="label-text">Title</span>
            <input
              type="text"
              className="input input-bordered w-full"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label className="form-control w-full mt-2">
            <span className="label-text">Order</span>
            <input
              type="number"
              className="input input-bordered w-full"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
            />
          </label>
          <label className="form-control w-full mt-2">
            <span className="label-text">Summary (optional)</span>
            <textarea
              className="textarea textarea-bordered w-full"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
            />
          </label>
          <button type="submit" className="btn btn-primary mt-4" disabled={createArc.isPending}>
            {createArc.isPending ? "Adding…" : "Add arc"}
          </button>
        </form>
      )}
      {arcs.length === 0 ? (
        <p className="text-base-content/70">No arcs yet.</p>
      ) : (
        <ul className="space-y-2">
          {arcs.map((arc) => (
            <li key={arc.id} className="flex items-center justify-between rounded-lg bg-base-200 p-3">
              <span className="font-medium text-base-content">{arc.title}</span>
              <span className="text-sm text-base-content/60">Order: {arc.order}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ChaptersSection({
  storyId,
  arcs,
  chapters,
  onInvalidate,
}: {
  storyId: string;
  arcs: { id: string; title: string }[];
  chapters: { id: string; title: string; order: number; arcId: string | null }[];
  onInvalidate: () => void;
}) {
  const [title, setTitle] = useState("");
  const [arcId, setArcId] = useState<string>("");
  const [order, setOrder] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const createChapter = api.chapter.create.useMutation({
    onSuccess: () => {
      onInvalidate();
      setTitle("");
      setArcId("");
      setShowForm(false);
      setFormError(null);
    },
    onError: (err) => setFormError(trpcErrorMessage(err)),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setFormError(null);
    createChapter.mutate({
      storyId,
      title: title.trim(),
      arcId: arcId || undefined,
      order,
    });
  };

  return (
    <div className="space-y-4">
      {formError && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error">
          {formError}
        </div>
      )}
      <div className="flex justify-end">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "Add chapter"}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card card-bordered bg-base-200 p-4">
          <label className="form-control w-full">
            <span className="label-text">Title</span>
            <input
              type="text"
              className="input input-bordered w-full"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>
          <label className="form-control w-full mt-2">
            <span className="label-text">Arc (optional)</span>
            <select
              className="select select-bordered w-full"
              value={arcId}
              onChange={(e) => setArcId(e.target.value)}
            >
              <option value="">None</option>
              {arcs.map((arc) => (
                <option key={arc.id} value={arc.id}>
                  {arc.title}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control w-full mt-2">
            <span className="label-text">Order</span>
            <input
              type="number"
              className="input input-bordered w-full"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
            />
          </label>
          <button type="submit" className="btn btn-primary mt-4" disabled={createChapter.isPending}>
            {createChapter.isPending ? "Adding…" : "Add chapter"}
          </button>
        </form>
      )}
      {chapters.length === 0 ? (
        <p className="text-base-content/70">No chapters yet.</p>
      ) : (
        <ul className="space-y-2">
          {chapters.map((ch) => (
            <li
              key={ch.id}
              className="flex items-center justify-between rounded-lg bg-base-200 p-3"
            >
              <span className="font-medium text-base-content">{ch.title}</span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/stories/${storyId}/chapters/${ch.id}/view`}
                  className="btn btn-sm btn-ghost"
                >
                  View
                </Link>
                <Link
                  href={`/stories/${storyId}/chapters/${ch.id}/script`}
                  className="btn btn-sm btn-ghost"
                >
                  Script
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CharactersSection({
  storyId,
  characters,
  onInvalidate,
}: {
  storyId: string;
  characters: { id: string; name: string; bio: string | null }[];
  onInvalidate: () => void;
}) {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const createCharacter = api.character.create.useMutation({
    onSuccess: () => {
      onInvalidate();
      setName("");
      setBio("");
      setShowForm(false);
      setFormError(null);
    },
    onError: (err) => setFormError(trpcErrorMessage(err)),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setFormError(null);
    createCharacter.mutate({
      storyId,
      name: name.trim(),
      bio: bio.trim() || undefined,
    });
  };

  return (
    <div className="space-y-4">
      {formError && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error">
          {formError}
        </div>
      )}
      <div className="flex justify-end">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "Add character"}
        </button>
      </div>
      {showForm && (
        <form onSubmit={handleCreate} className="card card-bordered bg-base-200 p-4">
          <label className="form-control w-full">
            <span className="label-text">Name</span>
            <input
              type="text"
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="form-control w-full mt-2">
            <span className="label-text">Bio (optional)</span>
            <textarea
              className="textarea textarea-bordered w-full"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
            />
          </label>
          <button type="submit" className="btn btn-primary mt-4" disabled={createCharacter.isPending}>
            {createCharacter.isPending ? "Adding…" : "Add character"}
          </button>
        </form>
      )}
      {characters.length === 0 ? (
        <p className="text-base-content/70">No characters yet.</p>
      ) : (
        <ul className="space-y-2">
          {characters.map((c) => (
            <li key={c.id} className="rounded-lg bg-base-200 p-3">
              <span className="font-medium text-base-content">{c.name}</span>
              {c.bio && (
                <p className="mt-1 text-sm text-base-content/80 line-clamp-2">{c.bio}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
