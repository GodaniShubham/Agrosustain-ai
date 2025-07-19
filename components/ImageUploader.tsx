import React, { useCallback, useState } from 'react';
import { UploadCloudIcon } from './icons';
import { useTranslation } from '../contexts/i18n';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  previewUrl: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, previewUrl }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImageUpload(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [onImageUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative group w-full h-64 md:h-80 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer transition-all duration-300 ${isDragging ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50 hover:border-green-400'}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        className="hidden"
        aria-label="File Uploader"
      />
      {previewUrl ? (
        <img src={previewUrl} alt="Crop leaf preview" className="w-full h-full object-cover rounded-xl" />
      ) : (
        <div className="text-center p-4">
          <UploadCloudIcon className="mx-auto h-12 w-12 text-gray-400 group-hover:text-green-500 transition-colors" />
          <p className="mt-2 text-sm font-semibold text-gray-700 group-hover:text-green-600">
            {t('uploader.prompt')}
          </p>
          <p className="text-xs text-gray-500">{t('uploader.types')}</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
