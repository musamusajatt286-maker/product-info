
import React from 'react';
import { GeneratedAsset } from '../types';

interface ImageGridProps {
  assets: GeneratedAsset[];
}

const ImageGrid: React.FC<ImageGridProps> = ({ assets }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Generated Marketing Assets</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {assets.map((asset) => (
          <div key={asset.id} className="relative group overflow-hidden rounded-lg border border-gray-200 aspect-square flex items-center justify-center bg-gray-50">
            {asset.status === 'completed' ? (
              <img 
                src={asset.url} 
                alt={asset.label} 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : asset.status === 'loading' ? (
              <div className="flex flex-col items-center justify-center p-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                <span className="text-[10px] text-gray-500 text-center">{asset.label}</span>
              </div>
            ) : asset.status === 'error' ? (
              <div className="p-4 text-center">
                <span className="text-red-500 text-xs">Failed to generate</span>
                <span className="block text-[10px] text-gray-400">{asset.label}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center opacity-30">
                 <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                 </svg>
                 <span className="text-[10px] uppercase font-bold">{asset.label}</span>
              </div>
            )}
            <div className="absolute top-0 left-0 bg-black/60 text-white px-2 py-1 text-[8px] uppercase font-bold tracking-tighter rounded-br-lg">
              {asset.category}
            </div>
            {asset.status === 'completed' && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button 
                  onClick={() => window.open(asset.url, '_blank')}
                  className="bg-white text-gray-800 p-2 rounded-full shadow-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGrid;
