import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '../contexts/i18n';
import { BarChartIcon, AlertTriangleIcon, MapPinIcon } from '../components/icons';
import { predictCropYield } from '../services/geminiService';


interface YieldPredictorProps {
    apiKeyError: boolean;
}

const YieldPredictor: React.FC<YieldPredictorProps> = ({ apiKeyError }) => {
    const { t, language } = useTranslation();
    const [formData, setFormData] = useState({ cropType: '', area: '', soilType: 'Alluvial', location: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePredict = useCallback(async () => {
        if (!formData.cropType || !formData.area || !formData.location) {
            setError(t('errors.form_incomplete'));
            return;
        }
        if (apiKeyError) return;

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const prediction = await predictCropYield(formData.cropType, formData.area, formData.soilType, formData.location, language);
            setResult(prediction);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.unknown'));
        } finally {
            setIsLoading(false);
        }

    }, [formData, language, t, apiKeyError]);


    return (
        <div className="bg-white p-4 md:p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
            <div className="flex items-start md:items-center mb-6">
                <BarChartIcon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{t('yield.title')}</h2>
                    <p className="text-sm text-gray-600 mt-1">{t('yield.description')}</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="cropType" className="block text-sm font-medium text-gray-700">{t('yield.form.crop_type')}</label>
                        <input type="text" id="cropType" name="cropType" value={formData.cropType} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder={t('yield.form.crop_type.placeholder')} />
                    </div>
                    <div>
                        <label htmlFor="area" className="block text-sm font-medium text-gray-700">{t('yield.form.area')}</label>
                        <input type="number" id="area" name="area" value={formData.area} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder={t('yield.form.area.placeholder')} />
                    </div>
                     <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">{t('yield.form.location')}</label>
                        <div className="relative mt-1">
                             <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <MapPinIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </div>
                            <input type="text" id="location" name="location" value={formData.location} onChange={handleInputChange} className="block w-full pl-10 px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder={t('yield.form.location.placeholder')} />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="soilType" className="block text-sm font-medium text-gray-700">{t('yield.form.soil_type')}</label>
                        <select id="soilType" name="soilType" value={formData.soilType} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white text-gray-900 border-gray-300 border focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                            <option value="Alluvial">{t('yield.form.soil_type.option.alluvial')}</option>
                            <option value="Black">{t('yield.form.soil_type.option.black')}</option>
                            <option value="Red">{t('yield.form.soil_type.option.red')}</option>
                            <option value="Laterite">{t('yield.form.soil_type.option.laterite')}</option>
                        </select>
                    </div>
                    <button
                        type="button"
                        onClick={handlePredict}
                        className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                        disabled={isLoading || apiKeyError || !formData.cropType || !formData.area || !formData.location}
                    >
                        {isLoading ? t('buttons.predicting') : t('buttons.predict')}
                    </button>
                </div>

                <div className="mt-4 lg:mt-0 min-h-[300px] p-6 bg-slate-50 rounded-lg border border-slate-200">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <div className="loader rounded-full border-4 border-gray-200 h-12 w-12 mb-4"></div>
                            <p className="text-lg font-semibold text-gray-700">{t('buttons.predicting')}</p>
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
                            <h3 className="text-xl font-bold text-gray-800 mb-4">{t('yield.results.title')}</h3>
                            <div className="prose prose-sm max-w-none text-gray-700 markdown-content">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
                            </div>
                        </div>
                    )}
                    {!result && !isLoading && !error && (
                       <div className="flex flex-col items-center justify-center h-full text-center">
                           <p className="text-lg font-semibold text-gray-700">{t('yield.results.title')}</p>
                           <p className="text-sm text-gray-500 mt-1">{t('yield.results.placeholder')}</p>
                       </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default YieldPredictor;