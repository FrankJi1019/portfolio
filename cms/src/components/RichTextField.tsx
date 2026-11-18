import { useEffect, useRef, type ReactNode } from "react"
import { useEditor, useEditorState, EditorContent, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faBold, faItalic, faUnderline, faListUl, faListOl, faLink } from "@fortawesome/free-solid-svg-icons"
import { toRichTextHtml, normaliseLinkUrl, type LegacyTextStyle } from "../utils/rich-text"

interface RichTextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  legacyTextStyle: LegacyTextStyle
  tall?: boolean
  fill?: boolean
  className?: string
  disabled?: boolean
}

// Only enables the formatting the sanitiser keeps, so the editor never shows markup that would be stripped on save.
const extensions = [
  StarterKit.configure({
    heading: { levels: [3, 4] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    trailingNode: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      protocols: ["mailto"],
      HTMLAttributes: { target: null, rel: null },
    },
  }),
]

const ToolbarButton = ({ label, isActive, onClick, children }: { label: string; isActive: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={isActive}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={`h-7 min-w-7 px-1.5 inline-flex items-center justify-center rounded-md text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${isActive ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300" : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
  >
    {children}
  </button>
)

const promptForLink = (editor: Editor) => {
  const currentUrl = editor.getAttributes("link").href as string | undefined
  const input = window.prompt("Link URL (leave empty to remove the link)", currentUrl ?? "https://")
  if (input === null) return

  const chain = editor.chain().focus().extendMarkRange("link")
  if (!input.trim()) {
    chain.unsetLink().run()
    return
  }

  const url = normaliseLinkUrl(input)
  if (!url) {
    window.alert("Links must start with http://, https:// or mailto:")
    return
  }
  chain.setLink({ href: url }).run()
}

const Toolbar = ({ editor }: { editor: Editor }) => {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isBold: editor.isActive("bold"),
      isItalic: editor.isActive("italic"),
      isUnderline: editor.isActive("underline"),
      isHeading3: editor.isActive("heading", { level: 3 }),
      isHeading4: editor.isActive("heading", { level: 4 }),
      isBulletList: editor.isActive("bulletList"),
      isOrderedList: editor.isActive("orderedList"),
      isLink: editor.isActive("link"),
    }),
  })

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 dark:border-gray-700 px-2 py-1.5">
      <ToolbarButton label="Bold" isActive={state.isBold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <FontAwesomeIcon icon={faBold} />
      </ToolbarButton>
      <ToolbarButton label="Italic" isActive={state.isItalic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <FontAwesomeIcon icon={faItalic} />
      </ToolbarButton>
      <ToolbarButton label="Underline" isActive={state.isUnderline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <FontAwesomeIcon icon={faUnderline} />
      </ToolbarButton>
      <span className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
      <ToolbarButton label="Heading 3" isActive={state.isHeading3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        H3
      </ToolbarButton>
      <ToolbarButton label="Heading 4" isActive={state.isHeading4} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
        H4
      </ToolbarButton>
      <span className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
      <ToolbarButton label="Bullet list" isActive={state.isBulletList} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <FontAwesomeIcon icon={faListUl} />
      </ToolbarButton>
      <ToolbarButton label="Numbered list" isActive={state.isOrderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <FontAwesomeIcon icon={faListOl} />
      </ToolbarButton>
      <span className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
      <ToolbarButton label="Link" isActive={state.isLink} onClick={() => promptForLink(editor)}>
        <FontAwesomeIcon icon={faLink} />
      </ToolbarButton>
    </div>
  )
}

export const RichTextField = ({ label, value, onChange, legacyTextStyle, tall, fill, className = "", disabled }: RichTextFieldProps) => {
  // The last HTML this editor emitted. Lets external changes (revert, reset) through
  // without rewriting the editor on every keystroke.
  const lastEmittedRef = useRef(value)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const editor = useEditor({
    extensions,
    content: toRichTextHtml(value, legacyTextStyle),
    editable: !disabled,
    shouldRerenderOnTransaction: false,
    // Only user edits reach the form, so loading legacy text never marks the form as dirty.
    onUpdate: ({ editor }) => {
      const html = editor.isEmpty ? "" : editor.getHTML()
      lastEmittedRef.current = html
      onChangeRef.current(html)
    },
  })

  useEffect(() => {
    if (value === lastEmittedRef.current) return
    lastEmittedRef.current = value
    editor.commands.setContent(toRichTextHtml(value, legacyTextStyle), { emitUpdate: false })
  }, [editor, value, legacyTextStyle])

  useEffect(() => {
    editor.setEditable(!disabled, false)
  }, [editor, disabled])

  const heightStyles = fill ? "flex-1 min-h-0" : tall ? "min-h-36" : "min-h-20"

  return (
    <div className={`${fill ? "flex flex-col" : "block"} ${className}`}>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2 block">{label}</span>
      <div
        className={`flex flex-col border rounded-xl bg-gray-50/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus-within:bg-white dark:focus-within:bg-gray-800 focus-within:ring-2 focus-within:ring-blue-500/10 focus-within:border-blue-400 dark:focus-within:border-blue-500 transition-all ${fill ? "flex-1 min-h-0" : ""} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        {!disabled && <Toolbar editor={editor} />}
        <EditorContent
          editor={editor}
          aria-label={label}
          className={`rich-text-editor overflow-y-auto px-4 py-3 text-sm dark:text-gray-100 ${heightStyles}`}
        />
      </div>
    </div>
  )
}
