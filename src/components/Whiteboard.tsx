"use client";

import { useState, useCallback } from "react";
import { useSync } from "@tldraw/sync";
import {
  Tldraw,
  type TLAssetStore,
  type Editor,
  AssetRecordType,
  getHashForString,
} from "tldraw";
import "tldraw/tldraw.css";
import { api } from "@/trpc/client";

const TLDRAW_WS_URL =
  typeof process.env.NEXT_PUBLIC_TLDRAW_WS_URL === "string" &&
  process.env.NEXT_PUBLIC_TLDRAW_WS_URL.length > 0
    ? process.env.NEXT_PUBLIC_TLDRAW_WS_URL
    : "ws://localhost:5858";

type WhiteboardProps = {
  roomId: string;
  storyId: string;
};

const inlineAssetStore: TLAssetStore = {
  async upload(_asset, file) {
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
    return { src: dataUrl };
  },
  resolve(asset) {
    return asset.props.src;
  },
};

const PANEL_WIDTH = 800;
const PANEL_GAP = 40;

async function getImageDimensions(url: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve({ w: PANEL_WIDTH, h: PANEL_WIDTH });
    img.src = url;
  });
}

async function loadPanelsOntoCanvas(
  editor: Editor,
  panels: { id: string; imageUrl: string; alt: string | null; order: number }[]
) {
  let y = 0;

  for (const panel of panels) {
    const { w, h } = await getImageDimensions(panel.imageUrl);
    const scale = PANEL_WIDTH / w;
    const displayH = h * scale;

    const assetId = AssetRecordType.createId(getHashForString(panel.id));

    editor.createAssets([
      {
        id: assetId,
        type: "image",
        typeName: "asset",
        props: {
          name: panel.alt ?? `Panel ${panel.order + 1}`,
          src: panel.imageUrl,
          w,
          h,
          mimeType: "image/png",
          isAnimated: false,
        },
        meta: {},
      },
    ]);

    editor.createShape({
      type: "image",
      x: 0,
      y,
      props: {
        assetId,
        w: PANEL_WIDTH,
        h: displayH,
      },
    });

    y += displayH + PANEL_GAP;
  }

  // Zoom to fit all the panels
  editor.zoomToFit({ animation: { duration: 300 } });
}

export function Whiteboard({ roomId, storyId }: WhiteboardProps) {
  const [editorInstance, setEditorInstance] = useState<Editor | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const store = useSync({
    uri: `${TLDRAW_WS_URL}/connect/${roomId}`,
    assets: inlineAssetStore,
  });

  const { data: chapters } = api.chapter.listByStory.useQuery(
    { storyId },
    { enabled: !!storyId }
  );

  const { data: panels } = api.panel.listByChapter.useQuery(
    { chapterId: selectedChapterId },
    { enabled: !!selectedChapterId }
  );

  const handleMount = useCallback((editor: Editor) => {
    setEditorInstance(editor);
  }, []);

  const handleLoadPanels = useCallback(async () => {
    if (!editorInstance || !panels || panels.length === 0) return;
    setLoading(true);
    try {
      await loadPanelsOntoCanvas(editorInstance, panels);
    } finally {
      setLoading(false);
    }
  }, [editorInstance, panels]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          className="select select-bordered select-sm"
          value={selectedChapterId}
          onChange={(e) => setSelectedChapterId(e.target.value)}
        >
          <option value="">Select chapter…</option>
          {chapters?.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!selectedChapterId || !panels || panels.length === 0 || loading}
          onClick={handleLoadPanels}
        >
          {loading ? "Loading…" : `Load panels${panels && panels.length > 0 ? ` (${panels.length})` : ""}`}
        </button>

        {selectedChapterId && panels && panels.length === 0 && (
          <span className="text-sm text-base-content/60">No panels in this chapter</span>
        )}
      </div>

      <div
        className="w-full rounded-lg border border-base-300 overflow-hidden"
        style={{ height: "70vh" }}
      >
        <Tldraw store={store} onMount={handleMount} />
      </div>
    </div>
  );
}
