import React from 'react';
import { Diagnosis } from '../types';
import { SyringeIcon, SproutIcon } from './icons';
import { useTranslation } from '../contexts/i18n';

interface DiagnosisResultProps {
  diagnosis: Diagnosis;
}

const DiagnosisResult: React.FC<DiagnosisResultProps> = ({ diagnosis }) => {
  const { diseaseName, confidenceScore, description, possibleCauses, organicTreatments, chemicalTreatments } = diagnosis;
  const { t } = useTranslation();

  const confidenceColor = confidenceScore > 0.85 ? 'text-green-600' : confidenceScore > 0.6 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="bg-white rounded-xl p-6 animate-fade-in">
      <div className="pb-4 border-b border-gray-200">
        <h3 className="text-xl font-bold text-gray-900">{diseaseName}</h3>
        <p className="text-sm font-medium mt-1">
          {t('results.confidence')}: <span className={`font-bold ${confidenceColor}`}>{(confidenceScore * 100).toFixed(1)}%</span>
        </p>
      </div>

      <div className="mt-4 space-y-6">
        <div>
          <h4 className="font-semibold text-gray-800 mb-2">{t('results.description')}</h4>
          <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
        </div>

        <div>
          <h4 className="font-semibold text-gray-800 mb-2">{t('results.causes')}</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {possibleCauses.map((cause, index) => (
              <li key={index}>{cause}</li>
            ))}
          </ul>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
            <div className="bg-green-50 p-4 rounded-lg border border-green-200 min-w-0">
                <div className="flex items-center mb-2">
                    <SproutIcon className="w-5 h-5 text-green-700 mr-2 flex-shrink-0" />
                    <h4 className="font-semibold text-green-800">{t('results.organic')}</h4>
                </div>
                 <ul className="list-disc list-inside space-y-1 text-sm text-green-700">
                    {organicTreatments.map((treatment, index) => (
                        <li key={index}>{treatment}</li>
                    ))}
                </ul>
            </div>
             <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 min-w-0">
                <div className="flex items-center mb-2">
                    <SyringeIcon className="w-5 h-5 text-orange-700 mr-2 flex-shrink-0" />
                    <h4 className="font-semibold text-orange-800">{t('results.chemical')}</h4>
                </div>
                 <ul className="list-disc list-inside space-y-1 text-sm text-orange-700">
                    {chemicalTreatments.map((treatment, index) => (
                        <li key={index}>{treatment}</li>
                    ))}
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisResult;