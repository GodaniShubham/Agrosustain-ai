import React from 'react';
import DashCard from '../components/DashCard';
import { useTranslation } from '../contexts/i18n';
import { ShieldCheckIcon, LandmarkIcon, BarChartIcon, ShoppingBagIcon, LeafIcon } from '../components/icons';

type Page = 'dashboard' | 'disease-detection' | 'schemes' | 'yield-predictor' | 'market-platform' | 'nutrition-planner' | 'waste-reduction';

interface DashboardProps {
  setActivePage: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setActivePage }) => {
  const { t } = useTranslation();

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">{t('dashboard.welcome')}</h1>
        <p className="mt-2 text-lg text-gray-600">{t('dashboard.description')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashCard
          icon={<ShieldCheckIcon className="w-6 h-6 text-green-600" />}
          title={t('dashboard.cards.disease.title')}
          description={t('dashboard.cards.disease.description')}
          onClick={() => setActivePage('disease-detection')}
        />
        <DashCard
          icon={<LandmarkIcon className="w-6 h-6 text-green-600" />}
          title={t('dashboard.cards.schemes.title')}
          description={t('dashboard.cards.schemes.description')}
          onClick={() => setActivePage('schemes')}
        />
        <DashCard
          icon={<BarChartIcon className="w-6 h-6 text-green-600" />}
          title={t('dashboard.cards.yield.title')}
          description={t('dashboard.cards.yield.description')}
          onClick={() => setActivePage('yield-predictor')}
        />
        <DashCard
          icon={<ShoppingBagIcon className="w-6 h-6 text-green-600" />}
          title={t('dashboard.cards.market.title')}
          description={t('dashboard.cards.market.description')}
          onClick={() => setActivePage('market-platform')}
        />
        <DashCard
          icon={<LeafIcon className="w-6 h-6 text-green-600" />}
          title={t('dashboard.cards.nutrition.title')}
          description={t('dashboard.cards.nutrition.description')}
          onClick={() => setActivePage('nutrition-planner')}
        />
      </div>
    </div>
  );
};

export default Dashboard;