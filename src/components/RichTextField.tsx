import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Undo2 } from "lucide-react";
import { richTextHtml } from "../richText";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export default function RichTextField({ label, value, onChange, placeholder }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: richTextHtml(value),
    parseOptions: { preserveWhitespace: "full" },
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : richTextHtml(current.getHTML())),
  });

  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const html = richTextHtml(value);
    if (editor.getHTML() !== html) editor.commands.setContent(html, { emitUpdate: false, parseOptions: { preserveWhitespace: "full" } });
  }, [editor, value]);

  const buttons = [
    { label: "加粗", Icon: Bold, action: () => editor?.chain().focus().toggleBold().run(), active: editor?.isActive("bold") },
    { label: "斜体", Icon: Italic, action: () => editor?.chain().focus().toggleItalic().run(), active: editor?.isActive("italic") },
    { label: "无序列表", Icon: List, action: () => editor?.chain().focus().toggleBulletList().run(), active: editor?.isActive("bulletList") },
    { label: "有序列表", Icon: ListOrdered, action: () => editor?.chain().focus().toggleOrderedList().run(), active: editor?.isActive("orderedList") },
    { label: "撤销", Icon: Undo2, action: () => editor?.chain().focus().undo().run(), active: false },
    { label: "重做", Icon: Redo2, action: () => editor?.chain().focus().redo().run(), active: false },
  ];

  return (
    <div className="rich-field">
      <span className="field-label">{label}</span>
      <div className="rich-editor">
        <div className="rich-toolbar" role="toolbar" aria-label={label + "格式"}>
          {buttons.map(({ label: buttonLabel, Icon, action, active }) => (
            <button
              type="button"
              key={buttonLabel}
              title={buttonLabel}
              aria-label={buttonLabel}
              aria-pressed={active}
              disabled={!editor}
              onMouseDown={(event) => event.preventDefault()}
              onClick={action}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
        <EditorContent editor={editor} className="rich-input" aria-label={label} data-placeholder={placeholder} />
      </div>
    </div>
  );
}
