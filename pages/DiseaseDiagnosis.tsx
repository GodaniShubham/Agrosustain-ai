import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Diagnosis } from '../types';
import { analyzeCropDisease } from '../services/geminiService';
import ImageUploader from '../components/ImageUploader';
import DiagnosisResult from '../components/DiagnosisResult';
import { AlertTriangleIcon } from '../components/icons';
import { useTranslation } from '../contexts/i18n';

interface DiseaseDiagnosisProps {
  apiKeyError: boolean;
}

const DiseaseDiagnosis: React.FC<DiseaseDiagnosisProps> = ({ apiKeyError }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const { t, language } = useTranslation();
  const lastAnalysisLang = useRef<string | null>(null);

  const handleImageUpload = useCallback((file: File) => {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setDiagnosis(null);
    setError(null);
    lastAnalysisLang.current = null;
  }, []);

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageFile) {
      setError(t('errors.noImage'));
      return;
    }

    if (apiKeyError) {
      setError(t('errors.apiKey'));
      return;
    }

    setIsLoading(true);
    setError(null);
    setDiagnosis(null);

    try {
      const result = await analyzeCropDisease(imageFile, language);
      setDiagnosis(result);
      lastAnalysisLang.current = language;
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : t('errors.unknown'));
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, apiKeyError, language, t]);

  const handleReset = useCallback(() => {
    setImageFile(null);
    setPreviewUrl(null);
    setDiagnosis(null);
    setError(null);
    setIsLoading(false);
    lastAnalysisLang.current = null;
  }, []);

  useEffect(() => {
    // Re-fetch analysis if language changes and a diagnosis is already present
    if (diagnosis && imageFile && lastAnalysisLang.current !== language) {
      handleAnalyzeClick();
    }
  }, [language, diagnosis, imageFile, handleAnalyzeClick]);

  return (
    <div className="bg-white p-4 md:p-8 rounded-2xl shadow-lg border border-gray-200 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('sidebar.disease-detection')}</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col space-y-4">
            <ImageUploader onImageUpload={handleImageUpload} previewUrl={previewUrl} />
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <button
                onClick={handleAnalyzeClick}
                disabled={!imageFile || isLoading || apiKeyError}
                className="w-full flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                {isLoading ? t('buttons.analyzing') : t('buttons.analyze')}
                </button>
                <button
                onClick={handleReset}
                className="w-full flex-1 inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                {t('buttons.reset')}
                </button>
            </div>
            </div>

            <div className="mt-4 lg:mt-0">
            {isLoading && (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-gray-50 rounded-lg p-8">
                <div className="loader rounded-full border-4 border-gray-200 h-12 w-12 mb-4"></div>
                <p className="text-lg font-semibold text-gray-700">{t('status.analyzing')}</p>
                <p className="text-sm text-gray-500">{t('status.analyzing.description')}</p>
                </div>
            )}
            {error && (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-red-50 rounded-lg p-8 text-center">
                <AlertTriangleIcon className="w-12 h-12 text-red-500 mb-4" />
                <p className="text-lg font-semibold text-red-700">{t('status.failed')}</p>
                <p className="text-sm text-red-600">{error}</p>
                </div>
            )}
            {diagnosis && !isLoading && (
                <DiagnosisResult diagnosis={diagnosis} />
            )}
            {!diagnosis && !isLoading && !error && (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-gray-50 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                    <p className="text-lg font-semibold text-gray-700">{t('status.awaiting')}</p>
                    <p className="text-sm text-gray-500 mt-1">{t('status.awaiting.description')}</p>
                </div>
            )}
            </div>
        </div>
    </div>
  );
};

export default DiseaseDiagnosis;