// src/utils/helpers.ts
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { ProductionOrderHeader } from '../types/production/order'; // Adjust path

export const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
        }).format(date);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

export const formatDateTime = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false, // 24-hour format
        }).format(date);
    } catch (e) {
        console.error("Error formatting date-time:", e);
        return 'Invalid Date';
    }
};

export const getRestrictedStatusColor = (status: 'Yes' | 'No' | undefined | null): string => {
    if (status === 'Yes') {
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
    } else if (status === 'No') {
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'; // Default/N/A
};

// --- Export Functions ---

interface ExportDataItem {
    'SAP Order ID': string;
    'Product ID': string;
    'Product Description': string;
    'Planned Quantity': number;
    'Completed Quantity': number;
    'Machine': string;
    'Header Date': string;
    'Is Finished': string;
    'Is Approved': string;
    'Is Canceled': string;
    'Is Posted': string;
    'Status Code': number;
    'Restricted (Header)': string;
    // ... potentially more fields for details if requested
}

const mapOrderForExport = (order: ProductionOrderHeader): ExportDataItem => {
    // Determine header restricted status from the first detail, or default
    const headerRestrictedStatus = order.ProductionDetails[0]?.isRestricted || 'No';

    return {
        'SAP Order ID': order.SAPProductionOrderID,
        'Product ID': order.SAPProductID,
        'Product Description': order.SAPProductDescription,
        'Planned Quantity': order.SAPPlannedQuantity,
        'Completed Quantity': order.CompletedQuantity,
        'Machine': order.Machine || 'N/A',
        'Header Date': formatDate(order.ProductionDate),
        'Is Finished': order.isFinished ? 'Yes' : 'No',
        'Is Approved': order.isApproved ? 'Yes' : 'No',
        'Is Canceled': order.isCanceled ? 'Yes' : 'No',
        'Is Posted': order.IsPosted ? 'Yes' : 'No',
        'Status Code': order.StatusCode,
        'Restricted (Header)': headerRestrictedStatus,
    };
};

export const exportToCsv = (data: ProductionOrderHeader[], filename: string) => {
    if (data.length === 0) {
        console.warn('No data to export.');
        return;
    }

    const headers: (keyof ExportDataItem)[] = [
        'SAP Order ID', 'Product ID', 'Product Description', 'Planned Quantity',
        'Completed Quantity', 'Machine', 'Header Date', 'Is Finished', 'Is Approved',
        'Is Canceled', 'Is Posted', 'Status Code', 'Restricted (Header)'
    ];

    const mappedData = data.map(mapOrderForExport);

    const csvRows = [];
    csvRows.push(headers.join(',')); // Add header row

    for (const row of mappedData) {
        const values = headers.map(header => {
            const val = row[header];
            // Handle commas and quotes in values for CSV
            return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
        });
        csvRows.push(values.join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${filename}.csv`);
};

export const exportToXlsx = (data: ProductionOrderHeader[], filename: string) => {
    if (data.length === 0) {
        console.warn('No data to export.');
        return;
    }

    const mappedData = data.map(mapOrderForExport);

    // Create a worksheet
    const ws = XLSX.utils.json_to_sheet(mappedData);

    // Create a workbook and add the worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");

    // Write the workbook to a binary string
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    // Convert the array buffer to a Blob and save
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    saveAs(blob, `${filename}.xlsx`);
};