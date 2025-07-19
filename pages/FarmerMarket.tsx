import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '../contexts/i18n';
import { ShoppingBagIcon, AlertTriangleIcon, GlobeIcon } from '../components/icons';
import { fetchMarketPrices } from '../services/geminiService';
import { MarketPriceResult } from '../types';

interface FarmerMarketProps {
    apiKeyError: boolean;
}

const FarmerMarket: React.FC<FarmerMarketProps> = ({ apiKeyError }) => {
    const { t, language } = useTranslation();
    const [cropName, setCropName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<MarketPriceResult | null>(null);

    const handleFetchPrices = useCallback(async () => {
        if (!cropName.trim()) {
            setError(t('errors.form_incomplete'));
            return;
        }
        if (apiKeyError) return;

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const marketData = await fetchMarketPrices(cropName, language);
            setResult(marketData);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.unknown'));
        } finally {
            setIsLoading(false);
        }
    }, [cropName, language, t, apiKeyError]);

    return (
        <div className="bg-white p-4 md:p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
            <div className="flex items-start md:items-center mb-6">
                <ShoppingBagIcon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{t('market.title')}</h2>
                    <p className="text-sm text-gray-600 mt-1">{t('market.description')}</p>
                </div>
            </div>
            
            <div className="space-y-4">
                 <div className="flex flex-col sm:flex-row gap-3">
                    <input 
                        type="text" 
                        value={cropName}
                        onChange={(e) => setCropName(e.target.value)}
                        className="flex-grow w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                        placeholder={t('market.form.crop_name.placeholder')}
                    />
                    <button
                        onClick={handleFetchPrices}
                        disabled={isLoading || apiKeyError || !cropName.trim()}
                        className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                    >
                        {isLoading ? t('buttons.getting_prices') : t('buttons.get_prices')}
                    </button>
                </div>

                 <div className="mt-6 min-h-[250px] p-6 bg-slate-50 rounded-lg border border-slate-200">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <div className="loader rounded-full border-4 border-gray-200 h-12 w-12 mb-4"></div>
                            <p className="text-lg font-semibold text-gray-700">{t('buttons.getting_prices')}</p>
                        </div>
                    )}
                    {error && (
                         <div className="flex flex-col items-center justify-center h-full text-center">
                            <AlertTriangleIcon className="w-12 h-12 text-red-500 mb-4" />
                            <p className="text-lg font-semibold text-red-700">{t('status.failed')}</p>
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    )}
                    {result && !isLoading && (
                        <div className="animate-fade-in">
                             <h3 className="text-xl font-bold text-gray-800 mb-4">{t('market.results_title', { cropName })}</h3>
                             <div className="prose prose-sm max-w-none text-gray-700 markdown-content">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.summary}</ReactMarkdown>
                             </div>
                             {result.sources && result.sources.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('market.sources')}</h4>
                                    <ul className="space-y-1">
                                        {result.sources.map((source, index) => (
                                            <li key={index}>
                                                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center group">
                                                    <GlobeIcon className="w-4 h-4 mr-2 flex-shrink-0 text-gray-400 group-hover:text-blue-600"/>
                                                    <span className="truncate">{source.title || source.uri}</span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                             )}
                        </div>
                    )}
                    {!result && !isLoading && !error && (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                           <p className="text-lg font-semibold text-gray-700">{t('market.title')}</p>
                           <p className="text-sm text-gray-500 mt-1">{t('market.placeholder')}</p>
                       </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default FarmerMarket;