"use client";

import { useEffect, useState, useImperativeHandle, forwardRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCursor from "@tiptap/extension-collaboration-cursor";
import * as Y from "yjs";
import { HocuspocusProvider } from "@hocuspocus/provider";

type HocuspocusProviderInstance = InstanceType<typeof HocuspocusProvider>;

type ScriptEditorProps = {
  documentId: string;
  wsUrl: string;
};

export type ScriptEditorRef = {
  getContent: () => string;
};

const getRandomColor = () => {
  const colors = ["#F24F13", "#F2921D", "#F2C230", "#8082A6", "#46334F"];
  return colors[Math.floor(Math.random() * colors.length)];
};

const getRandomName = () => {
  const names = ["Pen", "Ink", "Sketch", "Panel", "Draft", "Script"];
  return names[Math.floor(Math.random() * names.length)] + " " + Math.floor(Math.random() * 100);
};

export const ScriptEditor = forwardRef<ScriptEditorRef, ScriptEditorProps>(
  function ScriptEditor({ documentId, wsUrl }, ref) {
    const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          // @ts-expect-error -- Tiptap v3 removed `history` from StarterKit; Collaboration handles it
          history: false,
        }),
        Collaboration.configure({
          document: new Y.Doc(), // This will be overwritten by provider
        }),
        CollaborationCursor.configure({
          provider: null as unknown as HocuspocusProviderInstance,
          user: {
            name: getRandomName(),
            color: getRandomColor(),
          },
        }),
      ],
      editorProps: {
        attributes: {
          class: "textarea textarea-bordered w-full min-h-[300px] text-base p-4 rounded-lg border border-base-300 bg-base-100 prose prose-sm max-w-none focus:outline-none",
        },
      },
    });

    useEffect(() => {
      if (!editor) return;

      const ydoc = new Y.Doc();
      const provider = new HocuspocusProvider({
        url: wsUrl,
        name: documentId,
        document: ydoc,
      });

      provider.on("status", ({ status: s }: { status: string }) => {
        setStatus(
          s === "connected" ? "connected" : s === "disconnected" ? "disconnected" : "connecting"
        );
      });

      editor.setOptions({
        extensions: [
          StarterKit.configure({
            // @ts-expect-error -- Tiptap v3 removed `history` from StarterKit; Collaboration handles it
            history: false,
          }),
          Collaboration.configure({
            document: ydoc,
          }),
          CollaborationCursor.configure({
            provider: provider,
            user: {
              name: getRandomName(),
              color: getRandomColor(),
            },
          }),
        ],
      });

      return () => {
        provider.destroy();
        ydoc.destroy();
      };
    }, [editor, documentId, wsUrl]);

    useImperativeHandle(ref, () => ({
      getContent: () => {
        return editor?.getText() ?? "";
      },
    }), [editor]);

    if (!editor) {
      return (
        <div className="rounded-lg border border-base-300 bg-base-200 p-4 text-base-content/70">
          Initializing editor…
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span
              className={`badge badge-xs ${
                status === "connected"
                  ? "badge-success"
                  : status === "disconnected"
                    ? "badge-error"
                    : "badge-warning"
              }`}
            />
            <span className="text-xs font-medium text-base-content/60 uppercase tracking-wider">
              {status}
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`btn btn-xs ${editor.isActive("bold") ? "btn-primary" : "btn-ghost"}`}
            >
              B
            </button>
            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`btn btn-xs ${editor.isActive("italic") ? "btn-primary" : "btn-ghost"}`}
            >
              I
            </button>
            <button
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={`btn btn-xs ${editor.isActive("strike") ? "btn-primary" : "btn-ghost"}`}
            >
              S
            </button>
            <div className="divider divider-horizontal mx-1 h-4 self-center" />
            <button
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`btn btn-xs ${editor.isActive("bulletList") ? "btn-primary" : "btn-ghost"}`}
            >
              List
            </button>
            <button
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`btn btn-xs ${editor.isActive("heading", { level: 2 }) ? "btn-primary" : "btn-ghost"}`}
            >
              H2
            </button>
          </div>
        </div>

        <EditorContent editor={editor} />
      </div>
    );
  }
);
