import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import { TextArea } from '../../ui/Input'

// Simple Markdown to HTML converter (subset)
function parseMarkdown(md: string): string {
  return md
    .replace(/^# (.*)/gm, '<h1 class="text-2xl font-bold mb-2 mt-4">$1</h1>')
    .replace(/^## (.*)/gm, '<h2 class="text-xl font-bold mb-2 mt-4">$1</h2>')
    .replace(/^### (.*)/gm, '<h3 class="text-lg font-bold mb-1 mt-3">$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-surface text-green px-1 rounded font-mono text-sm">$1</code>')
    .replace(/^> (.*)/gm, '<blockquote class="border-l-4 border-border pl-4 text-muted my-2">$1</blockquote>')
    .replace(/^- (.*)/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/^(\d+)\. (.*)/gm, '<li class="ml-4 list-decimal">$2</li>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-cyan underline" target="_blank">$1</a>')
    .replace(/^---$/gm, '<hr class="border-border my-4" />')
    .replace(/\n\n/g, '</p><p class="mb-3">')
    .replace(/\n/g, '<br />')
}

const EXAMPLE = `# Hello Markdown

This is a **bold** and *italic* text with \`inline code\`.

## Features

- Item one
- Item two
- Item three

> A blockquote example

[Link example](https://example.com)

---

Paragraph one.

Paragraph two.
`

export default function MarkdownPreviewer() {
  const [input, setInput] = useState(EXAMPLE)

  return (
    <div className="max-w-5xl space-y-4">
      <ToolHeader title="Markdown Previewer" description="Live Markdown to HTML preview with GitHub-style rendering." />
      <div className="grid grid-cols-2 gap-4 h-[calc(100vh-240px)] min-h-[400px]">
        <TextArea
          label="Markdown Source"
          value={input}
          onChange={e => setInput(e.target.value)}
          className="h-full !resize-none"
          style={{ height: '100%' }}
        />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono text-muted uppercase tracking-wider">Preview</span>
          <div
            className="flex-1 bg-bg border border-border rounded p-4 overflow-auto text-primary prose prose-invert max-w-none text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: '<p class="mb-3">' + parseMarkdown(input) + '</p>' }}
          />
        </div>
      </div>
    </div>
  )
}
