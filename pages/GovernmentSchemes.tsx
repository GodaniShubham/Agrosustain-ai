import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GovernmentScheme } from '../types';
import { fetchGovernmentSchemes } from '../services/geminiService';
import { AlertTriangleIcon, LandmarkIcon, GlobeIcon } from '../components/icons';
import { useTranslation } from '../contexts/i18n';

interface GovernmentSchemesProps {
    apiKeyError: boolean;
}

const GovernmentSchemes: React.FC<GovernmentSchemesProps> = ({ apiKeyError }) => {
    const [schemes, setSchemes] = useState<GovernmentScheme[] | null>(null);
    const [isFetchingSchemes, setIsFetchingSchemes] = useState<boolean>(false);
    const [schemesError, setSchemesError] = useState<string | null>(null);
    const { t, language } = useTranslation();
    const lastFetchLang = useRef<string | null>(null);

    const handleFetchSchemes = useCallback(async () => {
        if (apiKeyError) {
            setSchemesError(t('errors.apiKey'));
            return;
        }
        setIsFetchingSchemes(true);
        setSchemesError(null);
        setSchemes(null);
        try {
            const result = await fetchGovernmentSchemes(language);
            setSchemes(result);
            lastFetchLang.current = language;
        } catch (err) {
            setSchemesError(err instanceof Error ? err.message : t('schemes.error'));
        } finally {
            setIsFetchingSchemes(false);
        }
    }, [language, t, apiKeyError]);

    useEffect(() => {
        // Re-fetch schemes if language changes and schemes are already present
        if (schemes && lastFetchLang.current !== language) {
          handleFetchSchemes();
        }
    }, [language, schemes, handleFetchSchemes]);


    return (
        <div className="bg-white p-4 md:p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
            <div className="flex items-start md:items-center mb-6">
                <LandmarkIcon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{t('schemes.title')}</h2>
                    <p className="text-sm text-gray-600 mt-1">{t('schemes.description')}</p>
                </div>
            </div>
            
            {!schemes && !isFetchingSchemes && !schemesError && (
                <div className="text-center mt-6 p-8 bg-slate-50 rounded-lg">
                    <button
                        onClick={handleFetchSchemes}
                        className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 transition-transform duration-200 transform hover:scale-105"
                        disabled={isFetchingSchemes || apiKeyError}
                    >
                        {t('schemes.button')}
                    </button>
                </div>
            )}

            {isFetchingSchemes && (
                <div className="flex flex-col items-center justify-center h-full min-h-[200px] bg-gray-50 rounded-lg p-8 mt-6">
                    <div className="loader rounded-full border-4 border-gray-200 h-12 w-12 mb-4"></div>
                    <p className="text-lg font-semibold text-gray-700">{t('schemes.fetching')}</p>
                    <p className="text-sm text-gray-500">{t('schemes.fetching_desc')}</p>
                </div>
            )}

            {schemesError && (
                <div className="flex flex-col items-center justify-center h-full min-h-[200px] bg-red-50 rounded-lg p-8 text-center mt-6">
                    <AlertTriangleIcon className="w-12 h-12 text-red-500 mb-4" />
                    <p className="text-lg font-semibold text-red-700">{t('status.failed')}</p>
                    <p className="text-sm text-red-600">{schemesError}</p>
                </div>
            )}

            {schemes && !isFetchingSchemes && (
                <div className="mt-6 animate-fade-in">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">{t('schemes.results_title')}</h3>
                    <div className="space-y-4">
                        {schemes.map((scheme, index) => (
                            <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4 transition-shadow hover:shadow-md">
                                <h4 className="font-bold text-gray-900">{scheme.schemeName}</h4>
                                <p className="text-sm text-gray-600 mt-1">{scheme.summary}</p>
                                {scheme.sources && scheme.sources.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-gray-200">
                                        <h5 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{t('schemes.sources')}</h5>
                                        <ul className="space-y-1">
                                            {scheme.sources.map((source, s_index) => (
                                                <li key={s_index}>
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
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default GovernmentSchemes;