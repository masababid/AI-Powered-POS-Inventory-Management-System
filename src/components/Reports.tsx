import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, TrendingUp, DollarSign, Package2, Calendar, Download } from 'lucide-react';
import { getSales, getProducts } from '@/lib/storage';
import { Sale, Product } from '@/types';

const Reports = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedRange, setSelectedRange] = useState<number>(7); // days

  const sales = getSales();
  const products = getProducts();

  const salesData = useMemo(() => {
    const now = new Date();
    const startDate = new Date();
    
    if (selectedPeriod === 'daily') {
      startDate.setDate(now.getDate() - selectedRange);
    } else if (selectedPeriod === 'weekly') {
      startDate.setDate(now.getDate() - (selectedRange * 7));
    } else {
      startDate.setMonth(now.getMonth() - selectedRange);
    }

    const filteredSales = sales.filter(sale => 
      new Date(sale.createdAt) >= startDate
    );

    // Group sales by date
    const groupedSales = filteredSales.reduce((acc, sale) => {
      const date = new Date(sale.createdAt).toDateString();
      
      if (!acc[date]) {
        acc[date] = {
          date,
          sales: [],
          totalAmount: 0,
          totalTransactions: 0,
        };
      }
      
      acc[date].sales.push(sale);
      acc[date].totalAmount += sale.total;
      acc[date].totalTransactions += 1;
      
      return acc;
    }, {} as Record<string, any>);

    return Object.values(groupedSales).sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [sales, selectedPeriod, selectedRange]);

  const topProducts = useMemo(() => {
    const productSales = new Map<string, { product: Product; totalSold: number; revenue: number }>();

    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          const existing = productSales.get(item.productId) || {
            product,
            totalSold: 0,
            revenue: 0,
          };
          
          existing.totalSold += item.quantity;
          existing.revenue += item.subtotal;
          productSales.set(item.productId, existing);
        }
      });
    });

    return Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }, [sales, products]);

  const totalRevenue = useMemo(() => {
    return salesData.reduce((sum: number, day: any) => sum + day.totalAmount, 0);
  }, [salesData]);

  const totalTransactions = useMemo(() => {
    return salesData.reduce((sum: number, day: any) => sum + day.totalTransactions, 0);
  }, [salesData]);

  const averageOrderValue = useMemo(() => {
    return totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  }, [totalRevenue, totalTransactions]);

  const handleExportReport = () => {
    const reportData = {
      period: selectedPeriod,
      range: selectedRange,
      summary: {
        totalRevenue,
        totalTransactions,
        averageOrderValue,
      },
      dailySales: salesData,
      topProducts,
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales Reports</h1>
          <p className="text-muted-foreground">Analyze your business performance</p>
        </div>
        <Button onClick={handleExportReport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Period Selection */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={selectedPeriod} onValueChange={(value: any) => setSelectedPeriod(value)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={selectedRange.toString()} onValueChange={(value) => setSelectedRange(parseInt(value))}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 {selectedPeriod === 'monthly' ? 'months' : selectedPeriod === 'weekly' ? 'weeks' : 'days'}</SelectItem>
            <SelectItem value="14">Last 14 {selectedPeriod === 'monthly' ? 'months' : selectedPeriod === 'weekly' ? 'weeks' : 'days'}</SelectItem>
            <SelectItem value="30">Last 30 {selectedPeriod === 'monthly' ? 'months' : selectedPeriod === 'weekly' ? 'weeks' : 'days'}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              For selected period
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground">
              Orders processed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">${averageOrderValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Per transaction
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Day</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              ${Math.max(...salesData.map((d: any) => d.totalAmount), 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Highest single day
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Daily Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Timeline</CardTitle>
            <CardDescription>Revenue over selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {salesData.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No sales data for selected period</p>
              ) : (
                salesData.map((day: any, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium">{new Date(day.date).toLocaleDateString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {day.totalTransactions} transactions
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">${day.totalAmount.toFixed(2)}</p>
                      <div className="w-32 bg-muted rounded-full h-2 mt-1">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${Math.max(10, (day.totalAmount / Math.max(...salesData.map((d: any) => d.totalAmount))) * 100)}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package2 className="h-5 w-5" />
              Top Selling Products
            </CardTitle>
            <CardDescription>Best performers by revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No product sales data</p>
              ) : (
                topProducts.map((item, index) => (
                  <div key={item.product.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">#{index + 1}</Badge>
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.totalSold} units sold
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">${item.revenue.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        ${item.product.price.toFixed(2)} each
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reports;