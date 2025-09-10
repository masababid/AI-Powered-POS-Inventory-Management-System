import { useState } from 'react';
import { usePOS } from '@/contexts/POSContext';
import { LoginForm } from '@/components/auth/LoginForm';
import { Navigation } from '@/components/layout/Navigation';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { POSInterface } from '@/components/pos/POSInterface';
import { ProductManagement } from '@/components/products/ProductManagement';
import { SalesReports } from '@/components/reports/SalesReports';
import { AIInsights } from '@/components/ai/AIInsights';

// ✅ Import the Supabase test component
import TestSupabase from '@/components/TestSupabase';

const Index = () => {
  const { state } = usePOS();
  const { user } = state;
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user) {
    return <LoginForm />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'pos':
        return <POSInterface />;
      case 'products':
        return <ProductManagement />;
      case 'reports':
        return <SalesReports />;
      case 'ai':
        return <AIInsights />;
      // ✅ New Supabase Test Tab
      case 'test':
        return <TestSupabase />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 p-6 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default Index;