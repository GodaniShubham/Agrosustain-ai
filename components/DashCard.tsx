import React from 'react';

interface DashCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  comingSoon?: boolean;
}

const DashCard: React.FC<DashCardProps> = ({ icon, title, description, onClick, comingSoon = false }) => {
  return (
    <div
      onClick={!comingSoon ? onClick : undefined}
      className={`relative group bg-white p-6 rounded-2xl shadow-sm border border-gray-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${comingSoon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-green-400'}`}
    >
      {comingSoon && (
        <span className="absolute top-3 right-3 bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
          Coming Soon
        </span>
      )}
      <div className={`mb-4 w-12 h-12 rounded-full flex items-center justify-center ${comingSoon ? 'bg-gray-200' : 'bg-green-100'}`}>
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-800">{title}</h3>
      <p className="text-sm text-gray-600 mt-1">{description}</p>
      {!comingSoon && (
        <div className="absolute bottom-4 right-4 text-gray-300 group-hover:text-green-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m12 16 4-4-4-4"/><path d="M8 12h8"/></svg>
        </div>
      )}
    </div>
  );
};

export default DashCard;
