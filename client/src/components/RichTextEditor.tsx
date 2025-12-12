import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  Image,
  Heading1,
  Heading2,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing...",
  minHeight = "200px",
}: RichTextEditorProps) {
  const [mode, setMode] = useState<"write" | "preview">("write");

  const insertMarkdown = (prefix: string, suffix: string = prefix) => {
    const textarea = document.querySelector(
      "[data-testid='rich-text-input']"
    ) as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText =
      value.substring(0, start) +
      prefix +
      selectedText +
      suffix +
      value.substring(end);
    onChange(newText);
  };

  const tools = [
    { icon: Heading1, label: "Heading 1", action: () => insertMarkdown("# ", "") },
    { icon: Heading2, label: "Heading 2", action: () => insertMarkdown("## ", "") },
    { icon: Bold, label: "Bold", action: () => insertMarkdown("**") },
    { icon: Italic, label: "Italic", action: () => insertMarkdown("*") },
    { icon: Quote, label: "Quote", action: () => insertMarkdown("> ", "") },
    { icon: Code, label: "Code", action: () => insertMarkdown("`") },
    { icon: List, label: "Bullet List", action: () => insertMarkdown("- ", "") },
    { icon: ListOrdered, label: "Numbered List", action: () => insertMarkdown("1. ", "") },
    { icon: Link, label: "Link", action: () => insertMarkdown("[", "](url)") },
    { icon: Image, label: "Image", action: () => insertMarkdown("![alt](", ")") },
  ];

  const renderPreview = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, "<h3>$1</h3>")
      .replace(/^## (.*$)/gim, "<h2>$1</h2>")
      .replace(/^# (.*$)/gim, "<h1>$1</h1>")
      .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
      .replace(/\*(.*)\*/gim, "<em>$1</em>")
      .replace(/`(.*?)`/gim, "<code>$1</code>")
      .replace(/^> (.*$)/gim, "<blockquote>$1</blockquote>")
      .replace(/^- (.*$)/gim, "<li>$1</li>")
      .replace(/^\d+\. (.*$)/gim, "<li>$1</li>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>')
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/gim, '<img alt="$1" src="$2" />')
      .replace(/\n/gim, "<br />");
    return html;
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between border-b p-2 bg-muted/30">
        <div className="flex items-center gap-1 flex-wrap">
          {tools.map((tool) => (
            <Tooltip key={tool.label}>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={tool.action}
                  disabled={mode === "preview"}
                  className="h-8 w-8"
                >
                  <tool.icon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{tool.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant={mode === "write" ? "secondary" : "ghost"}
            onClick={() => setMode("write")}
          >
            Write
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "preview" ? "secondary" : "ghost"}
            onClick={() => setMode("preview")}
          >
            Preview
          </Button>
        </div>
      </div>

      {mode === "write" ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="border-0 rounded-none focus-visible:ring-0 resize-none"
          style={{ minHeight }}
          data-testid="rich-text-input"
        />
      ) : (
        <div
          className="p-4 prose prose-sm dark:prose-invert max-w-none"
          style={{ minHeight }}
          dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
        />
      )}
    </div>
  );
}
