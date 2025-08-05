// src/components/production/ApprovedOrdersManagementTab.tsx
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import { FaSpinner, FaSortUp, FaSortDown } from 'react-icons/fa';
import { FiSearch, FiFilter, FiDownload, FiEye, FiPrinter, FiX } from 'react-icons/fi';
import { toast, Toaster } from 'sonner';
import Button from '../../../ui/button/Button';
import Loader from '../../../ui/loader/Loader';
import ProdButton from '../../../ui/button/ProdBtn';

import FilterSidebar from '../../../ui/filter/FilterSidebar';

import { ConfirmationModal, ViewOrderModal } from '../../../ui/modal/ConfirmationModal'; // Reusing existing modals
import { formatDate, formatDateTime, getRestrictedStatusColor } from '../../../../utils/ApprovedMgtUtils'
import useApprovedOrders, { ProductionDetail, ProductionOrderHeader } from '../../../../hooks/production/useApprovedOrders';
import axiosInstance from '../../../../api/axiosInstance';

// Helper component for printing
const PrintComponent: React.FC<{ order: ProductionOrderHeader }> = ({ order }) => {
    if (!order) return null;

    return (
        <div className="p-8 font-sans bg-white text-gray-800" style={{ fontFamily: 'sans-serif' }}>
            <h1 className="text-2xl font-bold mb-4">Production Order Details: {order.SAPProductionOrderID}</h1>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <p><strong>Product:</strong> {order.SAPProductDescription} ({order.SAPProductID})</p>
                <p><strong>Planned Quantity:</strong> {order.SAPPlannedQuantity.toLocaleString()}</p>
                <p><strong>Completed Quantity:</strong> {order.CompletedQuantity.toLocaleString()}</p>
                <p><strong>Production Date:</strong> {formatDate(order.ProductionDate)}</p>
            </div>
            <h2 className="text-xl font-bold mt-6 mb-2">Individual Production Entries</h2>
            <table className="w-full text-left table-auto border-collapse">
                <thead>
                    <tr className="border-b border-gray-300">
                        <th className="py-2">Date & Time</th>
                        <th className="py-2">Shift</th>
                        <th className="py-2">Completed Qty</th>
                        <th className="py-2">Restricted</th>
                        <th className="py-2">Stock ID</th>
                    </tr>
                </thead>
                <tbody>
                    {order.ProductionDetails.map((detail: ProductionDetail, index: number) => (
                        <tr key={index} className="border-b border-gray-200">
                            <td className="py-2">{formatDateTime(detail.ProductionDate)}</td>
                            <td className="py-2">{detail.Shift}</td>
                            <td className="py-2">{detail.CompletedQuantity.toLocaleString()}</td>
                            <td className="py-2">{detail.isRestricted || 'N/A'}</td>
                            <td className="py-2">{detail.IdentifiedStockID}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ApprovedOrdersManagementTab: React.FC = () => {
    const navigate = useNavigate();
    const {
        orders,
        loading,
        error,
        totalCount,
        allProductIDs,
        page,
        itemsPerPage,
        searchTerm,
        sortColumn,
        sortDirection,
        activeFilters,
        selectedHeaderIDs,
        allCurrentPageEligibleOrdersSelected,
        setSearchTerm,
        handlePageChange,
        handleItemsPerPageChange,
        handleSort,
        handleApplyFilters,
        handleClearAllFilters,
        handleCheckboxChange,
        handleSelectAllChange,
        setSelectedHeaderIDs,
        fetchApprovedOrders,
        getSingleApprovedOrderEndpoint,
        postToSapEndpoint,
        exportEndpoint,
    } = useApprovedOrders({ initialPage: 1, initialItemsPerPage: 10 });

    const [isFilterSidebarOpen, setIsFilterSidebarOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState<string | null>(null);
    const [selectedOrderForModal, setSelectedOrderForModal] = useState<ProductionOrderHeader | null>(null);
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [isPosting, setIsPosting] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // --- Actions ---

    const handleOpenDetailsModal = useCallback(async (order: ProductionOrderHeader) => {
        setModalLoading(true);
        setModalError(null);
        setSelectedOrderForModal(null);
        setIsDetailsModalOpen(true);
        try {
            const response = await axiosInstance.get<{ data: ProductionOrderHeader; message: string; status: boolean }>(
                getSingleApprovedOrderEndpoint, { params: { sapProductionOrderID: order.SAPProductionOrderID } }
            );
            if (response.data.status && response.data.data) {
                setSelectedOrderForModal(response.data.data);
                toast.success(response.data.message || "Single approved production order details loaded!");
            } else {
                setModalError(response.data.message || 'Failed to fetch single order details.');
                toast.error(response.data.message || "Failed to load single approved order details.");
            }
        } catch (err: any) {
            console.error("Error fetching single approved production order:", err);
            setModalError(err.response?.data?.message || err.message || 'An error occurred.');
            toast.error(err.response?.data?.message || err.message || "An error occurred.");
        } finally {
            setModalLoading(false);
        }
    }, [getSingleApprovedOrderEndpoint]);

    const handleCloseDetailsModal = useCallback(() => {
        setIsDetailsModalOpen(false);
        setSelectedOrderForModal(null);
        setModalError(null);
    }, []);

    const handleNavigateToDetailsPage = useCallback(
        (sapProductionOrderID: string, productionHeaderID: string) => {
            navigate(`/approved-production-order-details/${sapProductionOrderID}?headerID=${productionHeaderID}`);
        }, [navigate]
    );

    const handleOpenConfirmationModal = useCallback(() => {
        const eligibleSelectedOrders = selectedHeaderIDs.filter(id => {
            const order = orders.find(o => o.ProductionHeaderID === id);
            return order && !order.IsPosted && !order.isCanceled;
        });

        if (eligibleSelectedOrders.length === 0) {
            toast.error("Please select at least one order that has not been posted or canceled yet.");
            setSelectedHeaderIDs([]);
            return;
        }
        setSelectedHeaderIDs(eligibleSelectedOrders);
        setIsConfirmationModalOpen(true);
    }, [selectedHeaderIDs, orders, setSelectedHeaderIDs]);

    const handleCloseConfirmationModal = useCallback(() => setIsConfirmationModalOpen(false), []);

    const handleBulkPostToSAP = useCallback(async () => {
        if (selectedHeaderIDs.length === 0) {
            toast.error("No production orders selected for posting.");
            handleCloseConfirmationModal();
            return;
        }
        setIsPosting(true);
        try {
            const response = await axiosInstance.post<{ data: any; message: string; status: boolean }>(
                postToSapEndpoint, selectedHeaderIDs
            );
            if (response.status === 200 || response.status === 201) {
                toast.success(`${selectedHeaderIDs.length} order(s) successfully posted to SAP.`);
                setSelectedHeaderIDs([]);
                fetchApprovedOrders();
            } else {
                throw new Error(response.data?.message || "Unexpected server response during bulk posting.");
            }
        } catch (err: any) {
            const message = err.response?.data?.message || err.message || "Something went wrong during bulk posting.";
            toast.error(`Failed to post to SAP. ${message}`);
            console.error("Error during bulk SAP posting:", err);
        } finally {
            setIsPosting(false);
            handleCloseConfirmationModal();
        }
    }, [selectedHeaderIDs, fetchApprovedOrders, handleCloseConfirmationModal, postToSapEndpoint, setSelectedHeaderIDs]);

    const handleExport = useCallback(async () => {
        setIsExporting(true);
        try {
            const response = await axiosInstance.get(exportEndpoint, {
                params: {
                    ...Object.fromEntries(new URLSearchParams(window.location.search)),
                    format: 'csv'
                },
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'approved_productions.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success("File export started successfully.");
        } catch (err: any) {
            console.error("Export error:", err);
            toast.error("Failed to export data. Please try again.");
        } finally {
            setIsExporting(false);
        }
    }, [exportEndpoint]);

    const handlePrint = useCallback((order: ProductionOrderHeader) => {
        const printWindow = window.open('', '_blank', 'width=800,height=600');
        if (printWindow) {
            printWindow.document.write('<!DOCTYPE html><html><head><title>Print Production Order</title><style>body { font-family: sans-serif; }</style></head><body><div id="print-root"></div></body></html>');
            printWindow.document.close();

            const printRoot = printWindow.document.getElementById('print-root');
            if (printRoot) {
                const root = createRoot(printRoot);
                root.render(<PrintComponent order={order} />);
                
                // Use a slight delay to ensure rendering is complete before printing
                setTimeout(() => {
                    printWindow.print();
                    root.unmount(); // Clean up the root after printing
                }, 500);
            }
        } else {
            toast.error("Could not open print window. Please check your browser settings.");
        }
    }, []);

    const activeFilterPills = useMemo(() => {
        const pills: { label: string; onRemove: () => void }[] = [];
        if (searchTerm) {
            pills.push({
                label: `Search: "${searchTerm}"`,
                onRemove: () => setSearchTerm('')
            });
        }
        activeFilters.orderStatuses.forEach((status: string) => {
            pills.push({
                label: `Status: ${status}`,
                onRemove: () => handleApplyFilters({
                    ...activeFilters,
                    orderStatuses: activeFilters.orderStatuses.filter((s: string) => s !== status)
                })
            });
        });
        if (activeFilters.sapProductId) {
            pills.push({
                label: `Product ID: ${activeFilters.sapProductId}`,
                onRemove: () => handleApplyFilters({
                    ...activeFilters,
                    sapProductId: null
                })
            });
        }
        if (activeFilters.isRestricted && activeFilters.isRestricted !== 'All') {
            pills.push({
                label: `Restricted: ${activeFilters.isRestricted}`,
                onRemove: () => handleApplyFilters({
                    ...activeFilters,
                    isRestricted: 'All'
                })
            });
        }
        return pills;
    }, [searchTerm, activeFilters, handleApplyFilters, setSearchTerm]);

    if (loading && orders.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[500px] bg-white shadow-md rounded-lg p-6 dark:bg-gray-800">
                <Loader />
                <p className="text-gray-600 dark:text-gray-300 ml-3">Loading approved production orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white shadow-md rounded-lg p-6 text-center py-10 dark:bg-gray-800">
                <p className="text-red-500">Error: {error}</p>
                <Button onClick={fetchApprovedOrders} className="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                    Retry
                </Button>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white shadow-md rounded-lg p-6 dark:bg-gray-800 min-h-[70vh] relative">
                {/* Header and Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                    <h2 className="text-2xl font-semibold text-gray-700 dark:text-white">Approved Production Orders</h2>
                    <div className="flex items-center space-x-2">
                        {selectedHeaderIDs.length > 0 && (
                            <Button onClick={handleOpenConfirmationModal} variant="primary" disabled={isPosting}>
                                {isPosting ? <FaSpinner className="animate-spin mr-2" /> : null}
                                {isPosting ? "Posting..." : `Post Order(s) (${selectedHeaderIDs.length})`}
                            </Button>
                        )}
                        <Button onClick={handleExport} variant="outline" startIcon={isExporting ? <FaSpinner className="animate-spin" /> : <FiDownload className="h-5 w-5" />} disabled={isExporting}>
                            {isExporting ? "Exporting..." : "Export"}
                        </Button>
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="mb-6 flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative flex-grow w-full sm:w-auto">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><FiSearch className="h-5 w-5 text-gray-400" /></div>
                        <input
                            type="text"
                            placeholder="Search by Order ID, Product..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
                        />
                    </div>
                    <Button onClick={() => setIsFilterSidebarOpen(true)} variant="outline" startIcon={<FiFilter className="h-5 w-5" />}>
                        Filters {activeFilterPills.length > 0 && `(${activeFilterPills.length})`}
                    </Button>
                </div>

                {/* Active Filter Pills Display */}
                {activeFilterPills.length > 0 && (
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Active Filters:</span>
                        {activeFilterPills.map((pill, index) => (
                            <span key={index} className="inline-flex items-center bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                {pill.label}
                                <FiX className="ml-1 cursor-pointer h-3 w-3" onClick={pill.onRemove} />
                            </span>
                        ))}
                        <ProdButton onClick={handleClearAllFilters} variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900">
                            Clear All
                        </ProdButton>
                    </div>
                )}

                {/* Orders Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-blue-600"
                                        onChange={(e) => handleSelectAllChange(e.target.checked)}
                                        checked={allCurrentPageEligibleOrdersSelected}
                                        ref={input => {
                                            if (input) {
                                                const someSelected = selectedHeaderIDs.length > 0 && !allCurrentPageEligibleOrdersSelected;
                                                input.indeterminate = someSelected;
                                            }
                                        }}
                                        disabled={orders.filter(o => !o.IsPosted && !o.isCanceled).length === 0}
                                    />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => handleSort('SAPProductionOrderID')}>
                                    <div className="flex items-center">
                                        SAP Order ID
                                        {sortColumn === 'SAPProductionOrderID' && (<span className="ml-1">{sortDirection === 'asc' ? <FaSortUp className="h-4 w-4" /> : <FaSortDown className="h-4 w-4" />}</span>)}
                                    </div>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Planned Qty</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Completed Qty</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Restricted?</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Header Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                            {orders.length > 0 ? (
                                orders.map((order) => (
                                    <tr key={order.ProductionHeaderID} className="hover:bg-gray-50 transition-colors duration-150 dark:hover:bg-gray-700">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {!order.IsPosted && !order.isCanceled && (
                                                <input
                                                    type="checkbox"
                                                    className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out dark:bg-gray-700 dark:border-gray-600"
                                                    checked={selectedHeaderIDs.includes(order.ProductionHeaderID)}
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleCheckboxChange(order.ProductionHeaderID, e.target.checked)}
                                                />
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400" onClick={() => handleNavigateToDetailsPage(order.SAPProductionOrderID, order.ProductionHeaderID)}>
                                            {order.SAPProductionOrderID}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 dark:text-white">{order.SAPProductDescription}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{order.SAPProductID}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{order.SAPPlannedQuantity.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{order.CompletedQuantity.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRestrictedStatusColor(order.ProductionDetails[0]?.isRestricted)}`}>
                                                {order.ProductionDetails[0]?.isRestricted || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{formatDate(order.ProductionDate)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {order.isCanceled ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100">Canceled</span>
                                            ) : order.IsPosted ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">Posted</span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100">Pending Post</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center space-x-3">
                                                <button onClick={() => handleOpenDetailsModal(order)} className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200" title="Quick View Details">
                                                    <FiEye className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handlePrint(order)} className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200" title="Print Details">
                                                    <FiPrinter className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={9} className="text-center py-4 text-gray-500 dark:text-gray-400">
                                        No approved production orders found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {loading && orders.length > 0 && <div className="absolute inset-0 bg-white/70 dark:bg-gray-800/70 flex items-center justify-center"><Loader /></div>}

                {/* Pagination and Page Size Control */}
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 dark:text-gray-300">
                    <div className="flex items-center space-x-2">
                        <label htmlFor="itemsPerPage" className="text-sm">Items per page:</label>
                        <select
                            id="itemsPerPage"
                            value={itemsPerPage}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleItemsPerPageChange(Number(e.target.value))}
                            className="block w-20 pl-3 pr-8 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                    </div>

                    <span className="text-sm">
                        Showing {Math.min(totalCount, (page - 1) * itemsPerPage + 1)} to {Math.min(page * itemsPerPage, totalCount)} of {totalCount} results
                    </span>

                    <div className="flex space-x-1">
                        <Button onClick={() => handlePageChange(page - 1)} variant="outline" disabled={page === 1 || totalCount === 0}>Previous</Button>
                        <Button onClick={() => handlePageChange(page + 1)} variant="outline" disabled={page * itemsPerPage >= totalCount || totalCount === 0}>Next</Button>
                    </div>
                </div>

                {/* Quick-View Details Modal */}
                <ViewOrderModal isOpen={isDetailsModalOpen} onClose={handleCloseDetailsModal} title={`Details for Order: ${selectedOrderForModal?.SAPProductionOrderID || (modalLoading ? 'Loading...' : 'N/A')}`}>
                    {modalLoading ? (<div className="p-4 text-center text-gray-600 dark:text-gray-300"><Loader /></div>) : modalError ? (<div className="p-4 text-center text-red-500">Error: {modalError}</div>) : selectedOrderForModal ? (
                        <div className="p-4 text-gray-700 dark:text-gray-300 space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Order Header Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4">
                                <p><strong>Product:</strong> {selectedOrderForModal.SAPProductDescription} ({selectedOrderForModal.SAPProductID})</p>
                                <p><strong>Planned Quantity:</strong> {selectedOrderForModal.SAPPlannedQuantity.toLocaleString()}</p>
                                <p><strong>Completed Quantity:</strong> {selectedOrderForModal.CompletedQuantity.toLocaleString()}</p>
                                <p><strong>Machine:</strong> {selectedOrderForModal.Machine || 'N/A'}</p>
                                <p><strong>Production Date (Header):</strong> {formatDate(selectedOrderForModal.ProductionDate)}</p>
                                <p><strong>Status Code:</strong> {selectedOrderForModal.StatusCode} {selectedOrderForModal.Failed ? '(Failed)' : ''}</p>
                                <p><strong>UoM Quantity Pallet:</strong> {selectedOrderForModal.UoMQuantityPallet.toLocaleString()}</p>
                                <p><strong>Is Finished:</strong> {selectedOrderForModal.isFinished ? 'Yes' : 'No'}</p>
                                <p><strong>Is Approved:</strong> {selectedOrderForModal.isApproved ? 'Yes' : 'No'}</p>
                                <p><strong>Is Posted:</strong> {selectedOrderForModal.IsPosted ? 'Yes' : 'No'}</p>
                                <p><strong>Is Canceled:</strong> {selectedOrderForModal.isCanceled ? 'Yes' : 'No'}</p>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-3">Individual Production Entries</h3>
                            {selectedOrderForModal.ProductionDetails && selectedOrderForModal.ProductionDetails.length > 0 ? (
                                <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-md">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Date & Time</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Shift</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Completed Qty</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Restricted</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Stock ID</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                                            {selectedOrderForModal.ProductionDetails.map((detail: ProductionDetail) => (
                                                <tr key={detail.ProductionDetailID} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{formatDateTime(detail.ProductionDate)}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{detail.Shift}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{detail.CompletedQuantity.toLocaleString()}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRestrictedStatusColor(detail.isRestricted)}`}>
                                                            {detail.isRestricted || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{detail.IdentifiedStockID}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-gray-600 dark:text-gray-400 text-sm">No individual production entries found for this order.</p>
                            )}
                            <div className="flex justify-end pt-4">
                                <Button onClick={() => handleNavigateToDetailsPage(selectedOrderForModal.SAPProductionOrderID, selectedOrderForModal.ProductionHeaderID)} variant="primary">
                                    View Full Details Page
                                </Button>
                            </div>
                        </div>
                    ) : null}
                </ViewOrderModal>

                {/* Confirmation Modal for Bulk Post */}
                <ConfirmationModal
                    isOpen={isConfirmationModalOpen}
                    onClose={handleCloseConfirmationModal}
                    onConfirm={handleBulkPostToSAP}
                    title={`Confirm Posting to SAP (${selectedHeaderIDs.length} Order${selectedHeaderIDs.length > 1 ? 's' : ''})`}
                    description={`You are about to approve ${selectedHeaderIDs.length} production order(s). This action cannot be reversed. Are you sure you want to proceed?`}
                />

                {/* Filter Sidebar Component */}
                <FilterSidebar
                    isOpen={isFilterSidebarOpen}
                    onClose={() => setIsFilterSidebarOpen(false)}
                    filters={activeFilters}
                    onApplyFilters={handleApplyFilters}
                    allProductIDs={allProductIDs}
                />
            </div>
            <Toaster richColors position="bottom-right" />
        </>
    );
};

export default ApprovedOrdersManagementTab;