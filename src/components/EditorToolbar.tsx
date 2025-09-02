import { useRef } from "react";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link,
  Quote,
  Code,
  Image as ImageIcon,
  Type,
  AlignLeft,
  Strikethrough,
  FileText
} from "lucide-react";

interface EditorToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  content: string;
  onContentChange: (content: string) => void;
}

export function EditorToolbar({ textareaRef, content, onContentChange }: EditorToolbarProps) {
  const insertText = (before: string, after: string = "", placeholder: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const textToInsert = selectedText || placeholder;
    
    const newText = content.substring(0, start) + before + textToInsert + after + content.substring(end);
    onContentChange(newText);

    // Set cursor position after insertion
    setTimeout(() => {
      const newPosition = start + before.length + textToInsert.length;
      textarea.focus();
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const insertLineText = (prefix: string, placeholder: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Find the start of the current line
    const lineStart = content.lastIndexOf('\n', start - 1) + 1;
    const lineEnd = content.indexOf('\n', end);
    const actualLineEnd = lineEnd === -1 ? content.length : lineEnd;
    
    const selectedText = content.substring(lineStart, actualLineEnd);
    const textToInsert = selectedText.trim() || placeholder;
    
    const newLine = prefix + textToInsert;
    const newText = content.substring(0, lineStart) + newLine + content.substring(actualLineEnd);
    
    onContentChange(newText);

    // Set cursor position after insertion
    setTimeout(() => {
      const newPosition = lineStart + prefix.length + textToInsert.length;
      textarea.focus();
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const insertList = (isOrdered: boolean = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const prefix = isOrdered ? "1. " : "- ";
    
    // Check if we're at the start of a line or need a new line
    const needsNewLine = start > 0 && content[start - 1] !== '\n';
    const prefixWithNewLine = needsNewLine ? "\n" + prefix : prefix;
    
    insertText(prefixWithNewLine, "", "List item");
  };

  const toolbarButtons = [
    {
      group: "text",
      buttons: [
        {
          icon: Bold,
          label: "Bold",
          shortcut: "Ctrl+B",
          action: () => insertText("**", "**", "bold text")
        },
        {
          icon: Italic,
          label: "Italic",
          shortcut: "Ctrl+I",
          action: () => insertText("*", "*", "italic text")
        },
        {
          icon: Strikethrough,
          label: "Strikethrough",
          action: () => insertText("~~", "~~", "strikethrough text")
        },
        {
          icon: Underline,
          label: "Underline",
          action: () => insertText("<u>", "</u>", "underlined text")
        }
      ]
    },
    {
      group: "headings",
      buttons: [
        {
          icon: Heading1,
          label: "Heading 1",
          action: () => insertLineText("# ", "Heading 1")
        },
        {
          icon: Heading2,
          label: "Heading 2",
          action: () => insertLineText("## ", "Heading 2")
        },
        {
          icon: Heading3,
          label: "Heading 3",
          action: () => insertLineText("### ", "Heading 3")
        }
      ]
    },
    {
      group: "lists",
      buttons: [
        {
          icon: List,
          label: "Bullet List",
          action: () => insertList(false)
        },
        {
          icon: ListOrdered,
          label: "Numbered List",
          action: () => insertList(true)
        }
      ]
    },
    {
      group: "content",
      buttons: [
        {
          icon: Link,
          label: "Link",
          action: () => insertText("[", "](https://example.com)", "link text")
        },
        {
          icon: ImageIcon,
          label: "Image",
          action: () => insertText("![", "](https://example.com/image.jpg)", "alt text")
        },
        {
          icon: Quote,
          label: "Quote",
          action: () => insertLineText("> ", "Quote text")
        },
        {
          icon: Code,
          label: "Code",
          action: () => insertText("`", "`", "code")
        }
      ]
    }
  ];

  return (
    <TooltipProvider>
      <div className="border rounded-lg p-2 bg-gray-50 flex flex-wrap items-center gap-1">
        {toolbarButtons.map((group, groupIndex) => (
          <div key={group.group} className="flex items-center gap-1">
            {group.buttons.map((button, buttonIndex) => (
              <Tooltip key={buttonIndex}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={button.action}
                    className="h-8 w-8 p-0 hover:bg-orange-100 hover:text-orange-700"
                  >
                    <button.icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{button.label}</p>
                  {button.shortcut && (
                    <p className="text-xs text-gray-500 mt-1">{button.shortcut}</p>
                  )}
                </TooltipContent>
              </Tooltip>
            ))}
            {groupIndex < toolbarButtons.length - 1 && (
              <Separator orientation="vertical" className="h-6 mx-1" />
            )}
          </div>
        ))}
        
        {/* Quick Templates */}
        <Separator orientation="vertical" className="h-6 mx-1" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const template = `# Recipe Title

This delicious recipe is perfect for any occasion.

## Ingredients

- Ingredient 1
- Ingredient 2
- Ingredient 3

## Instructions

1. Step 1 instructions
2. Step 2 instructions
3. Step 3 instructions

## Tips

- Helpful tip 1
- Helpful tip 2

Enjoy your homemade creation!`;
                onContentChange(template);
              }}
              className="h-8 px-2 text-xs hover:bg-orange-100 hover:text-orange-700"
            >
              <FileText className="h-4 w-4 mr-1" />
              Recipe Template
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Insert Recipe Template</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}