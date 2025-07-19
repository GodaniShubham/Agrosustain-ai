import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from '../contexts/i18n';
import { LeafIcon, AlertTriangleIcon } from '../components/icons';
import { generateDietPlan } from '../services/geminiService';

interface NutritionPlannerProps {
    apiKeyError: boolean;
}

const NutritionPlanner: React.FC<NutritionPlannerProps> = ({ apiKeyError }) => {
    const { t, language } = useTranslation();
    const [formData, setFormData] = useState({ age: '', gender: 'Male', activityLevel: 'Moderately Active' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleGetPlan = useCallback(async () => {
        if (!formData.age) {
            setError(t('errors.form_incomplete'));
            return;
        }
        if (apiKeyError) return;

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const plan = await generateDietPlan(formData.age, formData.gender, formData.activityLevel, language);
            setResult(plan);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.unknown'));
        } finally {
            setIsLoading(false);
        }
    }, [formData, language, t, apiKeyError]);

    return (
        <div className="bg-white p-4 md:p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
            <div className="flex items-start md:items-center mb-6">
                <LeafIcon className="w-10 h-10 text-green-600 mr-4 flex-shrink-0" />
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{t('nutrition.title')}</h2>
                    <p className="text-sm text-gray-600 mt-1">{t('nutrition.description')}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="age" className="block text-sm font-medium text-gray-700">{t('nutrition.form.age')}</label>
                        <input type="number" id="age" name="age" value={formData.age} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder={t('nutrition.form.age.placeholder')} />
                    </div>
                    <div>
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-700">{t('nutrition.form.gender')}</label>
                        <select id="gender" name="gender" value={formData.gender} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                            <option value="Male">{t('nutrition.form.gender.option.male')}</option>
                            <option value="Female">{t('nutrition.form.gender.option.female')}</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="activityLevel" className="block text-sm font-medium text-gray-700">{t('nutrition.form.activity_level')}</label>
                        <select id="activityLevel" name="activityLevel" value={formData.activityLevel} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white text-gray-900 border border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md">
                            <option value="Sedentary">{t('nutrition.form.activity_level.option.sedentary')}</option>
                            <option value="Lightly Active">{t('nutrition.form.activity_level.option.light')}</option>
                            <option value="Moderately Active">{t('nutrition.form.activity_level.option.moderate')}</option>
                            <option value="Very Active">{t('nutrition.form.activity_level.option.very')}</option>
                        </select>
                    </div>
                    <button
                        type="button"
                        onClick={handleGetPlan}
                        className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                        disabled={isLoading || apiKeyError || !formData.age}
                    >
                        {isLoading ? t('buttons.getting_plan') : t('buttons.get_plan')}
                    </button>
                </div>

                <div className="mt-4 lg:mt-0 min-h-[300px] p-6 bg-slate-50 rounded-lg border border-slate-200">
                    {isLoading && (
                         <div className="flex flex-col items-center justify-center h-full">
                            <div className="loader rounded-full border-4 border-gray-200 h-12 w-12 mb-4"></div>
                            <p className="text-lg font-semibold text-gray-700">{t('buttons.getting_plan')}</p>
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
                            <h3 className="text-xl font-bold text-gray-800 mb-4">{t('nutrition.results.title')}</h3>
                            <div className="prose prose-sm max-w-none text-gray-700 markdown-content">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
                            </div>
                        </div>
                    )}
                    {!result && !isLoading && !error && (
                       <div className="flex flex-col items-center justify-center h-full text-center">
                           <p className="text-lg font-semibold text-gray-700">{t('nutrition.results.title')}</p>
                           <p className="text-sm text-gray-500 mt-1">{t('nutrition.results.placeholder')}</p>
                       </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NutritionPlanner;