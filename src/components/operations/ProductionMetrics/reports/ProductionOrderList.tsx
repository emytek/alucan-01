// import React, { useState, useEffect, useRef, useCallback } from "react";
// import {
//   FiDownload,
//   FiRefreshCcw,
//   FiChevronLeft,
//   FiChevronRight,
// } from "react-icons/fi";
// import dayjs from "dayjs";
// import { useNavigate } from "react-router-dom"; // Import useNavigate
// import Button from "../../../ui/button/Button";
// import axiosInstance from "../../../../api/axiosInstance";
// import { toast, Toaster } from "sonner";
// import Loader from "../../../ui/loader/Loader";

// // Re-defining interfaces for clarity, assume they might be in a shared types file
// interface ProductionDetail {
//   ProductionDetailID: string;
//   ProductionHeaderID: string;
//   ProductionDate: string; // ISO 8601 string
//   Shift: "M" | "A" | "N";
//   isRestricted: "Yes" | "No" | null;
//   CompletedQuantity: number;
//   IdentifiedStockID: string;
// }

// interface ProductionOrder {
//   ProductionHeaderID: string; // Add this, it's crucial for the detail page
//   SAPProductionOrderID: string;
//   SAPProductionOrderObjectID: string | null;
//   SAPProductionProposalID: string | null;
//   SAPProductionProposalObjectID: string | null;
//   SAPSupplyTaskID: string | null;
//   SAPMakeTaskID: string | null;
//   SAPProductID: string;
//   SAPProductDescription: string;
//   SAPPlannedQuantity: number;
//   CompletedQuantity: number;
//   StatusCode: number; // Added based on your backend response
//   Failed: boolean; // Added based on your backend response
//   IsPosted: boolean; // Added based on your backend response
//   Machine: string | null; // Added based on your backend response
//   isFinished: boolean; // Added based on your backend response
//   isApproved: boolean; // Added based on your backend response
//   ProductionDate: string | null; // Added based on your backend response (Header Production Date)
//   UoMQuantityPallet: number; // Added based on your backend response
//   ProductionDetails: ProductionDetail[]; // Added based on your backend response
// }

// interface ApiResponse {
//   status: boolean;
//   message: string;
//   data: {
//     TotalRecords: number;
//     PageNumber: number;
//     PageSize: number;
//     Data: ProductionOrder[];
//   };
// }

// export default function ProductionOrderReports() {
//   const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>(
//     []
//   );
//   const [startDate, setStartDate] = useState<string>(
//     dayjs().format("YYYY-MM-DD")
//   );
//   const [endDate, setEndDate] = useState<string>(dayjs().format("YYYY-MM-DD"));
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [currentPage, setCurrentPage] = useState<number>(1);
//   const [pageSize, setPageSize] = useState<number>(10); // Default page size
//   const [totalPages, setTotalPages] = useState<number>(1);
//   const [totalRecords, setTotalRecords] = useState<number>(0);

//   const navigate = useNavigate(); // Initialize useNavigate

//   const startDateInputRef = useRef<HTMLInputElement | null>(null);
//   const endDateInputRef = useRef<HTMLInputElement | null>(null);

//   // useCallback to memoize the fetch function, preventing unnecessary re-renders
//   const fetchProductionOrders = useCallback(
//     async (page: number, size: number, from: string, to: string) => {
//       setLoading(true);
//       setError(null);
//       try {
//         // Construct the API URL with all query parameters
//         const url = `/api/v1/production/get-all-productions-by-date?startDate=${from}&endDate=${to}&pageNumber=${page}&pageSize=${size}`;
//         const response = await axiosInstance.get<ApiResponse>(url);

//         if (response.data.status) {
//           setProductionOrders(response.data.data.Data);
//           setTotalRecords(response.data.data.TotalRecords);
//           setTotalPages(Math.ceil(response.data.data.TotalRecords / size)); // Calculate total pages
//           setCurrentPage(response.data.data.PageNumber); // Ensure current page matches server if it adjusts
//           toast.success(
//             response.data.message || "Production orders loaded successfully!"
//           );
//         } else {
//           setError(
//             response.data.message || "Failed to load production orders."
//           );
//           setProductionOrders([]);
//           setTotalPages(1);
//           setTotalRecords(0);
//           toast.error(
//             response.data.message || "Failed to load production orders."
//           );
//         }
//       } catch (err: any) {
//         setError(
//           err.message ||
//             "An unexpected error occurred while fetching production orders."
//         );
//         setProductionOrders([]);
//         setTotalPages(1);
//         setTotalRecords(0);
//         toast.error(
//           err.message ||
//             "An unexpected error occurred while fetching production orders."
//         );
//         console.error("Fetch Production Orders Error:", err);
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   ); // No external dependencies for this useCallback, parameters are passed in

//   // Initial fetch on component mount and when page/size/dates change
//   useEffect(() => {
//     fetchProductionOrders(currentPage, pageSize, startDate, endDate);
//   }, [currentPage, pageSize, startDate, endDate, fetchProductionOrders]);

//   const handleLoadData = () => {
//     // Reset to first page when new date range is loaded
//     setCurrentPage(1);
//     // fetchProductionOrders will be called by the useEffect
//   };

//   const handleReset = () => {
//     const today = dayjs().format("YYYY-MM-DD");
//     setStartDate(today);
//     setEndDate(today);
//     setCurrentPage(1); // Reset to first page
//     setPageSize(10); // Reset page size to default
//     // fetchProductionOrders will be called by the useEffect
//   };

//   const handlePageChange = (newPage: number) => {
//     if (newPage > 0 && newPage <= totalPages) {
//       setCurrentPage(newPage);
//     }
//   };

//   const handlePageSizeChange = (
//     event: React.ChangeEvent<HTMLSelectElement>
//   ) => {
//     const newSize = Number(event.target.value);
//     setPageSize(newSize);
//     setCurrentPage(1); // Reset to first page when page size changes
//   };

//   const handleRowClick = (order: ProductionOrder) => {
//     // Navigate to the details page, passing the ProductionHeaderID via state
//     // You can also pass SAPProductionOrderID or other identifiers if needed for the details page
//     navigate(`/production-orders/${order.ProductionHeaderID}/details`, {
//       state: {
//         productionHeaderID: order.ProductionHeaderID,
//         sapProductionOrderID: order.SAPProductionOrderID, // Pass this if the details page needs it
//         // userID: 'some-user-id' // If the details page needs a userID for its fetch, get it from your auth context here
//       },
//     });
//   };

//   return (
//     <>
//       <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
//         <div className="max-w-7xl mx-auto bg-white shadow-md rounded-lg p-6 dark:bg-gray-800 dark:text-gray-100">
//           <h4 className="text-lg font-semibold mb-6 text-gray-700 dark:text-gray-100">
//             Production Order Reports
//           </h4>
//           <div className="mb-6 flex flex-wrap items-center gap-4">
//             <div className="flex items-center space-x-2 mb-2 sm:mb-0">
//               <label
//                 htmlFor="startDate"
//                 className="block text-sm font-medium text-gray-700 dark:text-gray-300"
//               >
//                 From:
//               </label>
//               <input
//                 ref={startDateInputRef}
//                 type="date"
//                 id="startDate"
//                 className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full sm:w-auto sm:text-sm border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
//                 value={startDate}
//                 onChange={(e) => setStartDate(e.target.value)}
//               />
//             </div>
//             <div className="flex items-center space-x-2 mb-2 sm:mb-0">
//               <label
//                 htmlFor="endDate"
//                 className="block text-sm font-medium text-gray-700 dark:text-gray-300"
//               >
//                 To:
//               </label>
//               <input
//                 ref={endDateInputRef}
//                 type="date"
//                 id="endDate"
//                 className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full sm:w-auto sm:text-sm border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
//                 value={endDate}
//                 onChange={(e) => setEndDate(e.target.value)}
//               />
//             </div>
//             <Button
//               onClick={handleLoadData}
//               disabled={loading}
//               className="flex items-center space-x-2"
//             >
//               {loading ? (
//                 <span className="animate-spin h-5 w-5 border-b-2 border-white rounded-full"></span>
//               ) : (
//                 <FiDownload />
//               )}
//               <span>Load Data</span>
//             </Button>
//             <Button
//               variant="outline"
//               onClick={handleReset}
//               disabled={loading}
//               className="flex items-center space-x-2"
//             >
//               {loading ? (
//                 <span className="animate-spin h-5 w-5 border-b-2 border-brand-500 rounded-full"></span>
//               ) : (
//                 <FiRefreshCcw />
//               )}
//               <span>Reset</span>
//             </Button>
//           </div>

//           <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
//             <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
//               <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0 z-10">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
//                     Production Order ID
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
//                     Product ID
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
//                     Product Description
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
//                     Planned Quantity
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
//                     Completed Quantity
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
//                 {productionOrders.length > 0 ? (
//                   productionOrders.map((order) => (
//                     <tr
//                       key={order.ProductionHeaderID}
//                       onClick={() => handleRowClick(order)}
//                       className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
//                     >
//                       <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
//                         {order.SAPProductionOrderID}
//                       </td>
//                       <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
//                         {order.SAPProductID}
//                       </td>
//                       <td className="px-4 py-4 text-sm text-gray-800 dark:text-gray-200">
//                         {order.SAPProductDescription}
//                       </td>
//                       <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
//                         {order.SAPPlannedQuantity.toLocaleString()}
//                       </td>
//                       <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
//                         {order.CompletedQuantity.toLocaleString()}
//                       </td>
//                     </tr>
//                   ))
//                 ) : !loading && error ? (
//                   <tr>
//                     <td
//                       colSpan={5}
//                       className="px-4 py-4 text-center text-gray-500 dark:text-gray-400"
//                     >
//                       {error}
//                     </td>
//                   </tr>
//                 ) : loading ? (
//                   <tr>
//                     <td
//                       colSpan={5}
//                       className="px-4 py-4 text-center text-gray-500 dark:text-gray-400"
//                     >
//                      <Loader />
//                     </td>
//                   </tr>
//                 ) : (
//                   <tr>
//                     <td
//                       colSpan={5}
//                       className="px-4 py-4 text-center text-gray-500 dark:text-gray-400"
//                     >
//                       No production orders found for the selected range.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination Controls */}
//           {totalRecords > 0 && (
//             <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0">
//               <div className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
//                 <span>Items per page:</span>
//                 <select
//                   value={pageSize}
//                   onChange={handlePageSizeChange}
//                   className="p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
//                 >
//                   <option value={5}>5</option>
//                   <option value={10}>10</option>
//                   <option value={20}>20</option>
//                   <option value={50}>50</option>
//                 </select>
//               </div>
//               <div className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
//                 <span>
//                   Page {currentPage} of {totalPages} ({totalRecords} records)
//                 </span>
//                 <Button
//                   onClick={() => handlePageChange(currentPage - 1)}
//                   disabled={currentPage === 1 || loading}
//                   variant="outline"
//                   size="sm"
//                   className="flex items-center"
//                 >
//                   <FiChevronLeft className="mr-1" /> Previous
//                 </Button>
//                 <Button
//                   onClick={() => handlePageChange(currentPage + 1)}
//                   disabled={currentPage === totalPages || loading}
//                   variant="outline"
//                   size="sm"
//                   className="flex items-center"
//                 >
//                   Next <FiChevronRight className="ml-1" />
//                 </Button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//       <Toaster richColors />
//     </>
//   );
// }


import React, { useState, useEffect, useRef, useCallback } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import Button from "../../../ui/button/Button";
import axiosInstance from "../../../../api/axiosInstance";
import { toast, Toaster } from "sonner";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, DownloadIcon, ExternalLinkIcon, FileTextIcon, PrinterIcon, RefreshCcwIcon, SearchIcon } from "lucide-react";


// Re-defining interfaces for clarity, assume they might be in a shared types file
interface ProductionDetail {
  ProductionDetailID: string;
  ProductionHeaderID: string;
  ProductionDate: string; // ISO 8601 string
  Shift: "M" | "A" | "N";
  isRestricted: "Yes" | "No" | null;
  CompletedQuantity: number;
  IdentifiedStockID: string;
}

interface ProductionOrder {
  ProductionHeaderID: string; // Add this, it's crucial for the detail page
  SAPProductionOrderID: string;
  SAPProductionOrderObjectID: string | null;
  SAPProductionProposalID: string | null;
  SAPProductionProposalObjectID: string | null;
  SAPSupplyTaskID: string | null;
  SAPMakeTaskID: string | null;
  SAPProductID: string;
  SAPProductDescription: string;
  SAPPlannedQuantity: number;
  CompletedQuantity: number;
  StatusCode: number; // Added based on your backend response
  Failed: boolean; // Added based on your backend response
  IsPosted: boolean; // Added based on your backend response
  Machine: string | null; // Added based on your backend response
  isFinished: boolean; // Added based on your backend response
  isApproved: boolean; // Added based on your backend response
  ProductionDate: string | null; // Added based on your backend response (Header Production Date)
  UoMQuantityPallet: number; // Added based on your backend response
  ProductionDetails: ProductionDetail[]; // Added based on your backend response
}

interface ApiResponse {
  status: boolean;
  message: string;
  data: {
    TotalRecords: number;
    PageNumber: number;
    PageSize: number;
    Data: ProductionOrder[];
  };
}

// Skeleton Loader Component
const TableSkeleton = ({ rows, cols }: { rows: number; cols: number }) => (
  <>
    {[...Array(rows)].map((_, rowIndex) => (
      <tr key={rowIndex} className="animate-pulse">
        {[...Array(cols)].map((_, colIndex) => (
          <td key={colIndex} className="px-4 py-4 whitespace-nowrap">
            <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-full"></div>
          </td>
        ))}
      </tr>
    ))}
  </>
);

export default function ProductionOrderReports() {
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>(
    []
  );
  const [startDate, setStartDate] = useState<string>(
    dayjs().subtract(7, 'day').format("YYYY-MM-DD") // Default to last 7 days
  );
  const [endDate, setEndDate] = useState<string>(dayjs().format("YYYY-MM-DD"));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);

  // New states for filtering and sorting
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>(""); // New state for debounced term
  const [statusCodeFilter, setStatusCodeFilter] = useState<string>("all"); // "all", "10", "20", etc.
  const [failedFilter, setFailedFilter] = useState<string>("all"); // "all", "true", "false"
  const [isPostedFilter, setIsPostedFilter] = useState<string>("all"); // "all", "true", "false"
  const [isFinishedFilter, setIsFinishedFilter] = useState<string>("all"); // "all", "true", "false"
  const [isApprovedFilter, setIsApprovedFilter] = useState<string>("all"); // "all", "true", "false"
  const [sortColumn, setSortColumn] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const navigate = useNavigate();

  const startDateInputRef = useRef<HTMLInputElement | null>(null);
  const endDateInputRef = useRef<HTMLInputElement | null>(null);

  // Load jsPDF and jspdf-autotable from CDN
  useEffect(() => {
    const loadScript = (src: string, id: string) => {
      if (!document.getElementById(id)) {
        const script = document.createElement('script');
        script.src = src;
        script.id = id;
        script.async = true;
        document.body.appendChild(script);
      }
    };

    loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "jspdf-script");
    loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.23/jspdf.plugin.autotable.min.js", "jspdf-autotable-script");

    // Clean up scripts on unmount if necessary, though for global libs often not critical
    return () => {
      // const jspdfScript = document.getElementById("jspdf-script");
      // const autotableScript = document.getElementById("jspdf-autotable-script");
      // if (jspdfScript) document.body.removeChild(jspdfScript);
      // if (autotableScript) document.body.removeChild(autotableScript);
    };
  }, []);

  // Debounce effect for search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms debounce time

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);


  // useCallback to memoize the fetch function
  const fetchProductionOrders = useCallback(
    async (
      page: number,
      size: number,
      from: string,
      to: string,
      term: string, // This is now the debounced term
      statusCode: string,
      failed: string,
      isPosted: string,
      isFinished: string,
      isApproved: string,
      column: string,
      direction: "asc" | "desc"
    ) => {
      setLoading(true);
      setError(null);
      try {
        // Construct the API URL with all query parameters
        const url = `/api/v1/production/get-all-productions-by-date?startDate=${from}&endDate=${to}&pageNumber=${page}&pageSize=${size}&searchTerm=${term}&statusCodeFilter=${statusCode}&failedFilter=${failed}&isPostedFilter=${isPosted}&isFinishedFilter=${isFinished}&isApprovedFilter=${isApproved}&sortColumn=${column}&sortDirection=${direction}`;
        const response = await axiosInstance.get<ApiResponse>(url);

        if (response.data.status) {
          setProductionOrders(response.data.data.Data);
          setTotalRecords(response.data.data.TotalRecords);
          setTotalPages(Math.ceil(response.data.data.TotalRecords / size));
          setCurrentPage(response.data.data.PageNumber);
          toast.success(
            response.data.message || "Production orders loaded successfully!"
          );
        } else {
          const errorMessage =
            response.data.message || "Failed to load production orders.";
          setError(errorMessage);
          setProductionOrders([]);
          setTotalPages(1);
          setTotalRecords(0);
          toast.error(errorMessage);
        }
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          "An unexpected error occurred while fetching production orders.";
        setError(errorMessage);
        setProductionOrders([]);
        setTotalPages(1);
        setTotalRecords(0);
        toast.error(errorMessage);
        console.error("Fetch Production Orders Error:", err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial fetch and when dependencies change
  useEffect(() => {
    fetchProductionOrders(
      currentPage,
      pageSize,
      startDate,
      endDate,
      debouncedSearchTerm, // Use debouncedSearchTerm here
      statusCodeFilter,
      failedFilter,
      isPostedFilter,
      isFinishedFilter,
      isApprovedFilter,
      sortColumn,
      sortDirection
    );
  }, [
    currentPage,
    pageSize,
    startDate,
    endDate,
    debouncedSearchTerm, // Now dependent on debounced term
    statusCodeFilter,
    failedFilter,
    isPostedFilter,
    isFinishedFilter,
    isApprovedFilter,
    sortColumn,
    sortDirection,
    fetchProductionOrders,
  ]);

  const handleLoadData = () => {
    setCurrentPage(1); // Reset to first page when new date range or filters are applied
    // useEffect will trigger fetchProductionOrders
  };

  const handleReset = () => {
    const today = dayjs().format("YYYY-MM-DD");
    setStartDate(dayjs().subtract(7, 'day').format("YYYY-MM-DD"));
    setEndDate(today);
    setCurrentPage(1);
    setPageSize(10);
    setSearchTerm(""); // Reset the immediate search term
    setStatusCodeFilter("all");
    setFailedFilter("all");
    setIsPostedFilter("all");
    setIsFinishedFilter("all");
    setIsApprovedFilter("all");
    setSortColumn("");
    setSortDirection("asc");
    // useEffect will trigger fetchProductionOrders
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newSize = Number(event.target.value);
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const handleRowClick = (order: ProductionOrder) => {
    navigate(`/production-orders/${order.ProductionHeaderID}/details`, {
      state: {
        productionHeaderID: order.ProductionHeaderID,
        sapProductionOrderID: order.SAPProductionOrderID,
      },
    });
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc"); // Default to ascending when changing column
    }
    setCurrentPage(1); // Reset to first page on sort change
  };

  const getSortIcon = (column: string) => {
    if (sortColumn === column) {
      return sortDirection === "asc" ? (
        <ArrowUpIcon className="inline ml-1 h-4 w-4" />
      ) : (
        <ArrowDownIcon className="inline ml-1 h-4 w-4" />
      );
    }
    return null;
  };

  // Export to CSV
  const exportToCSV = () => {
    if (productionOrders.length === 0) {
      toast.info("No data to export.");
      return;
    }

    const headers = [
      "Production Order ID",
      "Product ID",
      "Product Description",
      "Planned Quantity",
      "Completed Quantity",
      "Status Code",
      "Failed",
      "Is Posted",
      "Is Finished",
      "Is Approved",
      "Machine",
      "Production Date",
    ];

    const rows = productionOrders.map((order) => [
      order.SAPProductionOrderID,
      order.SAPProductID,
      order.SAPProductDescription,
      order.SAPPlannedQuantity,
      order.CompletedQuantity,
      order.StatusCode,
      order.Failed ? "Yes" : "No",
      order.IsPosted ? "Yes" : "No",
      order.isFinished ? "Yes" : "No",
      order.isApproved ? "Yes" : "No",
      order.Machine || "N/A",
      order.ProductionDate || "N/A",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `production_orders_${startDate}_to_${endDate}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Data exported to CSV!");
  };

  // Export to PDF
  const exportToPDF = () => {
    if (productionOrders.length === 0) {
      toast.info("No data to export to PDF.");
      return;
    }

    // Ensure jsPDF is loaded before trying to use it
    if (typeof (window as any).jspdf === 'undefined' || typeof (window as any).jspdf.AcroForm === 'undefined') {
      toast.error("PDF library not fully loaded. Please try again in a moment.");
      return;
    }

    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Production Order Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Date Range: ${startDate} to ${endDate}`, 14, 22);
    doc.text(`Total Records: ${totalRecords}`, 14, 29);

    const tableColumn = [
      "Prod. Order ID",
      "Product ID",
      "Description",
      "Planned Qty",
      "Completed Qty",
      "Status",
      "Failed",
      "Posted",
      "Finished",
      "Approved",
      "Machine",
      "Prod. Date",
    ];

    const tableRows = productionOrders.map((order) => [
      order.SAPProductionOrderID,
      order.SAPProductID,
      order.SAPProductDescription,
      order.SAPPlannedQuantity.toLocaleString(),
      order.CompletedQuantity.toLocaleString(),
      order.StatusCode,
      order.Failed ? "Yes" : "No",
      order.IsPosted ? "Yes" : "No",
      order.isFinished ? "Yes" : "No",
      order.isApproved ? "Yes" : "No",
      order.Machine || "N/A",
      order.ProductionDate || "N/A",
    ]);

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 20 }, // Prod Order ID
        1: { cellWidth: 15 }, // Product ID
        2: { cellWidth: 30 }, // Description
        3: { cellWidth: 15 }, // Planned Qty
        4: { cellWidth: 15 }, // Completed Qty
        5: { cellWidth: 10 }, // Status
        6: { cellWidth: 10 }, // Failed
        7: { cellWidth: 10 }, // Posted
        8: { cellWidth: 10 }, // Finished
        9: { cellWidth: 10 }, // Approved
        10: { cellWidth: 10 }, // Machine
        11: { cellWidth: 15 }, // Prod Date
      },
      margin: { top: 10, right: 10, bottom: 10, left: 10 },
    });

    doc.save(`production_orders_report_${startDate}_to_${endDate}.pdf`);
    toast.success("PDF report generated!");
  };

  // Print functionality
  const printTable = () => {
    const printContent = document.getElementById("production-orders-table");
    if (!printContent) {
      toast.error("Could not find table content to print.");
      return;
    }

    //const originalContents = document.body.innerHTML;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Could not open print window. Please allow pop-ups.");
      return;
    }

    printWindow.document.write("<html><head><title>Production Order Report</title>");
    // Include Tailwind CSS for print if needed, or simple print styles
    printWindow.document.write(`
      <style>
        body { font-family: sans-serif; margin: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .no-print { display: none; } /* Hide elements not meant for print */
      </style>
    `);
    printWindow.document.write("</head><body>");
    printWindow.document.write("<h1>Production Order Report</h1>");
    printWindow.document.write(`<p>Date Range: ${startDate} to ${endDate}</p>`);
    printWindow.document.write(`<p>Total Records: ${totalRecords}</p>`);
    printWindow.document.write(printContent.outerHTML);
    printWindow.document.write("</body></html>");
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
    toast.success("Print initiated!");
  };


  return (
    <>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900 font-inter">
        <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-xl p-6 dark:bg-gray-800 dark:text-gray-100">
          <h4 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100 border-b pb-4 border-gray-200 dark:border-gray-700">
            Production Order Reports
          </h4>

          {/* Filters and Actions Section */}
          <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-end">
            {/* Date Pickers */}
            <div className="flex flex-col">
              <label
                htmlFor="startDate"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                From Date:
              </label>
              <input
                ref={startDateInputRef}
                type="date"
                id="startDate"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="endDate"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                To Date:
              </label>
              <input
                ref={endDateInputRef}
                type="date"
                id="endDate"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            {/* Keyword Search */}
            <div className="flex flex-col">
              <label
                htmlFor="searchTerm"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Search:
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="searchTerm"
                  className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 pr-3 py-2 border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                  placeholder="ID, Product, Description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-col">
              <label
                htmlFor="statusCodeFilter"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Status Code:
              </label>
              <select
                id="statusCodeFilter"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={statusCodeFilter}
                onChange={(e) => setStatusCodeFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="10">10 (Planned)</option>
                <option value="20">20 (In Progress)</option>
                <option value="30">30 (Completed)</option>
                <option value="40">40 (On Hold)</option>
                <option value="50">50 (Cancelled)</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="failedFilter"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Failed:
              </label>
              <select
                id="failedFilter"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={failedFilter}
                onChange={(e) => setFailedFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="isPostedFilter"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Is Posted:
              </label>
              <select
                id="isPostedFilter"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={isPostedFilter}
                onChange={(e) => setIsPostedFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="isFinishedFilter"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Is Finished:
              </label>
              <select
                id="isFinishedFilter"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={isFinishedFilter}
                onChange={(e) => setIsFinishedFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="isApprovedFilter"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Is Approved:
              </label>
              <select
                id="isApprovedFilter"
                className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 p-2"
                value={isApprovedFilter}
                onChange={(e) => setIsApprovedFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 col-span-full md:col-span-2 lg:col-span-3 xl:col-span-4 justify-end mt-4">
              <Button
                onClick={handleLoadData}
                disabled={loading}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              >
                {loading ? (
                  <span className="animate-spin h-5 w-5 border-b-2 border-white rounded-full"></span>
                ) : (
                  <DownloadIcon className="h-5 w-5" />
                )}
                <span>Load Data</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={loading}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              >
                {loading ? (
                  <span className="animate-spin h-5 w-5 border-b-2 border-brand-500 rounded-full"></span>
                ) : (
                  <RefreshCcwIcon className="h-5 w-5" />
                )}
                <span>Reset Filters</span>
              </Button>
              <Button
                variant="outline"
                onClick={exportToCSV}
                disabled={loading || productionOrders.length === 0}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              >
                <DownloadIcon className="h-5 w-5" />
                <span>Export CSV</span>
              </Button>
              <Button
                variant="outline"
                onClick={exportToPDF}
                disabled={loading || productionOrders.length === 0}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              >
                <FileTextIcon className="h-5 w-5" />
                <span>Generate PDF</span>
              </Button>
              <Button
                variant="outline"
                onClick={printTable}
                disabled={loading || productionOrders.length === 0}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              >
                <PrinterIcon className="h-5 w-5" />
                <span>Print</span>
              </Button>
            </div>
          </div>

          {/* Data Table Section */}
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <table
              id="production-orders-table"
              className="min-w-full divide-y divide-gray-200 dark:divide-gray-700"
            >
              <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0 z-10">
                <tr>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 rounded-tl-lg"
                    onClick={() => handleSort("SAPProductionOrderID")}
                  >
                    Production Order ID {getSortIcon("SAPProductionOrderID")}
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    onClick={() => handleSort("SAPProductID")}
                  >
                    Product ID {getSortIcon("SAPProductID")}
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    onClick={() => handleSort("SAPProductDescription")}
                  >
                    Product Description {getSortIcon("SAPProductDescription")}
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    onClick={() => handleSort("SAPPlannedQuantity")}
                  >
                    Planned Quantity {getSortIcon("SAPPlannedQuantity")}
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    onClick={() => handleSort("CompletedQuantity")}
                  >
                    Completed Quantity {getSortIcon("CompletedQuantity")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400 rounded-tr-lg">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                {loading ? (
                  <TableSkeleton rows={pageSize} cols={6} />
                ) : productionOrders.length > 0 ? (
                  productionOrders.map((order) => (
                    <tr
                      key={order.ProductionHeaderID}
                      className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                        {order.SAPProductionOrderID}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                        {order.SAPProductID}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-800 dark:text-gray-200">
                        {order.SAPProductDescription}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                        {order.SAPPlannedQuantity.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                        {order.CompletedQuantity.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                        <Button
                          onClick={() => handleRowClick(order)}
                          variant="outline"
                          size="sm"
                          className="flex items-center justify-center p-2 rounded-full text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-gray-700"
                          title="View Details"
                        >
                          <ExternalLinkIcon className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-gray-500 dark:text-gray-400 text-lg"
                    >
                      {error ? (
                        <p className="text-red-500 dark:text-red-400 font-semibold mb-2">
                          Error: {error}
                        </p>
                      ) : (
                        <p className="mb-2">
                          No production orders found for the selected date range
                          and filters.
                        </p>
                      )}
                      <p className="text-sm">
                        Try adjusting your dates, search term, or filter
                        options, then click "Load Data".
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalRecords > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg shadow-inner">
              <div className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
                <span>Items per page:</span>
                <select
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  className="p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-700 dark:text-gray-300">
                <span>
                  Page {currentPage} of {totalPages} ({totalRecords}{" "}
                  records)
                </span>
                <Button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                  variant="outline"
                  size="sm"
                  className="flex items-center px-3 py-1.5"
                >
                  <ChevronLeftIcon className="mr-1 h-4 w-4" /> Previous
                </Button>
                <Button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages || loading}
                  variant="outline"
                  size="sm"
                  className="flex items-center px-3 py-1.5"
                >
                  Next <ChevronRightIcon className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Toaster richColors />
    </>
  );
}
