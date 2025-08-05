// import React, { useState, useMemo } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaPlus, FaSort, FaSortUp, FaSortDown, FaFilter, FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaFileInvoiceDollar, FaBoxes, FaFileContract, FaUser, FaTruck, FaEye } from 'react-icons/fa';
// import { SalesHeaderResponseCamelCase } from '../../../../../api/sales/salesService';
// import Loader from '../../../../ui/loader/NxtLoader';
// import Button from '../../../../ui/button/Button';
// import SubInput from '../../../../form/input/SubInput';


// // Helper for date formatting
// const formatDate = (dateString: string | null) => {
//   if (!dateString) return 'N/A';
//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return 'Invalid Date';
//     return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
//   } catch (e) {
//     return 'Invalid Date';
//   }
// };

// // Define sort configuration type
// type SalesSortKey = keyof SalesHeaderResponseCamelCase;
// type SortDirection = 'asc' | 'desc';

// interface AllSalesTableProps {
//   data: SalesHeaderResponseCamelCase[];
//   isLoading: boolean;
//   error: string | null;
//   onNewSalesClick: () => void; // Callback to start new sales flow
// }

// const AllSalesTable: React.FC<AllSalesTableProps> = ({ data, isLoading, error, onNewSalesClick }) => {
//   const navigate = useNavigate();

//   // --- State for Sorting ---
//   const [sortConfig, setSortConfig] = useState<{ key: SalesSortKey | null; direction: SortDirection }>({
//     key: 'deliveryNoteNumber', // Default sort by Delivery Note Number
//     direction: 'desc', // Most recent first
//   });

//   // --- State for Filtering ---
//   const [filters, setFilters] = useState({
//     deliveryNoteNumber: '',
//     sapSalesOrderID: '', // Replaced sapContractID with sapSalesOrderID
//     customerID: '',
//     carrier: '',
//     shipDateStart: '',
//     shipDateEnd: '',
//   });

//   // --- State for Pagination ---
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

//   const handleViewSalesDetails = (deliveryNoteNumber: number) => {
//     navigate(`/sales-info/${deliveryNoteNumber}`); // Navigate to the new sales details page
//   };

//   // --- Sorting Logic ---
//   const sortedData = useMemo(() => {
//     let sortableItems = [...data];
//     if (sortConfig.key) {
//       sortableItems.sort((a, b) => {
//         const aValue = a[sortConfig.key!];
//         const bValue = b[sortConfig.key!];

//         // Handle null/undefined values for sorting (nulls at the end)
//         if (aValue === null || aValue === undefined) return sortConfig.direction === 'asc' ? 1 : -1;
//         if (bValue === null || bValue === undefined) return sortConfig.direction === 'asc' ? -1 : 1;

//         // Custom sort for dates
//         if (sortConfig.key === 'shipdate') {
//           const aDate = new Date(aValue as string);
//           const bDate = new Date(bValue as string);
//           if (isNaN(aDate.getTime())) return sortConfig.direction === 'asc' ? 1 : -1;
//           if (isNaN(bDate.getTime())) return sortConfig.direction === 'asc' ? -1 : 1;
//           return sortConfig.direction === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
//         }

//         if (typeof aValue === 'number' && typeof bValue === 'number') {
//           return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
//         }
//         if (typeof aValue === 'string' && typeof bValue === 'string') {
//           return sortConfig.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
//         }
//         // Fallback for other types or mixed types
//         return 0;
//       });
//     }
//     return sortableItems;
//   }, [data, sortConfig]);

//   const requestSort = (key: SalesSortKey) => {
//     let direction: SortDirection = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//       direction = 'desc';
//     }
//     setSortConfig({ key, direction });
//   };

//   const getSortIcon = (key: SalesSortKey) => {
//     if (sortConfig.key !== key) {
//       return <FaSort className="ml-1 text-gray-400" />;
//     }
//     return sortConfig.direction === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />;
//   };

//   // --- Filtering Logic ---
//   const filteredData = useMemo(() => {
//     return sortedData.filter(sales => {
//       const matchesDeliveryNoteNumber = filters.deliveryNoteNumber
//         ? sales.deliveryNoteNumber.toString().includes(filters.deliveryNoteNumber)
//         : true;
      
//       // Updated filtering logic to use sapSalesOrderID
//       const matchesSapSalesOrderID = filters.sapSalesOrderID
//         ? (sales.sapSalesOrderID?.toString() || '').includes(filters.sapSalesOrderID)
//         : true;

//       const matchesCustomerID = filters.customerID
//         ? (sales.customerID?.toLowerCase() || '').includes(filters.customerID.toLowerCase())
//         : true;

//       const matchesCarrier = filters.carrier
//         ? (sales.carrier?.toLowerCase() || '').includes(filters.carrier.toLowerCase())
//         : true;

//       const shipDate = sales.shipdate ? new Date(sales.shipdate.split('T')[0]) : null;
//       const filterStartDate = filters.shipDateStart ? new Date(filters.shipDateStart) : null;
//       const filterEndDate = filters.shipDateEnd ? new Date(filters.shipDateEnd) : null;

//       const matchesShipDateRange = shipDate
//         ? (!filterStartDate || shipDate >= filterStartDate) && (!filterEndDate || shipDate <= filterEndDate)
//         : true;

//       // Combine all filter conditions, using the new SAP Sales Order ID filter
//       return matchesDeliveryNoteNumber && matchesSapSalesOrderID && matchesCustomerID && matchesCarrier && matchesShipDateRange;
//     });
//   }, [sortedData, filters]);

//   // Reset page to 1 when filters change
//   React.useEffect(() => {
//     setCurrentPage(1);
//   }, [filters]);

//   const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFilters(prevFilters => ({
//       ...prevFilters,
//       [name]: value,
//     }));
//   };

//   const handleClearFilters = () => {
//     setFilters({
//       deliveryNoteNumber: '',
//       sapSalesOrderID: '', // Reset the new filter
//       customerID: '',
//       carrier: '',
//       shipDateStart: '',
//       shipDateEnd: '',
//     });
//   };

//   const hasActiveFilters = Object.values(filters).some(value => value !== '');

//   // --- Pagination Logic ---
//   const totalPages = Math.ceil(filteredData.length / itemsPerPage);
//   const currentItems = useMemo(() => {
//     const indexOfLastItem = currentPage * itemsPerPage;
//     const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//     return filteredData.slice(indexOfFirstItem, indexOfLastItem);
//   }, [filteredData, currentPage, itemsPerPage]);

//   const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

//   const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     setItemsPerPage(parseInt(e.target.value));
//     setCurrentPage(1); // Reset to first page when page size changes
//   };

//   if (isLoading) {
//     return <Loader message="Loading all delivery records..." />;
//   }

//   if (error) {
//     return (
//       <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//         <h2 className="text-2xl font-bold mb-4">Error Loading Delivery Records</h2>
//         <p className="mb-4">{error}</p>
//         <p>Please try again later.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//       <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
//         <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">All Delivery Records</h2>
//         <Button onClick={onNewSalesClick} variant="primary" icon={<FaPlus />}>
//           Create New Delivery
//         </Button>
//       </div>

//       {/* Filtering Controls */}
//       <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6 border border-gray-200 dark:border-gray-700">
//         <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
//           <FaFilter className="mr-2 text-blue-600 dark:text-blue-400" /> Filter Delivery 
//         </h3>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           <SubInput
//             label="Delivery Note No."
//             type="text"
//             name="deliveryNoteNumber"
//             value={filters.deliveryNoteNumber}
//             onChange={handleFilterChange}
//             placeholder="Filter by Delivery Note No."
//             icon={<FaFileInvoiceDollar />}
//           />
//           <SubInput
//             label="SAP Sales Order" // Replaced label from "Contract ID"
//             type="text"
//             name="sapSalesOrderID" // Replaced name from "sapContractID"
//             value={filters.sapSalesOrderID} // Replaced value from "filters.sapContractID"
//             onChange={handleFilterChange}
//             placeholder="Filter by SAP Sales Order ID" // Updated placeholder
//             icon={<FaFileContract />}
//           />
//           <SubInput
//             label="Customer ID"
//             type="text"
//             name="customerID"
//             value={filters.customerID}
//             onChange={handleFilterChange}
//             placeholder="Filter by Customer ID"
//             icon={<FaUser />}
//           />
//           <SubInput
//             label="Carrier"
//             type="text"
//             name="carrier"
//             value={filters.carrier}
//             onChange={handleFilterChange}
//             placeholder="Filter by Carrier"
//             icon={<FaTruck />}
//           />
//           <SubInput
//             label="Ship Date (Start)"
//             type="date"
//             name="shipDateStart"
//             value={filters.shipDateStart}
//             onChange={handleFilterChange}
//             icon={<span>📅</span>}
//           />
//           <SubInput
//             label="Ship Date (End)"
//             type="date"
//             name="shipDateEnd"
//             value={filters.shipDateEnd}
//             onChange={handleFilterChange}
//             icon={<span>📅</span>}
//           />
//         </div>
//         <div className="mt-6 flex justify-end">
//           <Button onClick={handleClearFilters} variant="outline" className="mr-2">
//             Clear Filters
//           </Button>
//         </div>
//       </div>

//       <div className="overflow-x-auto shadow-md sm:rounded-lg">
//         <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
//           <thead className="bg-gray-50 dark:bg-gray-700">
//             <tr>
//               {/* Checkbox column (optional for sales, based on your example) */}
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                 {/* Checkbox for selection, if needed */}
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('deliveryNoteNumber')}>
//                 <div className="flex items-center">
//                   Delivery Number {getSortIcon('deliveryNoteNumber')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('shipdate')}>
//                 <div className="flex items-center">
//                   Delivery Date {getSortIcon('shipdate')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('customerID')}>
//                 <div className="flex items-center">
//                   Customer ID {getSortIcon('customerID')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('customerName')}>
//                 <div className="flex items-center">
//                   Customer Name {getSortIcon('customerName')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('sapSalesOrderID')}>
//                 <div className="flex items-center">
//                   SAP Sales Order {getSortIcon('sapSalesOrderID')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('sapInvoiceID')}>
//                 <div className="flex items-center">
//                   SAP Invoice Number {getSortIcon('sapInvoiceID')}
//                 </div>
//               </th>
//               <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
//             {currentItems.length > 0 ? (
//               currentItems.map((sales) => (
//                 <tr key={sales.salesHeaderID} className="hover:bg-gray-50 transition-colors duration-150 dark:hover:bg-gray-700"> 
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     {/* Checkbox for individual selection, if needed */}
//                   </td>
//                   <td 
//                     className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
//                     onClick={() => handleViewSalesDetails(sales.deliveryNoteNumber)} 
//                   >
//                     {sales.deliveryNoteNumber} 
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
//                     {formatDate(sales.shipdate)}  
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
//                     {sales.customerID ?? 'N/A'} 
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                     {sales.customerName ?? 'N/A'} 
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                     {sales.sapSalesOrderID ?? 'N/A'} 
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                     {sales.sapInvoiceID ?? 'N/A'} 
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                     <Button
//                       onClick={() => handleViewSalesDetails(sales.deliveryNoteNumber)} 
//                       variant="ghost"
//                       className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
//                       title="View Details"
//                       icon={<FaEye className="h-5 w-5" />}
//                     />
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={9} className="text-center py-10 text-gray-500 dark:text-gray-400">
//                   <FaBoxes size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-600" />
//                   <p>No sales records found matching your criteria.</p>
//                   {hasActiveFilters && (
//                     <Button 
//                       onClick={handleClearFilters} 
//                       variant="ghost" 
//                       size="sm" 
//                       className="mt-2 text-blue-600 hover:underline dark:text-blue-400"
//                     >
//                       Clear all filters to see more results
//                     </Button>
//                   )}
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination Controls */}
//       {filteredData.length > 0 && (
//         <div className="flex flex-col sm:flex-row justify-between items-center mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
//           <div className="flex items-center space-x-2 mb-4 sm:mb-0">
//             <label htmlFor="itemsPerPage" className="text-gray-700 dark:text-gray-300 text-sm">Items per page:</label>
//             <select
//               id="itemsPerPage"
//               value={itemsPerPage}
//               onChange={handlePageSizeChange}
//               className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:bg-gray-700 dark:text-gray-200"
//             >
//               <option value={5}>5</option>
//               <option value={10}>10</option>
//               <option value={20}>20</option>
//               <option value={50}>50</option>
//             </select>
//           </div>
//           <div className="flex items-center space-x-2">
//             <span className="text-gray-700 dark:text-gray-300 text-sm">
//               Page {currentPage} of {totalPages}
//             </span>
//             <Button
//               onClick={() => paginate(1)}
//               disabled={currentPage === 1}
//               variant="outline"
//               size="sm"
//               icon={<FaAngleDoubleLeft />}
//               title="First Page"
//             />
//             <Button
//               onClick={() => paginate(currentPage - 1)}
//               disabled={currentPage === 1}
//               variant="outline"
//               size="sm"
//               icon={<FaChevronLeft />}
//               title="Previous Page"
//             />
//             {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
//               <Button
//                 key={page}
//                 onClick={() => paginate(page)}
//                 variant={currentPage === page ? 'primary' : 'outline'}
//                 size="sm"
//                 className={currentPage === page ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300'}
//               >
//                 {page}
//               </Button>
//             ))}
//             <Button
//               onClick={() => paginate(currentPage + 1)}
//               disabled={currentPage === totalPages}
//               variant="outline"
//               size="sm"
//               icon={<FaChevronRight />}
//               title="Next Page"
//             />
//             <Button
//               onClick={() => paginate(totalPages)}
//               disabled={currentPage === totalPages}
//               variant="outline"
//               size="sm"
//               icon={<FaAngleDoubleRight />}
//               title="Last Page"
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AllSalesTable;


import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaSort, FaSortUp, FaSortDown, FaFilter, FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaFileInvoiceDollar, FaBoxes, FaFileContract, FaUser, FaTruck, FaEye } from 'react-icons/fa';
import { SalesHeaderResponseCamelCase } from '../../../../../api/sales/salesService';
import Loader from '../../../../ui/loader/NxtLoader';
import Button from '../../../../ui/button/Button';
import SubInput from '../../../../form/input/SubInput';


// Helper for date formatting
const formatDate = (dateString: string | null) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (e) {
    return 'Invalid Date';
  }
};

// Define sort configuration type
type SalesSortKey = keyof SalesHeaderResponseCamelCase;
type SortDirection = 'asc' | 'desc';

interface AllSalesTableProps {
  data: SalesHeaderResponseCamelCase[];
  isLoading: boolean;
  error: string | null;
  onNewSalesClick: () => void; // Callback to start new sales flow
}

const AllSalesTable: React.FC<AllSalesTableProps> = ({ data, isLoading, error, onNewSalesClick }) => {
  const navigate = useNavigate();

  // --- State for Sorting ---
  const [sortConfig, setSortConfig] = useState<{ key: SalesSortKey | null; direction: SortDirection }>({
    key: 'deliveryNoteNumber', // Default sort by Delivery Note Number
    direction: 'desc', // Most recent first (LIFO)
  });

  // --- State for Filtering ---
  const [filters, setFilters] = useState({
    deliveryNoteNumber: '',
    sapSalesOrderID: '', // Replaced sapContractID with sapSalesOrderID
    customerID: '',
    carrier: '',
    shipDateStart: '',
    shipDateEnd: '',
  });

  // --- State for Pagination ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

  const handleViewSalesDetails = (deliveryNoteNumber: number) => {
    navigate(`/sales-info/${deliveryNoteNumber}`); // Navigate to the new sales details page
  };

  // --- Sorting Logic ---
  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        // Handle null/undefined values for sorting (nulls at the end)
        if (aValue === null || aValue === undefined) return sortConfig.direction === 'asc' ? 1 : -1;
        if (bValue === null || bValue === undefined) return sortConfig.direction === 'asc' ? -1 : 1;

        // Custom sort for dates
        if (sortConfig.key === 'shipdate') {
          const aDate = new Date(aValue as string);
          const bDate = new Date(bValue as string);
          if (isNaN(aDate.getTime())) return sortConfig.direction === 'asc' ? 1 : -1;
          if (isNaN(bDate.getTime())) return sortConfig.direction === 'asc' ? -1 : 1;
          return sortConfig.direction === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
        }

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortConfig.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        // Fallback for other types or mixed types
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const requestSort = (key: SalesSortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SalesSortKey) => {
    if (sortConfig.key !== key) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />;
  };

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    return sortedData.filter(sales => {
      const matchesDeliveryNoteNumber = filters.deliveryNoteNumber
        ? sales.deliveryNoteNumber.toString().includes(filters.deliveryNoteNumber)
        : true;
      
      // Updated filtering logic to use sapSalesOrderID
      const matchesSapSalesOrderID = filters.sapSalesOrderID
        ? (sales.sapSalesOrderID?.toString() || '').includes(filters.sapSalesOrderID)
        : true;

      const matchesCustomerID = filters.customerID
        ? (sales.customerID?.toLowerCase() || '').includes(filters.customerID.toLowerCase())
        : true;

      const matchesCarrier = filters.carrier
        ? (sales.carrier?.toLowerCase() || '').includes(filters.carrier.toLowerCase())
        : true;

      const shipDate = sales.shipdate ? new Date(sales.shipdate.split('T')[0]) : null;
      const filterStartDate = filters.shipDateStart ? new Date(filters.shipDateStart) : null;
      const filterEndDate = filters.shipDateEnd ? new Date(filters.shipDateEnd) : null;

      const matchesShipDateRange = shipDate
        ? (!filterStartDate || shipDate >= filterStartDate) && (!filterEndDate || shipDate <= filterEndDate)
        : true;

      // Combine all filter conditions, using the new SAP Sales Order ID filter
      return matchesDeliveryNoteNumber && matchesSapSalesOrderID && matchesCustomerID && matchesCarrier && matchesShipDateRange;
    });
  }, [sortedData, filters]);

  // Reset page to 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prevFilters => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      deliveryNoteNumber: '',
      sapSalesOrderID: '', // Reset the new filter
      customerID: '',
      carrier: '',
      shipDateStart: '',
      shipDateEnd: '',
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  // --- Pagination Logic ---
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredData.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredData, currentPage, itemsPerPage]);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1); // Reset to first page when page size changes
  };

  if (isLoading) {
    return <Loader message="Loading all delivery records..." />;
  }

  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
        <h2 className="text-2xl font-bold mb-4">Error Loading Delivery Records</h2>
        <p className="mb-4">{error}</p>
        <p>Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">All Delivery Records</h2>
        <Button onClick={onNewSalesClick} variant="primary" icon={<FaPlus />}>
          Create New Delivery
        </Button>
      </div>

      {/* Filtering Controls */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <FaFilter className="mr-2 text-blue-600 dark:text-blue-400" /> Filter Delivery 
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SubInput
            label="Delivery Note No."
            type="text"
            name="deliveryNoteNumber"
            value={filters.deliveryNoteNumber}
            onChange={handleFilterChange}
            placeholder="Filter by Delivery Note No."
            icon={<FaFileInvoiceDollar />}
          />
          <SubInput
            label="SAP Sales Order" // Replaced label from "Contract ID"
            type="text"
            name="sapSalesOrderID" // Replaced name from "sapContractID"
            value={filters.sapSalesOrderID} // Replaced value from "filters.sapContractID"
            onChange={handleFilterChange}
            placeholder="Filter by SAP Sales Order ID" // Updated placeholder
            icon={<FaFileContract />}
          />
          <SubInput
            label="Customer ID"
            type="text"
            name="customerID"
            value={filters.customerID}
            onChange={handleFilterChange}
            placeholder="Filter by Customer ID"
            icon={<FaUser />}
          />
          <SubInput
            label="Carrier"
            type="text"
            name="carrier"
            value={filters.carrier}
            onChange={handleFilterChange}
            placeholder="Filter by Carrier"
            icon={<FaTruck />}
          />
          <SubInput
            label="Ship Date (Start)"
            type="date"
            name="shipDateStart"
            value={filters.shipDateStart}
            onChange={handleFilterChange}
            icon={<span>📅</span>}
          />
          <SubInput
            label="Ship Date (End)"
            type="date"
            name="shipDateEnd"
            value={filters.shipDateEnd}
            onChange={handleFilterChange}
            icon={<span>📅</span>}
          />
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleClearFilters} variant="outline" className="mr-2">
            Clear Filters
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto shadow-md sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              {/* Checkbox column (optional for sales, based on your example) */}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                {/* Checkbox for selection, if needed */}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('deliveryNoteNumber')}>
                <div className="flex items-center">
                  Delivery Number {getSortIcon('deliveryNoteNumber')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('shipdate')}>
                <div className="flex items-center">
                  Delivery Date {getSortIcon('shipdate')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('customerID')}>
                <div className="flex items-center">
                  Customer ID {getSortIcon('customerID')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('customerName')}>
                <div className="flex items-center">
                  Customer Name {getSortIcon('customerName')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('sapSalesOrderID')}>
                <div className="flex items-center">
                  SAP Sales Order {getSortIcon('sapSalesOrderID')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer select-none" onClick={() => requestSort('sapInvoiceID')}>
                <div className="flex items-center">
                  SAP Invoice Number {getSortIcon('sapInvoiceID')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
            {currentItems.length > 0 ? (
              currentItems.map((sales) => (
                <tr key={sales.salesHeaderID} className="hover:bg-gray-50 transition-colors duration-150 dark:hover:bg-gray-700"> 
                  <td className="px-6 py-4 whitespace-nowrap">
                    {/* Checkbox for individual selection, if needed */}
                  </td>
                  <td 
                    className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
                    onClick={() => handleViewSalesDetails(sales.deliveryNoteNumber)} 
                  >
                    {sales.deliveryNoteNumber} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {formatDate(sales.shipdate)}  
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {sales.customerID ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {sales.customerName ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {sales.sapSalesOrderID ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {sales.sapInvoiceID ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Button
                      onClick={() => handleViewSalesDetails(sales.deliveryNoteNumber)} 
                      variant="ghost"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                      title="View Details"
                      icon={<FaEye className="h-5 w-5" />}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-500 dark:text-gray-400">
                  <FaBoxes size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-600" />
                  <p>No sales records found matching your criteria.</p>
                  {hasActiveFilters && (
                    <Button 
                      onClick={handleClearFilters} 
                      variant="ghost" 
                      size="sm" 
                      className="mt-2 text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Clear all filters to see more results
                    </Button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {filteredData.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2 mb-4 sm:mb-0">
            <label htmlFor="itemsPerPage" className="text-gray-700 dark:text-gray-300 text-sm">Items per page:</label>
            <select
              id="itemsPerPage"
              value={itemsPerPage}
              onChange={handlePageSizeChange}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:bg-gray-700 dark:text-gray-200"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-gray-700 dark:text-gray-300 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              onClick={() => paginate(1)}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              icon={<FaAngleDoubleLeft />}
              title="First Page"
            />
            <Button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              icon={<FaChevronLeft />}
              title="Previous Page"
            />
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                onClick={() => paginate(page)}
                variant={currentPage === page ? 'primary' : 'outline'}
                size="sm"
                className={currentPage === page ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300'}
              >
                {page}
              </Button>
            ))}
            <Button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
              icon={<FaChevronRight />}
              title="Next Page"
            />
            <Button
              onClick={() => paginate(totalPages)}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
              icon={<FaAngleDoubleRight />}
              title="Last Page"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AllSalesTable;


