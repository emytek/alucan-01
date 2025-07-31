// src/components/ExportOptionsModal.tsx
import React, { useState } from 'react';
import { createPortal } from 'react-dom';

import { ExportFormat, ExportType } from '../../../../types/production/order'; // Adjust path
import ProdButton from '../../button/ProdBtn';

interface ExportOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmExport: (exportType: ExportType, format: ExportFormat) => void;
  hasSelection: boolean;
  hasFilters: boolean;
  itemCount: number; // Total items in current filtered/sorted view
}

const ExportOptionsModal: React.FC<ExportOptionsModalProps> = ({
  isOpen,
  onClose,
  onConfirmExport,
  hasSelection,
  itemCount,
}) => {
  const [exportType, setExportType] = useState<ExportType>('filtered');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirmExport(exportType, exportFormat);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Export Orders</h3>

        <div className="mb-6">
          <h4 className="text-md font-semibold text-gray-800 dark:text-white mb-2">What to Export?</h4>
          <div className="space-y-2 text-gray-700 dark:text-gray-300">
            <div>
              <input
                type="radio"
                id="export-filtered"
                name="exportType"
                value="filtered"
                checked={exportType === 'filtered'}
                onChange={() => setExportType('filtered')}
                className="mr-2 text-blue-600 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="export-filtered">Current View ({itemCount} orders)</label>
            </div>
            <div>
              <input
                type="radio"
                id="export-selected"
                name="exportType"
                value="selected"
                checked={exportType === 'selected'}
                onChange={() => setExportType('selected')}
                disabled={!hasSelection}
                className={`mr-2 ${!hasSelection ? 'opacity-50 cursor-not-allowed' : 'text-blue-600 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600'}`}
              />
              <label htmlFor="export-selected" className={`${!hasSelection ? 'text-gray-400 dark:text-gray-500' : ''}`}>Selected Orders ({hasSelection ? 'checked' : 'none'})</label>
            </div>
            <div>
              <input
                type="radio"
                id="export-all"
                name="exportType"
                value="all"
                checked={exportType === 'all'}
                onChange={() => setExportType('all')}
                className="mr-2 text-blue-600 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
              <label htmlFor="export-all">All Orders (Ignores filters/selection)</label>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-md font-semibold text-gray-800 dark:text-white mb-2">Export Format</h4>
          <div className="space-x-4 text-gray-700 dark:text-gray-300">
            <input
              type="radio"
              id="format-csv"
              name="exportFormat"
              value="csv"
              checked={exportFormat === 'csv'}
              onChange={() => setExportFormat('csv')}
              className="mr-2 text-blue-600 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            />
            <label htmlFor="format-csv">CSV</label>

            <input
              type="radio"
              id="format-xlsx"
              name="exportFormat"
              value="xlsx"
              checked={exportFormat === 'xlsx'}
              onChange={() => setExportFormat('xlsx')}
              className="mr-2 text-blue-600 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            />
            <label htmlFor="format-xlsx">Excel (XLSX)</label>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <ProdButton onClick={onClose} variant="outline">
            Cancel
          </ProdButton>
          <ProdButton onClick={handleConfirm} variant="primary">
            Export
          </ProdButton>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ExportOptionsModal;