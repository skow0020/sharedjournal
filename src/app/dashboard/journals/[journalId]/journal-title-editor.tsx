type JournalTitleEditorProps = {
  title: string
}

export function JournalTitleEditor({ title }: JournalTitleEditorProps) {
  return (
    <h1
      className="line-clamp-2 text-3xl font-semibold tracking-tight break-words sm:line-clamp-none sm:text-4xl"
      title={title}
    >
      {title}
    </h1>
  )
}
