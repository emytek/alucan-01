// src/components/PrintBarcodeModal.tsx
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import JsBarcode from 'jsbarcode';

import { FiX, FiPrinter } from 'react-icons/fi';
import Button from '../../button/Button';

interface PrintBarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
  productId: string | null;
  batchId?: string | null; // Optional, as not all orders might have a batch
}

const PrintBarcodeModal: React.FC<PrintBarcodeModalProps> = ({
  isOpen,
  onClose,
  orderId,
  productId,
  batchId,
}) => {
  const barcodeSvgRef = useRef<SVGSVGElement>(null);

  const barcodeValue = orderId ?
    `PO:${orderId}${productId ? `|PROD:${productId}` : ''}${batchId ? `|BATCH:${batchId}` : ''}`
    : '';

  useEffect(() => {
    if (isOpen && barcodeSvgRef.current && barcodeValue) {
      try {
        JsBarcode(barcodeSvgRef.current, barcodeValue, {
          format: "CODE128", // Common format for general data
          displayValue: true,
          fontSize: 14,
          textMargin: 6,
          height: 80,
          width: 2,
          lineColor: "#333", // Dark color for better scanning
        });
      } catch (error) {
        console.error("Error generating barcode:", error);
        // You might want to display a user-friendly error message in the modal
      }
    }
  }, [isOpen, barcodeValue]);

  const handlePrint = () => {
    if (barcodeSvgRef.current) {
      const printContent = barcodeSvgRef.current.outerHTML;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
          <head>
            <title>Print Barcode</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
              svg { max-width: 100%; height: auto; }
              .print-info { margin-top: 20px; font-size: 14px; color: #555; }
              @media print {
                button { display: none; } /* Hide buttons in print view */
              }
            </style>
          </head>
          <body>
            <h1>Production Order Barcode</h1>
            <div style="margin-bottom: 20px;">
              <p><strong>Order ID:</strong> ${orderId || 'N/A'}</p>
              <p><strong>Product ID:</strong> ${productId || 'N/A'}</p>
              ${batchId ? `<p><strong>Batch:</strong> ${batchId}</p>` : ''}
            </div>
            ${printContent}
            <div class="print-info">
              <p>Generated on: ${new Date().toLocaleString()}</p>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              }
            </script>
          </body>
          </html>
        `);
        printWindow.document.close();
        // The script inside the new window will handle print and close.
      } else {
        alert("Pop-up blocked. Please allow pop-ups for this site to print.");
      }
    }
  };


  if (!isOpen || !orderId) return null; // Ensure orderId is available for display

  return createPortal(
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-lg w-full p-6">
        <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Print Barcode</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <div className="text-center mb-6">
          {barcodeValue ? (
            <>
              <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">Scan this barcode to identify the order.</p>
              <div className="bg-white dark:bg-gray-900 p-4 rounded-md inline-block border border-gray-200 dark:border-gray-700">
                <svg ref={barcodeSvgRef}></svg>
              </div>
              <div className="mt-4 text-gray-800 dark:text-gray-200 text-sm font-mono break-words">
                <p>{barcodeValue}</p>
              </div>
            </>
          ) : (
            <p className="text-red-500">Error: Could not generate barcode. Order ID missing.</p>
          )}
        </div>

        <div className="flex justify-end space-x-3">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          <Button onClick={handlePrint} variant="primary" startIcon={<FiPrinter className="h-5 w-5" />}>
            Print
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PrintBarcodeModal;