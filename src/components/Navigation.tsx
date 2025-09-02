import { useState } from "react";
import { Button } from "./ui/button";
import { ChefHat, MessageSquare, PenTool, BookOpen, LogOut, Menu, X } from "lucide-react";


interface NavigationProps {
  activeView: 'recipes' | 'create-blog' | 'my-blogs' | 'view-blog' | 'edit-blog';
  onViewChange: (view: 'recipes' | 'create-blog' | 'my-blogs' | 'view-blog' | 'edit-blog') => void;
  onLogout: () => void;
  userName: string;
}

export function Navigation({ activeView, onViewChange, onLogout, userName }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems: { id: 'recipes' | 'create-blog' | 'my-blogs' | 'view-blog' | 'edit-blog', label: string, icon: any }[] = [
    { id: 'recipes', label: 'Recipe AI', icon: ChefHat },
    { id: 'create-blog', label: 'Create Blog', icon: PenTool },
    { id: 'my-blogs', label: 'My Blogs', icon: BookOpen },
  ];

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <ChefHat className="h-8 w-8 text-orange-600" />
            <span className="text-xl text-orange-600">Kitchen Kravings</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={activeView === item.id ? "default" : "ghost"}
                onClick={() => onViewChange(item.id)}
                className={`flex items-center space-x-2 ${activeView === item.id ? 'bg-orange-600 hover:bg-orange-700' : ''
                  }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Button>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {userName}</span>
            <Button
              variant="ghost"
              onClick={onLogout}
              className="flex items-center space-x-2 text-red-600 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="space-y-2">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeView === item.id ? "default" : "ghost"}
                  onClick={() => {
                    onViewChange(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-2 justify-start ${activeView === item.id ? 'bg-orange-600 hover:bg-orange-700' : ''
                    }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Button>
              ))}
              <div className="pt-2 border-t">
                <p className="text-sm text-gray-600 px-3 py-1">Welcome, {userName}</p>
                <Button
                  variant="ghost"
                  onClick={onLogout}
                  className="w-full flex items-center space-x-2 justify-start text-red-600 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}