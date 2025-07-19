import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import DiseaseDiagnosis from './pages/DiseaseDiagnosis';
import GovernmentSchemes from './pages/GovernmentSchemes';
import YieldPredictor from './pages/YieldPredictor';
import FarmerMarket from './pages/FarmerMarket';
import NutritionPlanner from './pages/NutritionPlanner';
import ChatBot from './components/ChatBot';
import { useTranslation } from './contexts/i18n';

type Page = 'dashboard' | 'disease-detection' | 'schemes' | 'yield-predictor' | 'market-platform' | 'nutrition-planner' | 'waste-reduction';

const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [apiKeyError, setApiKeyError] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (!process.env.API_KEY) {
      console.error('API Key is not configured. Please ensure the `API_KEY` environment variable is set.');
      setApiKeyError(true);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard setActivePage={setActivePage} />;
      case 'disease-detection':
        return <DiseaseDiagnosis apiKeyError={apiKeyError} />;
      case 'schemes':
        return <GovernmentSchemes apiKeyError={apiKeyError} />;
      case 'yield-predictor':
        return <YieldPredictor apiKeyError={apiKeyError} />;
      case 'market-platform':
        return <FarmerMarket apiKeyError={apiKeyError} />;
      case 'nutrition-planner':
        return <NutritionPlanner apiKeyError={apiKeyError} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-white rounded-2xl shadow-lg border border-gray-200 text-center p-8 animate-fade-in">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{t('dashboard.coming_soon')}</h2>
            <p className="text-gray-600">We're working hard to bring this feature to you.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        activePage={activePage} 
        setActivePage={(page) => {
          setActivePage(page);
          if (window.innerWidth < 768) { // md breakpoint
            setSidebarOpen(false); // Close sidebar on mobile after navigation
          }
        }} 
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-4 sm:p-6 lg:p-8">
            <div className="container mx-auto max-w-7xl">
              {apiKeyError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md" role="alert">
                  <p className="font-bold">{t('errors.configError.title')}</p>
                  <p>{t('errors.configError.message')}</p>
                </div>
              )}
              {renderContent()}
            </div>
        </main>
      </div>
      <ChatBot apiKeyError={apiKeyError} />
    </div>
  );
};

export default App;