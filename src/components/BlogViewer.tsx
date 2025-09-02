import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, Edit, Calendar, Clock, Share2 } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface BlogPost {
  id: string;
  title: string;
  content: string;
  tags: string[];
  image?: string;
  createdAt: Date;
  recipe?: any;
}

interface BlogViewerProps {
  blog: BlogPost;
  onBack: () => void;
  onEdit: () => void;
}

export function BlogViewer({ blog, onBack, onEdit }: BlogViewerProps) {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const estimateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.trim().split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  };

  const formatContent = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('# ')) {
        return <h1 key={index} className="text-3xl mb-6 text-orange-600 mt-8 first:mt-0">{line.substring(2)}</h1>;
      } else if (line.startsWith('## ')) {
        return <h2 key={index} className="text-2xl mb-4 text-orange-600 mt-8">{line.substring(3)}</h2>;
      } else if (line.startsWith('### ')) {
        return <h3 key={index} className="text-xl mb-3 text-orange-600 mt-6">{line.substring(4)}</h3>;
      } else if (line.startsWith('- ')) {
        return (
          <li key={index} className="ml-6 mb-2 flex items-start">
            <span className="text-orange-600 mr-2">•</span>
            <span>{line.substring(2)}</span>
          </li>
        );
      } else if (line.match(/^\d+\. /)) {
        const match = line.match(/^(\d+)\. (.+)$/);
        if (match) {
          return (
            <div key={index} className="mb-3 flex items-start">
              <span className="text-orange-600 mr-3 text-sm mt-1 min-w-[1.5rem]">{match[1]}.</span>
              <span>{match[2]}</span>
            </div>
          );
        }
        return <p key={index} className="mb-4">{line}</p>;
      } else if (line.trim() === '') {
        return <div key={index} className="mb-4"></div>;
      } else {
        return <p key={index} className="mb-4 leading-relaxed">{line}</p>;
      }
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog.title,
          text: `Check out this blog post: ${blog.title}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        // You could add a toast notification here
      } catch (err) {
        console.log('Error copying to clipboard:', err);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <Button
          variant="outline"
          onClick={onBack}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Blog List
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-3xl mb-4 text-orange-600 leading-tight">
                {blog.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatDate(blog.createdAt)}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {estimateReadingTime(blog.content)} min read
                </div>
                {blog.recipe && (
                  <Badge className="bg-orange-100 text-orange-800">
                    Recipe Post
                  </Badge>
                )}
              </div>

              {blog.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {blog.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex space-x-2 ml-4">
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="h-4 w-4" />
              </Button>
              <Button onClick={onEdit} className="bg-orange-600 hover:bg-orange-700">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>

          {blog.image && (
            <div className="mb-6">
              <ImageWithFallback
                src={blog.image}
                alt={blog.title}
                className="w-full h-64 sm:h-80 object-cover rounded-lg"
              />
            </div>
          )}
        </CardHeader>

        <CardContent>
          <article className="prose prose-lg max-w-none">
            <div className="text-gray-800 leading-relaxed">
              {formatContent(blog.content)}
            </div>
          </article>

          {blog.recipe && (
            <div className="mt-8 p-6 bg-orange-50 rounded-lg border-l-4 border-orange-600">
              <h3 className="text-lg text-orange-600 mb-3">Recipe Information</h3>
              <p className="text-sm text-gray-600">
                This blog post was created from a recipe generated by our AI assistant. 
                The recipe details have been incorporated into the blog content above.
              </p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Published on {formatDate(blog.createdAt)}
              </p>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-1" />
                  Share
                </Button>
                <Button size="sm" onClick={onEdit} className="bg-orange-600 hover:bg-orange-700">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit Post
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}