import { useState, useEffect } from "react";
import { AuthForm } from "./components/AuthForm";
import { Navigation } from "./components/Navigation";
import { RecipeAI } from "./components/RecipeAI";
import { BlogCreator } from "./components/BlogCreator";
import { BlogList } from "./components/BlogList";
import { BlogViewer } from "./components/BlogViewer";

interface User {
  id: string;
  name: string;
  email: string;
}

interface BlogPost {
  id: string;
  title: string;
  content: string;
  tags: string[];
  image?: string;
  createdAt: Date;
  recipe?: any;
}

type View = 'recipes' | 'create-blog' | 'my-blogs' | 'view-blog' | 'edit-blog';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [currentView, setCurrentView] = useState<View>('recipes');
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [currentBlog, setCurrentBlog] = useState<BlogPost | null>(null);
  const [prefilledRecipe, setPrefilledRecipe] = useState<any>(null);

  // Load data from localStorage on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('kitchen-kravings-user');
    const savedBlogs = localStorage.getItem('kitchen-kravings-blogs');

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    if (savedBlogs) {
      const parsedBlogs = JSON.parse(savedBlogs).map((blog: any) => ({
        ...blog,
        createdAt: new Date(blog.createdAt)
      }));
      setBlogs(parsedBlogs);
    }
  }, []);

  // Save blogs to localStorage whenever blogs change
  useEffect(() => {
    if (user) {
      localStorage.setItem('kitchen-kravings-blogs', JSON.stringify(blogs));
    }
  }, [blogs, user]);

  const handleAuth = (email: string, password: string, name?: string) => {
    // Mock authentication - in real app, this would call an API
    const newUser: User = {
      id: Date.now().toString(),
      name: name || email.split('@')[0],
      email
    };

    setUser(newUser);
    localStorage.setItem('kitchen-kravings-user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('recipes');
    localStorage.removeItem('kitchen-kravings-user');
    localStorage.removeItem('kitchen-kravings-blogs');
    setBlogs([]);
  };

  const handleCreateBlogFromRecipe = (recipe: any) => {
    setPrefilledRecipe(recipe);
    setCurrentView('create-blog');
  };

  const handleSaveBlog = (blogData: Omit<BlogPost, 'id' | 'createdAt'>) => {
    const newBlog: BlogPost = {
      ...blogData,
      id: Date.now().toString(),
      createdAt: new Date()
    };

    if (currentBlog) {
      // Editing existing blog
      setBlogs(blogs.map(blog =>
        blog.id === currentBlog.id
          ? { ...newBlog, id: currentBlog.id, createdAt: currentBlog.createdAt }
          : blog
      ));
    } else {
      // Creating new blog
      setBlogs([newBlog, ...blogs]);
    }

    setCurrentView('my-blogs');
    setCurrentBlog(null);
    setPrefilledRecipe(null);
  };

  const handleEditBlog = (blog: BlogPost) => {
    setCurrentBlog(blog);
    setPrefilledRecipe(blog.recipe || null);
    setCurrentView('edit-blog');
  };

  const handleDeleteBlog = (blogId: string) => {
    setBlogs(blogs.filter(blog => blog.id !== blogId));
  };

  const handleViewBlog = (blog: BlogPost) => {
    setCurrentBlog(blog);
    setCurrentView('view-blog');
  };

  const handleCancelBlogCreation = () => {
    setCurrentView('my-blogs');
    setCurrentBlog(null);
    setPrefilledRecipe(null);
  };

  const handleBackToBlogList = () => {
    setCurrentView('my-blogs');
    setCurrentBlog(null);
  };

  const handleStartNewBlog = () => {
    setCurrentBlog(null);
    setPrefilledRecipe(null);
    setCurrentView('create-blog');
  };

  // Show authentication form if user is not logged in
  if (!user) {
    return (
      <AuthForm
        mode={authMode}
        onSubmit={handleAuth}
        onToggleMode={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
      />
    );
  }

  // Main application interface
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation
        activeView={currentView}
        onViewChange={(view: View) => setCurrentView(view)}
        onLogout={handleLogout}
        userName={user.name}
      />

      <main className="py-6">
        {currentView === 'recipes' && (
          <RecipeAI onCreateBlogFromRecipe={handleCreateBlogFromRecipe} />
        )}

        {(currentView === 'create-blog' || currentView === 'edit-blog') && (
          <BlogCreator
            prefilledRecipe={prefilledRecipe}
            onSave={handleSaveBlog}
            onCancel={handleCancelBlogCreation}
          />
        )}

        {currentView === 'my-blogs' && (
          <BlogList
            blogs={blogs}
            onCreateNew={handleStartNewBlog}
            onEdit={handleEditBlog}
            onDelete={handleDeleteBlog}
            onView={handleViewBlog}
          />
        )}

        {currentView === 'view-blog' && currentBlog && (
          <BlogViewer
            blog={currentBlog}
            onBack={handleBackToBlogList}
            onEdit={() => handleEditBlog(currentBlog)}
          />
        )}
      </main>
    </div>
  );
}