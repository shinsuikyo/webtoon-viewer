"use client";

import { useState } from "react";
import Image from "next/image";
import { api } from "@/trpc/client";
import { trpcErrorMessage } from "@/lib/trpc-error";
import { UploadButton } from "@/lib/uploadthing";

type PanelsSectionProps = {
  chapterId: string;
};

export function PanelsSection({ chapterId }: PanelsSectionProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);

  const { data: panelsList, isLoading } = api.panel.listByChapter.useQuery(
    { chapterId },
    { enabled: !!chapterId }
  );
  const utils = api.useUtils();
  const createPanel = api.panel.create.useMutation({
    onSuccess: () => {
      void utils.panel.listByChapter.invalidate({ chapterId });
      setImageUrl("");
      setShowForm(false);
      setPanelError(null);
    },
    onError: (err) => setPanelError(trpcErrorMessage(err)),
  });

  const handleAddPanel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    setPanelError(null);
    try {
      await createPanel.mutateAsync({ chapterId, imageUrl: imageUrl.trim() });
    } catch (err) {
      setPanelError(trpcErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-display font-semibold text-base-content">
          Panels
        </h2>
        <div className="flex gap-2">
          <UploadButton
            endpoint="panelUploader"
            onClientUploadComplete={async (res) => {
              if (!res?.length) return;
              setPanelError(null);
              for (const file of res) {
                try {
                  await createPanel.mutateAsync({
                    chapterId,
                    imageUrl: file.url,
                  });
                } catch (err) {
                  setPanelError(trpcErrorMessage(err));
                  break;
                }
              }
            }}
            onUploadError={(error: Error) => {
              setPanelError(error.message || "Upload failed.");
            }}
            appearance={{
              button: "btn btn-primary btn-sm h-auto min-h-0 py-2",
              allowedContent: "hidden",
            }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "Add by URL"}
          </button>
        </div>
      </div>

      {panelError && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-sm text-error">
          {panelError}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleAddPanel} className="flex gap-2">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            className="input input-bordered input-sm flex-1"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={createPanel.isPending}
          >
            {createPanel.isPending ? "Adding…" : "Add"}
          </button>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-base-content/60">Loading panels…</p>
      ) : panelsList && panelsList.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {panelsList.map((panel) => (
            <div
              key={panel.id}
              className="relative aspect-[2/3] rounded-lg overflow-hidden bg-base-200 group"
            >
              <Image
                src={panel.imageUrl}
                alt={panel.alt ?? `Panel ${panel.order + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-medium">#{panel.order + 1}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-base-content/60">No panels yet. Upload images or add URLs.</p>
      )}
    </div>
  );
}
