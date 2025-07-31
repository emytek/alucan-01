import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBoxes, FaEye, FaPlus, FaSort, FaSortUp, FaSortDown, FaFilter, FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaTruckLoading } from 'react-icons/fa';
import { PickslipHeaderPascalCase } from '../../../../../api/sales/salesService';
import Loader from '../../../../ui/loader/NxtLoader';
import Button from '../../../../ui/button/Button';
import SubInput from '../../../../form/input/SubInput';

// interface AllPickslipsTableProps {
//     data: PickslipHeaderPascalCase[]; // Data prop now expects PascalCase
//     isLoading: boolean;
//     error: string | null;
//     onNewPickslipClick: () => void;
//   }
  
//   const AllPickslipsTable: React.FC<AllPickslipsTableProps> = ({ data, isLoading, error, onNewPickslipClick }) => {
//     const navigate = useNavigate();
  
//     const handleViewPickslipDetails = (pickslipNumber: number) => {
//       navigate(`/pickslip-details/${pickslipNumber}`);
//     };
  
//     if (isLoading) {
//       return <Loader message="Loading all pickslips..." />;
//     }
  
//     if (error) {
//       return (
//         <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//           <h2 className="text-2xl font-bold mb-4">Error Loading Pickslips</h2>
//           <p className="mb-4">{error}</p>
//           <p>Please try again later.</p>
//         </div>
//       );
//     }
  
//     return (
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="flex justify-between items-center mb-6">
//           <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">All Pickslips</h2>
//           <Button onClick={onNewPickslipClick} variant="primary" icon={<FaPlus />}>
//             Create New Pickslip
//           </Button>
//         </div>
  
//         <div className="overflow-x-auto shadow-md sm:rounded-lg">
//           <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
//             <thead className="bg-gray-50 dark:bg-gray-700">
//               <tr>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Pickslip Number
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Product ID
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Product Description
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Quantity
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   UOM
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Quantity Per Pallet
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Number Of Packs
//                 </th>
//                 <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
//               {data.length > 0 ? (
//                 data.map((pickslip) => (
//                   <tr key={pickslip.PickslipHeaderID} className="hover:bg-gray-50 transition-colors duration-150 dark:hover:bg-gray-700"> 
//                     <td 
//                       className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
//                       onClick={() => handleViewPickslipDetails(pickslip.PickslipNumber)} 
//                     >
//                       {pickslip.PickslipNumber} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
//                       {pickslip.ProductID ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
//                       {pickslip.ProductDescription ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                       {pickslip.Quantity?.toFixed(3) ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                       {pickslip.UOM ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                       {pickslip.QuantityPerPallet?.toFixed(3) ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
//                       {pickslip.NumberOfPacks ?? 'N/A'} 
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                       <Button
//                         onClick={() => handleViewPickslipDetails(pickslip.PickslipNumber)} 
//                         variant="ghost"
//                         className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
//                         title="View Details"
//                         icon={<FaEye className="h-5 w-5" />}
//                       />
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={8} className="text-center py-10 text-gray-500 dark:text-gray-400">
//                     <FaBoxes size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-600" />
//                     <p>No pickslips found.</p>
//                     <p className="text-sm mt-2">Click "Create New Pickslip" to get started.</p>
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     );
//   };
  
//   export default AllPickslipsTable;


// Define sort configuration type
type SortKey = keyof PickslipHeaderPascalCase;
type SortDirection = 'asc' | 'desc';

interface AllPickslipsTableProps {
  data: PickslipHeaderPascalCase[];
  isLoading: boolean;
  error: string | null;
  onNewPickslipClick: () => void;
}

const AllPickslipsTable: React.FC<AllPickslipsTableProps> = ({ data, isLoading, error, onNewPickslipClick }) => {
  const navigate = useNavigate();

  // --- State for Sorting ---
  const [sortConfig, setSortConfig] = useState<{ key: SortKey | null; direction: SortDirection }>({
    key: 'PickslipNumber', // Default sort by Pickslip Number
    direction: 'asc',
  });

  // --- State for Filtering ---
  const [filters, setFilters] = useState({
    productID: '',
    minQuantity: '',
    maxQuantity: '',
    location: '',
    pickslipDateStart: '',
    pickslipDateEnd: '',
  });

  // --- State for Pagination ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

  const handleViewPickslipDetails = (pickslipNumber: number) => {
    navigate(`/pickslip-details/${pickslipNumber}`);
  };

  // --- Sorting Logic ---
  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key!];
        const bValue = b[sortConfig.key!];

        // Handle null/undefined values for sorting
        if (aValue === null || aValue === undefined) return sortConfig.direction === 'asc' ? 1 : -1;
        if (bValue === null || bValue === undefined) return sortConfig.direction === 'asc' ? -1 : 1;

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

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortKey) => {
    if (sortConfig.key !== key) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />;
  };

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    return sortedData.filter(pickslip => {
      const matchesProductID = filters.productID
        ? (pickslip.ProductID?.toLowerCase() || '').includes(filters.productID.toLowerCase())
        : true;

      const matchesLocation = filters.location
        ? (pickslip.Location?.toLowerCase() || '').includes(filters.location.toLowerCase())
        : true;

      const pickslipDate = pickslip.PickslipDate ? new Date(pickslip.PickslipDate.split('T')[0]) : null;
      const filterStartDate = filters.pickslipDateStart ? new Date(filters.pickslipDateStart) : null;
      const filterEndDate = filters.pickslipDateEnd ? new Date(filters.pickslipDateEnd) : null;

      const matchesDateRange = pickslipDate
        ? (!filterStartDate || pickslipDate >= filterStartDate) && (!filterEndDate || pickslipDate <= filterEndDate)
        : true;

      const matchesQuantity = (pickslip.Quantity !== null && pickslip.Quantity !== undefined)
        ? (filters.minQuantity === '' || pickslip.Quantity >= parseFloat(filters.minQuantity)) &&
          (filters.maxQuantity === '' || pickslip.Quantity <= parseFloat(filters.maxQuantity))
        : true; // If quantity is null, it matches if no quantity filter is applied

      return matchesProductID && matchesQuantity && matchesLocation && matchesDateRange;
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
      productID: '',
      minQuantity: '',
      maxQuantity: '',
      location: '',
      pickslipDateStart: '',
      pickslipDateEnd: '',
    });
  };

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
    return <Loader message="Loading all pickslips..." />;
  }

  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
        <h2 className="text-2xl font-bold mb-4">Error Loading Pickslips</h2>
        <p className="mb-4">{error}</p>
        <p>Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">All Pickslips</h2>
        <Button onClick={onNewPickslipClick} variant="primary" icon={<FaPlus />}>
          Create New Pickslip
        </Button>
      </div>

      {/* Filtering Controls */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <FaFilter className="mr-2 text-blue-600 dark:text-blue-400" /> Filter Pickslips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SubInput
            label="Product ID"
            type="text"
            name="productID"
            value={filters.productID}
            onChange={handleFilterChange}
            placeholder="Filter by Product ID"
            icon={<FaBoxes />}
          />
          <SubInput
            label="Min Quantity"
            type="number"
            name="minQuantity"
            value={filters.minQuantity}
            onChange={handleFilterChange}
            placeholder="Min Quantity"
            icon={<span>Qty</span>}
            min="0"
            step="0.01"
          />
          <SubInput
            label="Max Quantity"
            type="number"
            name="maxQuantity"
            value={filters.maxQuantity}
            onChange={handleFilterChange}
            placeholder="Max Quantity"
            icon={<span>Qty</span>}
            min="0"
            step="0.01"
          />
          <SubInput
            label="Location"
            type="text"
            name="location"
            value={filters.location}
            onChange={handleFilterChange}
            placeholder="Filter by Location"
            icon={<FaTruckLoading />}
          />
          <SubInput
            label="Pickslip Date (Start)"
            type="date"
            name="pickslipDateStart"
            value={filters.pickslipDateStart}
            onChange={handleFilterChange}
            icon={<span>📅</span>}
          />
          <SubInput
            label="Pickslip Date (End)"
            type="date"
            name="pickslipDateEnd"
            value={filters.pickslipDateEnd}
            onChange={handleFilterChange}
            icon={<span>📅</span>}
          />
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleClearFilters} variant="outline" className="mr-2">
            Clear Filters
          </Button>
          {/* No explicit "Apply Filters" button needed as filtering applies on change */}
        </div>
      </div>

      <div className="overflow-x-auto shadow-md sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('PickslipNumber')}>
                <div className="flex items-center">
                  Pickslip Number {getSortIcon('PickslipNumber')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('ProductID')}>
                <div className="flex items-center">
                  Product ID {getSortIcon('ProductID')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('ProductDescription')}>
                <div className="flex items-center">
                  Product Description {getSortIcon('ProductDescription')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('Quantity')}>
                <div className="flex items-center">
                  Quantity {getSortIcon('Quantity')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('UOM')}>
                <div className="flex items-center">
                  UOM {getSortIcon('UOM')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('QuantityPerPallet')}>
                <div className="flex items-center">
                  Quantity Per Pallet {getSortIcon('QuantityPerPallet')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 cursor-pointer" onClick={() => requestSort('NumberOfPacks')}>
                <div className="flex items-center">
                  Number Of Packs {getSortIcon('NumberOfPacks')}
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
            {currentItems.length > 0 ? (
              currentItems.map((pickslip) => (
                <tr key={pickslip.PickslipHeaderID} className="hover:bg-gray-50 transition-colors duration-150 dark:hover:bg-gray-700"> 
                  <td 
                    className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline cursor-pointer dark:text-blue-400"
                    onClick={() => handleViewPickslipDetails(pickslip.PickslipNumber)} 
                  >
                    {pickslip.PickslipNumber} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {pickslip.ProductID ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {pickslip.ProductDescription ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {pickslip.Quantity?.toFixed(3) ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {pickslip.UOM ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {pickslip.QuantityPerPallet?.toFixed(3) ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {pickslip.NumberOfPacks ?? 'N/A'} 
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Button
                      onClick={() => handleViewPickslipDetails(pickslip.PickslipNumber)} 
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
                <td colSpan={8} className="text-center py-10 text-gray-500 dark:text-gray-400">
                  <FaBoxes size={48} className="mx-auto mb-3 text-gray-400 dark:text-gray-600" />
                  <p>No pickslips found matching your criteria.</p>
                  <p className="text-sm mt-2">Try adjusting your filters or creating a new pickslip.</p>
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
            {/* Page numbers - simplified for brevity, could expand with more complex logic */}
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

export default AllPickslipsTable;

  