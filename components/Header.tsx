import React from 'react';
import { useTranslation } from '../contexts/i18n';
import { MenuIcon, GlobeIcon } from './icons';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const { language, setLanguage } = useTranslation();

  const LanguageSwitcher = () => (
    <div className="relative">
      <select
        onChange={(e) => setLanguage(e.target.value)}
        value={language}
        className="appearance-none bg-slate-100 border border-slate-300 rounded-md py-2 pl-3 pr-8 text-sm font-medium text-gray-700 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
        aria-label="Select language"
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
        <option value="gu">ગુજરાતી</option>
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
        <GlobeIcon className="w-4 h-4" />
      </div>
    </div>
  );

  return (
    <header className="flex-shrink-0 bg-white shadow-sm z-10">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        <button
          onClick={toggleSidebar}
          className="md:hidden text-gray-600 hover:text-gray-900"
          aria-label="Open sidebar"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
        <div className="flex items-center md:hidden">
          {/* Mobile header could have a smaller logo or title here if needed */}
        </div>
        <div className="hidden md:flex">
          {/* Can add breadcrumbs or page title here */}
        </div>
        <div className="flex items-center">
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default Header;
