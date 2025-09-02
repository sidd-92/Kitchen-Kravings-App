import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Save, Eye, Image as ImageIcon, X, Clock, Calendar } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { EditorToolbar } from "./EditorToolbar";

interface BlogPost {
  id: string;
  title: string;
  content: string;
  tags: string[];
  image?: string;
  createdAt: Date;
  recipe?: any;
}

interface BlogCreatorProps {
  prefilledRecipe?: any;
  onSave: (blogPost: Omit<BlogPost, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export function BlogCreator({ prefilledRecipe, onSave, onCancel }: BlogCreatorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [image, setImage] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null) as React.RefObject<HTMLTextAreaElement>;

  useEffect(() => {
    if (prefilledRecipe) {
      setTitle(`How to Make ${prefilledRecipe.title}`);

      const recipeContent = `
# ${prefilledRecipe.title}

This delicious recipe is perfect for any occasion. Let me share with you my favorite way to prepare this amazing dish.

## Ingredients

${prefilledRecipe.ingredients.map((ingredient: string) => `- ${ingredient}`).join('\n')}

## Instructions

${prefilledRecipe.instructions.map((instruction: string, index: number) => `${index + 1}. ${instruction}`).join('\n\n')}

## Tips & Variations

- You can customize this recipe by adding your favorite herbs and spices
- For a healthier version, try substituting some ingredients with their low-fat alternatives
- This recipe serves 4 people and takes approximately 30 minutes to prepare

Enjoy your homemade ${prefilledRecipe.title}! Don't forget to share your results and let me know how it turned out.
      `.trim();

      setContent(recipeContent);
      setTags(['recipe', 'cooking', 'homemade']);
    }
  }, [prefilledRecipe]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Preview shortcut (Ctrl/Cmd + P)
      if ((e.ctrlKey || e.metaKey) && e.key === 'p' && !isPreview) {
        e.preventDefault();
        if (title.trim() && content.trim()) {
          setIsPreview(true);
        }
      }
      // Escape key to exit preview
      if (e.key === 'Escape' && isPreview) {
        setIsPreview(false);
      }

      // Editor shortcuts (only when textarea is focused)
      if (textareaRef.current === document.activeElement && !isPreview) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
          e.preventDefault();
          insertFormattingAtCursor("**", "**", "bold text");
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
          e.preventDefault();
          insertFormattingAtCursor("*", "*", "italic text");
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
          e.preventDefault();
          if (title.trim() && content.trim()) {
            handleSave();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [title, content, isPreview]);

  const insertFormattingAtCursor = (before: string, after: string, placeholder: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const textToInsert = selectedText || placeholder;

    const newContent = content.substring(0, start) + before + textToInsert + after + content.substring(end);
    setContent(newContent);

    // Set cursor position after insertion
    setTimeout(() => {
      const newPosition = start + before.length + textToInsert.length;
      textarea.focus();
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const handleAddTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim())) {
      setTags([...tags, currentTag.trim()]);
      setCurrentTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;

    onSave({
      title: title.trim(),
      content: content.trim(),
      tags,
      image: image || undefined,
      recipe: prefilledRecipe
    });
  };

  const formatContent = (text: string) => {
    const lines = text.split('\n');
    const result: React.ReactElement[] = [];
    let inList = false;
    let inOrderedList = false;
    let listItems: React.ReactElement[] = [];

    const flushList = () => {
      if (listItems.length > 0) {
        if (inList) {
          result.push(
            <ul key={`ul-${result.length}`} className="list-none space-y-2 mb-4">
              {listItems}
            </ul>
          );
        } else if (inOrderedList) {
          result.push(
            <ol key={`ol-${result.length}`} className="space-y-2 mb-4">
              {listItems}
            </ol>
          );
        }
        listItems = [];
        inList = false;
        inOrderedList = false;
      }
    };

    const processInlineFormatting = (text: string) => {
      // Process bold **text**
      text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // Process italic *text*
      text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      // Process strikethrough ~~text~~
      text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
      // Process underline <u>text</u> (already HTML)
      // Process inline code `code`
      text = text.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm">$1</code>');
      // Process links [text](url)
      text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-orange-600 hover:text-orange-700 underline">$1</a>');

      return text;
    };

    lines.forEach((line, index) => {
      if (line.startsWith('# ')) {
        flushList();
        result.push(<h1 key={index} className="text-3xl mb-6 text-orange-600 mt-8 first:mt-0">{line.substring(2)}</h1>);
      } else if (line.startsWith('## ')) {
        flushList();
        result.push(<h2 key={index} className="text-2xl mb-4 text-orange-600 mt-8">{line.substring(3)}</h2>);
      } else if (line.startsWith('### ')) {
        flushList();
        result.push(<h3 key={index} className="text-xl mb-3 text-orange-600 mt-6">{line.substring(4)}</h3>);
      } else if (line.startsWith('> ')) {
        flushList();
        result.push(
          <blockquote key={index} className="border-l-4 border-orange-300 pl-4 italic text-gray-600 mb-4">
            <span dangerouslySetInnerHTML={{ __html: processInlineFormatting(line.substring(2)) }} />
          </blockquote>
        );
      } else if (line.startsWith('- ')) {
        if (!inList) {
          flushList();
          inList = true;
        }
        listItems.push(
          <li key={index} className="flex items-start">
            <span className="text-orange-600 mr-3 mt-1">•</span>
            <span className="flex-1" dangerouslySetInnerHTML={{ __html: processInlineFormatting(line.substring(2)) }} />
          </li>
        );
      } else if (line.match(/^\d+\. /)) {
        if (!inOrderedList) {
          flushList();
          inOrderedList = true;
        }
        const match = line.match(/^(\d+)\. (.+)$/);
        if (match) {
          listItems.push(
            <li key={index} className="flex items-start">
              <span className="text-orange-600 mr-3 mt-1 min-w-[1.5rem]">{match[1]}.</span>
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: processInlineFormatting(match[2]) }} />
            </li>
          );
        }
      } else if (line.startsWith('![')) {
        flushList();
        const match = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (match) {
          result.push(
            <div key={index} className="mb-6">
              <ImageWithFallback
                src={match[2]}
                alt={match[1]}
                className="w-full max-w-lg mx-auto rounded-lg shadow-md"
              />
              {match[1] && <p className="text-center text-sm text-gray-600 mt-2">{match[1]}</p>}
            </div>
          );
        }
      } else if (line.trim() === '') {
        flushList();
        result.push(<div key={index} className="mb-4"></div>);
      } else if (line.trim() !== '') {
        flushList();
        result.push(
          <p key={index} className="mb-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: processInlineFormatting(line) }} />
        );
      }
    });

    flushList(); // Don't forget to flush any remaining list
    return result;
  };

  if (isPreview) {
    const estimateReadingTime = (text: string) => {
      const wordsPerMinute = 200;
      const words = text.trim().split(/\s+/).length;
      return Math.ceil(words / wordsPerMinute);
    };

    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(date);
    };

    return (
      <div className="max-w-4xl mx-auto p-4">
        <Card className="shadow-lg">
          <CardHeader className="pb-4 border-b">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-orange-600">Preview Mode</CardTitle>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => setIsPreview(false)}>
                  Edit
                </Button>
                <Button onClick={handleSave} className="bg-orange-600 hover:bg-orange-700">
                  <Save className="h-4 w-4 mr-2" />
                  Save Blog Post
                </Button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              This is how your blog post will appear to readers. Review the content and formatting before saving.
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {/* Blog Post Preview */}
            <div className="bg-white">
              <article className="max-w-none p-8">
                {/* Header Section */}
                <header className="mb-8">
                  <h1 className="text-4xl mb-4 text-orange-600 leading-tight">
                    {title || "Untitled Blog Post"}
                  </h1>

                  {/* Meta Information */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-6">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>Published on {formatDate(new Date())}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{estimateReadingTime(content)} min read</span>
                    </div>
                    {prefilledRecipe && (
                      <Badge className="bg-orange-100 text-orange-800">
                        Recipe Post
                      </Badge>
                    )}
                  </div>

                  {/* Tags */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-sm border-orange-200 text-orange-700">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Featured Image */}
                  {image && (
                    <div className="mb-8">
                      <ImageWithFallback
                        src={image}
                        alt={title}
                        className="w-full h-80 object-cover rounded-lg shadow-md"
                      />
                    </div>
                  )}
                </header>

                {/* Content */}
                <div className="prose-lg max-w-none text-gray-800">
                  {content ? formatContent(content) : (
                    <p className="text-gray-400 italic">No content yet. Start writing your blog post!</p>
                  )}
                </div>

                {/* Recipe Information Footer */}
                {prefilledRecipe && (
                  <div className="mt-12 p-6 bg-orange-50 rounded-lg border-l-4 border-orange-600">
                    <h3 className="text-lg text-orange-600 mb-3">Recipe Information</h3>
                    <p className="text-sm text-gray-600">
                      This blog post was created from a recipe generated by our AI assistant.
                      The recipe details have been incorporated into the blog content above.
                    </p>
                  </div>
                )}

                {/* Footer */}
                <footer className="mt-12 pt-8 border-t border-gray-200">
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <p>Draft created on {formatDate(new Date())}</p>
                    <div className="flex space-x-4">
                      <span>{content.trim().split(/\s+/).length} words</span>
                      <span>{estimateReadingTime(content)} min read</span>
                    </div>
                  </div>
                </footer>
              </article>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>
              {prefilledRecipe ? 'Create Blog from Recipe' : 'Create New Blog Post'}
            </CardTitle>
            <div className="space-x-2">
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsPreview(true)}
                disabled={!title.trim() || !content.trim()}
              >
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button
                onClick={handleSave}
                disabled={!title.trim() || !content.trim()}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your blog post title..."
              className="text-lg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Featured Image URL (optional)</Label>
            <div className="flex space-x-2">
              <Input
                id="image"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
              <Button variant="outline" size="icon">
                <ImageIcon className="h-4 w-4" />
              </Button>
            </div>
            {image && (
              <div className="mt-2">
                <ImageWithFallback
                  src={image}
                  alt="Preview"
                  className="w-32 h-24 object-cover rounded border"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex space-x-2">
              <Input
                id="tags"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyPress={handleTagKeyPress}
                placeholder="Add a tag..."
              />
              <Button onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map(tag => (
                  <Badge
                    key={tag}
                    className="bg-orange-100 text-orange-800 flex items-center gap-1"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:bg-orange-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>

            {/* Editor Toolbar */}
            <EditorToolbar
              textareaRef={textareaRef}
              content={content}
              onContentChange={setContent}
            />

            <Textarea
              ref={textareaRef}
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog post content here... Use the toolbar above for formatting or type Markdown directly."
              className="min-h-[400px] font-mono text-sm resize-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />

            <div className="flex justify-between items-start text-sm text-gray-500">
              <div className="space-y-1">
                <p>Use the toolbar above for easy formatting, or type Markdown directly.</p>
                <p>Shortcuts: <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+B</kbd> bold, <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+I</kbd> italic, <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+P</kbd> preview, <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+S</kbd> save</p>
              </div>

              {content.trim() && (
                <div className="flex items-center space-x-4 text-right">
                  <div className="flex items-center space-x-1">
                    <span>{content.trim().split(/\s+/).length}</span>
                    <span className="text-xs">words</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{Math.ceil(content.trim().split(/\s+/).length / 200)}</span>
                    <span className="text-xs">min read</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}