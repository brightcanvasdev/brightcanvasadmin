import React, { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { toast } from "react-toastify";
import { FileService } from "../services/firebaseServices";

const RichTextEditor = ({ value, onChange }) => {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false } }),
      Image,
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    editorProps: { attributes: { class: "rich-text", "aria-label": "Blog content" } },
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      h2: editor?.isActive("heading", { level: 2 }),
      h3: editor?.isActive("heading", { level: 3 }),
      bold: editor?.isActive("bold"),
      italic: editor?.isActive("italic"),
      bullet: editor?.isActive("bulletList"),
      ordered: editor?.isActive("orderedList"),
      quote: editor?.isActive("blockquote"),
      link: editor?.isActive("link"),
    }),
  });
  if (!editor) return null;
  const run = (fn) => () => fn(editor.chain().focus()).run();

  const addLink = () => {
    const url = window.prompt("Link address (leave empty to remove)", editor.getAttributes("link").href || "https://");
    if (url === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!url || url === "https://") chain.unsetLink().run();
    else chain.setLink({ href: url }).run();
  };
  const addImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      toast.warn("Please choose an image under 10MB");
      return;
    }
    const alt = window.prompt("Describe this image in a few words (helps search and screen readers)", "");
    setUploading(true);
    try {
      const src = await FileService.uploadImage(file);
      editor.chain().focus().setImage({ src, alt: alt || "" }).run();
    } catch {
      toast.error("Image upload failed. Check the Cloudinary settings.");
    } finally {
      setUploading(false);
    }
  };

  const buttons = [
    ["Heading", run((c) => c.toggleHeading({ level: 2 })), active.h2],
    ["Subheading", run((c) => c.toggleHeading({ level: 3 })), active.h3],
    ["Bold", run((c) => c.toggleBold()), active.bold],
    ["Italic", run((c) => c.toggleItalic()), active.italic],
    ["Bullets", run((c) => c.toggleBulletList()), active.bullet],
    ["Numbers", run((c) => c.toggleOrderedList()), active.ordered],
    ["Quote", run((c) => c.toggleBlockquote()), active.quote],
    ["Link", addLink, active.link],
    [uploading ? "Uploading..." : "Image", () => fileInput.current.click(), false],
    ["Undo", run((c) => c.undo()), false],
    ["Redo", run((c) => c.redo()), false],
  ];

  return (
    <div className="border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
      <div className="flex flex-wrap gap-1 p-2 bg-slate-50 border-b border-slate-300">
        {buttons.map(([label, onClick, on]) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            aria-pressed={Boolean(on)}
            className={`px-3 py-1.5 rounded text-sm ${on ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-200"}`}
          >
            {label}
          </button>
        ))}
        <input ref={fileInput} type="file" accept="image/*" onChange={addImage} className="hidden" />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};
export default RichTextEditor;
