import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Send, Bot, User, PenTool } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import React from "react";
interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  recipe?: {
    title: string;
    ingredients: string[];
    instructions: string[];
    image?: string;
  };
}

interface RecipeAIProps {
  onCreateBlogFromRecipe: (recipe: any) => void;
}

export function RecipeAI({ onCreateBlogFromRecipe }: RecipeAIProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hello! I'm your Recipe AI assistant. Ask me anything about recipes, cooking tips, or ingredients!"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const generateMockRecipe = (query: string) => {
    // Mock recipe generation based on query
    const recipes = {
      "pasta": {
        title: "Creamy Garlic Pasta",
        ingredients: [
          "12 oz fettuccine pasta",
          "4 cloves garlic, minced",
          "1 cup heavy cream",
          "1/2 cup parmesan cheese",
          "2 tbsp olive oil",
          "Salt and pepper to taste",
          "Fresh parsley for garnish"
        ],
        instructions: [
          "Cook pasta according to package directions.",
          "Heat olive oil in a large pan and sauté garlic until fragrant.",
          "Add heavy cream and bring to a simmer.",
          "Stir in parmesan cheese until melted.",
          "Toss with cooked pasta and season with salt and pepper.",
          "Garnish with fresh parsley and serve immediately."
        ]
      },
      "chicken": {
        title: "Herb-Crusted Chicken Breast",
        ingredients: [
          "4 chicken breasts",
          "2 tbsp olive oil",
          "1 tsp dried thyme",
          "1 tsp dried rosemary",
          "1 tsp garlic powder",
          "Salt and pepper to taste",
          "Lemon wedges for serving"
        ],
        instructions: [
          "Preheat oven to 375°F (190°C).",
          "Mix herbs, garlic powder, salt, and pepper in a bowl.",
          "Rub chicken with olive oil and coat with herb mixture.",
          "Place on baking sheet and bake for 25-30 minutes.",
          "Check internal temperature reaches 165°F (74°C).",
          "Rest for 5 minutes before serving with lemon wedges."
        ]
      }
    };

    // Simple keyword matching
    const queryLower = query.toLowerCase();
    if (queryLower.includes('pasta')) return recipes.pasta;
    if (queryLower.includes('chicken')) return recipes.chicken;

    // Default recipe
    return {
      title: "Simple Vegetable Stir-fry",
      ingredients: [
        "2 cups mixed vegetables",
        "2 tbsp soy sauce",
        "1 tbsp sesame oil",
        "2 cloves garlic, minced",
        "1 tsp ginger, grated",
        "Rice for serving"
      ],
      instructions: [
        "Heat sesame oil in a wok or large pan.",
        "Add garlic and ginger, stir-fry for 30 seconds.",
        "Add vegetables and stir-fry for 3-4 minutes.",
        "Add soy sauce and toss to combine.",
        "Serve hot over steamed rice."
      ]
    };
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const recipe = generateMockRecipe(inputValue);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `I found a great recipe for you! Here's a delicious ${recipe.title} recipe:`,
        recipe: recipe
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <Card className="h-[calc(100vh-12rem)]">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-6 w-6 text-orange-600" />
            <span>Recipe AI Assistant</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col h-full p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex space-x-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {message.type === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`rounded-lg p-3 ${message.type === 'user'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100'
                      }`}>
                      <p>{message.content}</p>
                      {message.recipe && (
                        <div className="mt-3 bg-white rounded-lg p-4 text-gray-900">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="text-lg text-orange-600">{message.recipe.title}</h3>
                            <Button
                              size="sm"
                              onClick={() => onCreateBlogFromRecipe(message.recipe)}
                              className="bg-orange-600 hover:bg-orange-700"
                            >
                              <PenTool className="h-4 w-4 mr-1" />
                              Create Blog
                            </Button>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-orange-600 mb-2">Ingredients:</h4>
                              <ul className="space-y-1 text-sm">
                                {message.recipe.ingredients.map((ingredient, index) => (
                                  <li key={index} className="flex items-start">
                                    <span className="text-orange-600 mr-2">•</span>
                                    {ingredient}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="text-orange-600 mb-2">Instructions:</h4>
                              <ol className="space-y-1 text-sm">
                                {message.recipe.instructions.map((instruction, index) => (
                                  <li key={index} className="flex items-start">
                                    <span className="text-orange-600 mr-2 text-xs mt-0.5">{index + 1}.</span>
                                    {instruction}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about recipes, cooking tips, or ingredients..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}