import React from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

const PdfPreview = ({ fileId, apiUrl, onClose }) => {
  const pdfUrl = `${apiUrl}/preview/${fileId}`;
  
  const handleDownload = () => {
    window.open(`${apiUrl}/download/${fileId}`, '_blank');
  };
  
  const handleOpenInNewTab = () => {
    window.open(pdfUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        {/* Backdrop */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative inline-block w-full max-w-6xl overflow-hidden text-left align-bottom transition-all transform bg-white dark:bg-gray-800 rounded-lg shadow-xl sm:my-8 sm:align-middle">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              PDF Preview
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleOpenInNewTab}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-5 h-5" />
              </button>
              <button
                onClick={handleDownload}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                title="Download PDF"
              >
                <Download className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* PDF Viewer */}
          <div className="p-4 bg-gray-50 dark:bg-gray-900" style={{ height: '75vh' }}>
            <iframe
              src={pdfUrl}
              className="w-full h-full rounded-lg border border-gray-200 dark:border-gray-700"
              title="PDF Preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PdfPreview;