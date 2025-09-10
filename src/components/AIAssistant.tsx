import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, User, Lightbulb, TrendingUp, DollarSign, Package, MessageSquare } from 'lucide-react';
import { getSales, getProducts, getCurrentUser } from '@/lib/storage';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIAssistant = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI business assistant. I can help you analyze your sales data, provide business insights, and answer questions about your POS system. Try asking me something like "How much did we sell yesterday?" or "Which product is most profitable?"',
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const currentUser = getCurrentUser();
  const sales = getSales();
  const products = getProducts();

  const suggestedQueries = [
    "How much did we sell today?",
    "Which product is our best seller?",
    "What's our average order value?",
    "Which products are running low on stock?",
    "Show me this week's sales trend",
    "What's our most profitable product?",
  ];

  const analyzeQuery = (userQuery: string): string => {
    const query = userQuery.toLowerCase();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const thisWeek = new Date(Date.now() - 7 * 86400000);

    // Sales analysis
    if (query.includes('sell') || query.includes('sales') || query.includes('revenue')) {
      if (query.includes('today')) {
        const todaySales = sales.filter(sale => sale.createdAt.startsWith(today));
        const total = todaySales.reduce((sum, sale) => sum + sale.total, 0);
        return `Today's sales: $${total.toFixed(2)} from ${todaySales.length} transactions.`;
      }
      
      if (query.includes('yesterday')) {
        const yesterdaySales = sales.filter(sale => sale.createdAt.startsWith(yesterday));
        const total = yesterdaySales.reduce((sum, sale) => sum + sale.total, 0);
        return `Yesterday's sales: $${total.toFixed(2)} from ${yesterdaySales.length} transactions.`;
      }
      
      if (query.includes('week')) {
        const weekSales = sales.filter(sale => new Date(sale.createdAt) >= thisWeek);
        const total = weekSales.reduce((sum, sale) => sum + sale.total, 0);
        return `This week's sales: $${total.toFixed(2)} from ${weekSales.length} transactions.`;
      }
      
      const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
      return `Total sales: $${totalSales.toFixed(2)} from ${sales.length} transactions.`;
    }

    // Product analysis
    if (query.includes('best seller') || query.includes('top product') || query.includes('most sold')) {
      const productSales = new Map<string, { product: any; totalSold: number; revenue: number }>();
      
      sales.forEach(sale => {
        sale.items.forEach(item => {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            const existing = productSales.get(item.productId) || { product, totalSold: 0, revenue: 0 };
            existing.totalSold += item.quantity;
            existing.revenue += item.subtotal;
            productSales.set(item.productId, existing);
          }
        });
      });

      const topProduct = Array.from(productSales.values()).sort((a, b) => b.totalSold - a.totalSold)[0];
      
      if (topProduct) {
        return `Your best-selling product is "${topProduct.product.name}" with ${topProduct.totalSold} units sold, generating $${topProduct.revenue.toFixed(2)} in revenue.`;
      }
      return "No sales data available yet.";
    }

    // Profit analysis
    if (query.includes('profit') || query.includes('most profitable')) {
      const productSales = new Map<string, { product: any; totalSold: number; revenue: number }>();
      
      sales.forEach(sale => {
        sale.items.forEach(item => {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            const existing = productSales.get(item.productId) || { product, totalSold: 0, revenue: 0 };
            existing.totalSold += item.quantity;
            existing.revenue += item.subtotal;
            productSales.set(item.productId, existing);
          }
        });
      });

      const topProduct = Array.from(productSales.values()).sort((a, b) => b.revenue - a.revenue)[0];
      
      if (topProduct) {
        return `Your most profitable product is "${topProduct.product.name}" generating $${topProduct.revenue.toFixed(2)} in revenue from ${topProduct.totalSold} units sold.`;
      }
      return "No sales data available yet.";
    }

    // Stock analysis
    if (query.includes('stock') || query.includes('inventory') || query.includes('low')) {
      const lowStockProducts = products.filter(p => p.stock < 10);
      
      if (lowStockProducts.length === 0) {
        return "All products are well-stocked! No items are running low.";
      }
      
      return `${lowStockProducts.length} products are running low on stock: ${lowStockProducts.map(p => `${p.name} (${p.stock} left)`).join(', ')}.`;
    }

    // Average order value
    if (query.includes('average') && (query.includes('order') || query.includes('transaction'))) {
      if (sales.length === 0) {
        return "No sales data available to calculate average order value.";
      }
      
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
      const averageOrderValue = totalRevenue / sales.length;
      return `Your average order value is $${averageOrderValue.toFixed(2)} based on ${sales.length} transactions.`;
    }

    // General business insights
    if (query.includes('insight') || query.includes('recommendation') || query.includes('suggest')) {
      const insights = [];
      
      // Check for low stock
      const lowStockCount = products.filter(p => p.stock < 10).length;
      if (lowStockCount > 0) {
        insights.push(`Consider restocking ${lowStockCount} products that are running low.`);
      }
      
      // Check for best performers
      if (sales.length > 0) {
        insights.push("Focus on promoting your best-selling products to maximize revenue.");
      }
      
      // General recommendations
      insights.push("Consider adding more product categories to diversify your inventory.");
      insights.push("Track daily sales trends to identify peak business hours.");
      
      return `Here are some business insights: ${insights.join(' ')}`;
    }

    // Default response
    return `I understand you're asking about "${userQuery}". I can help you analyze sales data, product performance, inventory levels, and provide business insights. Try asking me about your sales figures, best-selling products, or inventory status.`;
  };

  const handleSendMessage = () => {
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate AI processing time
    setTimeout(() => {
      const response = analyzeQuery(query);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);

    setQuery('');
  };

  const handleSuggestedQuery = (suggestedQuery: string) => {
    setQuery(suggestedQuery);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">AI Business Assistant</h1>
        <p className="text-muted-foreground">Get insights and analytics powered by artificial intelligence</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                AI Chat Assistant
              </CardTitle>
              <CardDescription>
                Ask questions about your business data and get instant insights
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.type === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {message.type === 'assistant' ? (
                          <Bot className="h-4 w-4 mt-0.5 text-primary" />
                        ) : (
                          <User className="h-4 w-4 mt-0.5" />
                        )}
                        <div>
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 text-primary animate-pulse" />
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask me about your business..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={isLoading}
                />
                <Button onClick={handleSendMessage} disabled={isLoading || !query.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Suggestions and Quick Stats */}
        <div className="space-y-6">
          {/* Suggested Queries */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Suggested Questions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestedQueries.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => handleSuggestedQuery(suggestion)}
                >
                  <Lightbulb className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm">{suggestion}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Sales</span>
                </div>
                <Badge variant="secondary">
                  ${sales.reduce((sum, sale) => sum + sale.total, 0).toFixed(2)}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Products</span>
                </div>
                <Badge variant="secondary">{products.length}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Transactions</span>
                </div>
                <Badge variant="secondary">{sales.length}</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-warning" />
                  <span className="text-sm">Low Stock</span>
                </div>
                <Badge variant="outline" className="border-warning text-warning">
                  {products.filter(p => p.stock < 10).length}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;