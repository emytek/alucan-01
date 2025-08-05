// src/hooks/useApprovedOrders.ts
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { toast } from 'sonner';
import useDebounce from '../common/useDebounce';
import { OrdersFilterState } from '../../components/ui/filter/FilterSidebar';


export interface ProductionDetail {
    ProductionDetailID?: string;
    ProductionHeaderID: string;
    ProductionDate: string;
    Shift: string;
    CompletedQuantity: number;
    IdentifiedStockID: string;
    isRestricted: 'Yes' | 'No' | null | undefined;
}

export interface ProductionOrderHeader {
    ProductionHeaderID: string;
    SAPProductionOrderID: string;
    SAPProductDescription: string;
    SAPProductID: string;
    SAPPlannedQuantity: number;
    CompletedQuantity: number;
    StatusCode: number;
    Failed: boolean;
    IsPosted: boolean;
    isCanceled: boolean;
    isApproved: boolean;
    ProductionDate: string | null;
    UoMQuantityPallet: number;
    ProductionDetails: ProductionDetail[];
    Machine: string | null;
    isFinished: boolean;
}

interface ApprovedOrdersResponse {
    data: {
        items: ProductionOrderHeader[];
        totalCount: number;
        allProductIDs: string[];
    };
    message: string;
    status: boolean;
}

interface UseApprovedOrdersProps {
    initialPage: number;
    initialItemsPerPage: number;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const GET_ALL_APPROVED_PRODUCTIONS_ENDPOINT = `${API_BASE_URL}/api/v1/production/get-all-approved-productions-paginated`;
const GET_SINGLE_APPROVED_PRODUCTION_ENDPOINT = `${API_BASE_URL}/api/v1/production/get-approved-production`;
const POST_TO_SAP_ENDPOINT = `${API_BASE_URL}/api/v1/production/post-production`;
const EXPORT_ENDPOINT = `${API_BASE_URL}/api/v1/production/export-approved-productions`;

const useApprovedOrders = ({ initialPage, initialItemsPerPage }: UseApprovedOrdersProps) => {
    const [searchParams, setSearchParams] = useSearchParams();

    const page = Number(searchParams.get('page') || initialPage);
    const itemsPerPage = Number(searchParams.get('itemsPerPage') || initialItemsPerPage);
    const searchTerm = searchParams.get('search') || '';
    const sortColumn = (searchParams.get('sortColumn') as keyof ProductionOrderHeader) || null;
    const sortDirection = (searchParams.get('sortDirection') as 'asc' | 'desc') || 'asc';
    const activeFilters: OrdersFilterState = {
        orderStatuses: searchParams.getAll('status') || [],
        sapProductId: searchParams.get('productId') || null,
        isRestricted: (searchParams.get('restricted') as 'Yes' | 'No' | 'All') || 'All',
    };

    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    const [orders, setOrders] = useState<ProductionOrderHeader[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [allProductIDs, setAllProductIDs] = useState<string[]>([]);
    const [selectedHeaderIDs, setSelectedHeaderIDs] = useState<string[]>([]);

    const queryParams = useMemo(() => {
        const params: Record<string, string> = {
            page: page.toString(),
            itemsPerPage: itemsPerPage.toString(),
            searchTerm: debouncedSearchTerm,
            sortColumn: sortColumn || '',
            sortDirection: sortDirection,
        };

        if (activeFilters.orderStatuses.length > 0) {
            params.status = activeFilters.orderStatuses.join(',');
        }
        if (activeFilters.sapProductId) {
            params.productId = activeFilters.sapProductId;
        }
        if (activeFilters.isRestricted !== 'All') {
            params.restricted = activeFilters.isRestricted;
        }

        return params;
    }, [page, itemsPerPage, debouncedSearchTerm, sortColumn, sortDirection, activeFilters]);

    const fetchApprovedOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axiosInstance.get<ApprovedOrdersResponse>(GET_ALL_APPROVED_PRODUCTIONS_ENDPOINT, {
                params: queryParams,
            });

            if (response.data.status) {
                setOrders(response.data.data.items);
                setTotalCount(response.data.data.totalCount);
                setAllProductIDs(response.data.data.allProductIDs);
            } else {
                setError(response.data.message || 'Failed to fetch approved production orders.');
                toast.error(response.data.message || 'Failed to load orders.');
            }
        } catch (err: any) {
            console.error("Error fetching approved orders:", err);
            setError(err.response?.data?.message || err.message || 'An unexpected error occurred.');
            toast.error(err.response?.data?.message || err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    }, [queryParams]);

    useEffect(() => {
        fetchApprovedOrders();
    }, [fetchApprovedOrders]);

    const handlePageChange = useCallback((newPage: number) => {
        setSearchParams(prev => {
            prev.set('page', String(newPage));
            return prev;
        }, { replace: true });
    }, [setSearchParams]);

    const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
        setSearchParams(prev => {
            prev.set('itemsPerPage', String(newItemsPerPage));
            prev.set('page', '1');
            return prev;
        }, { replace: true });
    }, [setSearchParams]);

    const handleSort = useCallback((column: keyof ProductionOrderHeader) => {
        setSearchParams(prev => {
            const newDirection = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';
            prev.set('sortColumn', column);
            prev.set('sortDirection', newDirection);
            return prev;
        }, { replace: true });
    }, [sortColumn, sortDirection, setSearchParams]);

    const handleApplyFilters = useCallback((newFilters: OrdersFilterState) => {
        setSearchParams(prev => {
            prev.set('page', '1');
            prev.delete('status');
            newFilters.orderStatuses.forEach(status => prev.append('status', status));

            if (newFilters.sapProductId) {
                prev.set('productId', newFilters.sapProductId);
            } else {
                prev.delete('productId');
            }

            if (newFilters.isRestricted && newFilters.isRestricted !== 'All') {
                prev.set('restricted', newFilters.isRestricted);
            } else {
                prev.delete('restricted');
            }
            return prev;
        }, { replace: true });
    }, [setSearchParams]);

    const handleClearAllFilters = useCallback(() => {
        setSearchParams(prev => {
            prev.delete('search');
            prev.delete('status');
            prev.delete('productId');
            prev.delete('restricted');
            prev.set('page', '1');
            return prev;
        }, { replace: true });
        toast.info("All filters cleared.");
    }, [setSearchParams]);

    const handleCheckboxChange = useCallback((headerID: string, isChecked: boolean) => {
        setSelectedHeaderIDs(prev => isChecked ? [...prev, headerID] : prev.filter(id => id !== headerID));
    }, []);

    const handleSelectAllChange = useCallback((isChecked: boolean) => {
        const eligibleIds = orders.filter(o => !o.IsPosted && !o.isCanceled).map(o => o.ProductionHeaderID);
        setSelectedHeaderIDs(isChecked ? eligibleIds : []);
    }, [orders]);

    const allCurrentPageEligibleOrdersSelected = useMemo(() => {
        const eligibleOrders = orders.filter(o => !o.IsPosted && !o.isCanceled);
        if (eligibleOrders.length === 0) return false;
        return eligibleOrders.every(order => selectedHeaderIDs.includes(order.ProductionHeaderID));
    }, [orders, selectedHeaderIDs]);

    return {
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
        setSearchTerm: (value: string) => setSearchParams(prev => {
            if (value) {
                prev.set('search', value);
            } else {
                prev.delete('search');
            }
            prev.set('page', '1');
            return prev;
        }, { replace: true }),
        handlePageChange,
        handleItemsPerPageChange,
        handleSort,
        handleApplyFilters,
        handleClearAllFilters,
        handleCheckboxChange,
        handleSelectAllChange,
        setSelectedHeaderIDs,
        fetchApprovedOrders,
        getSingleApprovedOrderEndpoint: GET_SINGLE_APPROVED_PRODUCTION_ENDPOINT,
        postToSapEndpoint: POST_TO_SAP_ENDPOINT,
        exportEndpoint: EXPORT_ENDPOINT,
    };
};

export default useApprovedOrders;