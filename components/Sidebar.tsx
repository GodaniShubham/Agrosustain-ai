import React from 'react';
import { useTranslation } from '../contexts/i18n';
import {
  LeafIcon, XIcon, LayoutDashboardIcon, ShieldCheckIcon, LandmarkIcon,
  BarChartIcon, ShoppingBagIcon
} from './icons';

type Page = 'dashboard' | 'disease-detection' | 'schemes' | 'yield-predictor' | 'market-platform' | 'nutrition-planner' | 'waste-reduction';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const navItems: { id: Page; icon: React.FC<any>; comingSoon?: boolean }[] = [
    { id: 'dashboard', icon: LayoutDashboardIcon },
    { id: 'disease-detection', icon: ShieldCheckIcon },
    { id: 'schemes', icon: LandmarkIcon },
    { id: 'yield-predictor', icon: BarChartIcon },
    { id: 'market-platform', icon: ShoppingBagIcon },
    { id: 'nutrition-planner', icon: LeafIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, activePage, setActivePage }) => {
  const { t } = useTranslation();

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = activePage === item.id;
    return (
      <li>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (!item.comingSoon) {
              setActivePage(item.id);
            }
          }}
          className={`flex items-center p-3 my-1 rounded-lg transition-colors ${
            isActive
              ? 'bg-green-600 text-white font-semibold shadow-md'
              : `text-gray-600 hover:bg-green-100 hover:text-green-800 ${item.comingSoon ? 'opacity-50 cursor-not-allowed' : ''}`
          }`}
        >
          <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
          <span className="flex-1">{t(`sidebar.${item.id}`)}</span>
          {item.comingSoon && (
            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">Soon</span>
          )}
        </a>
      </li>
    );
  };
  
  return (
    <>
      {/* Mobile overlay */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      ></div>

      <aside
        className={`fixed top-0 left-0 w-64 h-full bg-white shadow-xl z-40 transform transition-transform md:relative md:w-64 md:flex-shrink-0 md:shadow-none md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <LeafIcon className="w-8 h-8 text-green-600" />
              <h1 className="text-xl font-bold text-gray-800">
                {t('header.title')}
              </h1>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-gray-500 hover:text-gray-800"
              aria-label="Close sidebar"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>
          
          <nav className="flex-1 px-3 py-4">
            <ul>
              {navItems.map((item) => <NavLink key={item.id} item={item} />)}
            </ul>
          </nav>
          
          <div className="px-4 py-4 mt-auto border-t border-gray-200">
            <p className="text-center text-xs text-gray-500">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;