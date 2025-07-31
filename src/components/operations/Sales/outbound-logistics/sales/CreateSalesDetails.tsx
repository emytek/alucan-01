import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
 FaSpinner,
  FaBoxes, 
  FaTruckLoading,
  FaPlusCircle
} from 'react-icons/fa';

// Contexts


// API Call
import Button from '../../../../ui/button/Button';
import { useUserAuth } from '../../../../../context/auth/AuthContext';
import { useSalesModuleContext } from '../../../../../context/sales/SalesModuleContext';
import { AdditionalItem, addSalesDetails, getAdditionalItems, SalesDetailsCreatePayload } from '../../../../../api/sales/salesService';
import Loader from '../../../../ui/loader/NxtLoader';


// interface CreateSalesDetailsFormProps {
//   salesHeaderID: string;
//   onSalesDetailsAdded: () => void;
// }

// // Define the structure of a row in the sales details table
// interface SalesDetailsTableRow {
//   productId: string;
//   productDescription: string;
//   lotNumber: string | 'NULL';
//   orderNumber: string | 'NULL';
//   customerOrderNumber: string | 'NULL';
//   lineNumber: number;
//   uom: string;
//   quantityPerPack: number;
//   numberOfPacks: number;
//   total: number;
//   // This will help in creating the payload, associating with an AdditionalItem if applicable
//   isAdditionalItem: boolean; 
// }

// const CreateSalesDetailsForm: React.FC<CreateSalesDetailsFormProps> = ({ salesHeaderID, onSalesDetailsAdded }) => {
//   const { token } = useUserAuth();
//   const { selectedPickslipData } = useSalesModuleContext();
//   const authHeader = { Authorization: token ? `Bearer ${token}` : '' };

//   const [additionalItems, setAdditionalItems] = useState<AdditionalItem[]>([]);
//   const [isLoading, setIsLoading] = useState<boolean>(true);
//   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchAdditionalItems = async () => {
//       setIsLoading(true);
//       setError(null);
//       try {
//         const response = await getAdditionalItems(authHeader);
//         if (response.isSuccess && response.jToken?.Data) {
//           setAdditionalItems(response.jToken.Data);
//         } else {
//           const errorMessage = response.errorMessage?.join(', ') || response.message || 'Failed to fetch additional items.';
//           setError(errorMessage);
//           toast.error(`Error fetching additional items: ${errorMessage}`, { duration: 5000 });
//         }
//       } catch (err: any) {
//         const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
//         setError(`Error: ${errMsg}`);
//         toast.error(`Error fetching additional items: ${errMsg}`, { duration: 5000 });
//         console.error('Error fetching additional items:', err);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     if (token) {
//       fetchAdditionalItems();
//     }
//   }, [token, authHeader]);

//   const generateTableData = useCallback((): SalesDetailsTableRow[] => {
//     if (!selectedPickslipData) return [];

//     const tableRows: SalesDetailsTableRow[] = [];
//     let currentLineNo = 10;

//     // Add additional items first
//     additionalItems.forEach((item, index) => {
//       const isThirdItem = index === 2; // Check if it's the third additional item (0-indexed)
//       const numberOfPacksForCalc = selectedPickslipData.NumberOfPacks; // Use the value from the pickslip context

//       tableRows.push({
//         productId: item.ProductId,
//         productDescription: item.ProductDescription,
//         lotNumber: 'NULL', // Assuming these are null for additional items
//         orderNumber: 'NULL',
//         customerOrderNumber: 'NULL',
//         lineNumber: currentLineNo,
//         uom: item.UOM,
//         quantityPerPack: 0, // Additional items might not have this relevant
//         numberOfPacks: 0, // Additional items might not have this relevant
//         total: isThirdItem ? parseFloat((numberOfPacksForCalc * numberOfPacksForCalc).toFixed(3)) : parseFloat(numberOfPacksForCalc.toFixed(3)),
//         isAdditionalItem: true,
//       });
//       currentLineNo += 10;
//     });

//     // Add the main pickslip product detail
//     tableRows.push({
//       productId: selectedPickslipData.ProductID,
//       productDescription: selectedPickslipData.ProductDescription,
//       lotNumber: selectedPickslipData.LotNumber || 'NULL', // Use actual lot number if available
//       orderNumber: selectedPickslipData.OrderNumber || 'NULL', // Use actual order number if available
//       customerOrderNumber: 'NULL', // Assuming this is null for the main item
//       lineNumber: currentLineNo,
//       uom: selectedPickslipData.UOM,
//       quantityPerPack: selectedPickslipData.QuantityPerPallet, // Same as QuantityPerPallet
//       numberOfPacks: selectedPickslipData.NumberOfPacks,
//       total: parseFloat((selectedPickslipData.QuantityPerPallet * selectedPickslipData.NumberOfPacks).toFixed(3)),
//       isAdditionalItem: false,
//     });

//     return tableRows;
//   }, [additionalItems, selectedPickslipData]);

//   const salesDetailsTableData = generateTableData();

//   const handleSubmitSalesDetails = async () => {
//     if (!salesHeaderID || !selectedPickslipData) {
//       toast.error('Sales Header ID or Pickslip data missing. Cannot add details.', { duration: 3000 });
//       return;
//     }

//     setIsSubmitting(true);
//     setError(null);

//     try {
//       const payload: SalesDetailsCreatePayload[] = [{
//         salesHeaderID: salesHeaderID,
//         saleDetails: salesDetailsTableData.map(row => ({
//           lineNo: row.lineNumber,
//           salesHeaderID: salesHeaderID,
//           productID: row.productId,
//           productDescription: row.productDescription,
//           lotNumber: row.lotNumber,
//           orderNumber: row.orderNumber,
//           customerOrderNumber: row.customerOrderNumber,
//           uom: row.uom,
//           quantityPerPallet: parseFloat(row.quantityPerPack.toFixed(3)), // Use quantityPerPack for this field
//           numberOfPacks: parseFloat(row.numberOfPacks.toFixed(3)),
//           totalQuantity: row.total, // Total calculated on the frontend
//         })),
//       }];

//       console.log('Sales Details Payload:', payload);

//       const response = await addSalesDetails(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(response[0].message || 'Sales Details added successfully!', { duration: 4000 });
//         onSalesDetailsAdded(); // Notify parent of success
//       } else {
//         const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to add Sales Details.';
//         setError(errorMessage);
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (err: any) {
//       const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred during Sales Details creation.';
//       setError(`Error: ${errMsg}`);
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error('Error adding sales details:', err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (isLoading) {
//     return <Loader message="Fetching additional items..." />;
//   }

//   if (error) {
//     return (
//       <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//         <h2 className="text-2xl font-bold mb-4">Error Loading Sales Details</h2>
//         <p className="mb-4">{error}</p>
//         <p>Please try again or contact support.</p>
//       </div>
//     );
//   }

//   if (!selectedPickslipData) {
//     return (
//       <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
//         <h2 className="text-2xl font-bold mb-4">Pickslip Data Missing</h2>
//         <p>Please go back and find a Pickslip first.</p>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700"
//     >
//       <div className="flex items-center justify-center mb-8">
//         <FaBoxes className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
//         <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">Add Sales Details</h1>
//       </div>

//       {/* Pickslip Details Card */}
//       <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner border border-gray-100 dark:border-gray-600">
//         <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
//           <FaTruckLoading className="mr-2 text-xl" /> Pickslip Details
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
//           <div>
//             <p><span className="font-medium">Pickslip Number:</span> <span className="font-mono text-blue-700 dark:text-blue-300">{selectedPickslipData.PickslipNumber}</span></p>
//             <p><span className="font-medium">Product ID:</span> {selectedPickslipData.ProductID}</p>
//             <p><span className="font-medium">Product Description:</span> {selectedPickslipData.ProductDescription}</p>
//             <p><span className="font-medium">Quantity:</span> {selectedPickslipData.Quantity}</p>
//             <p><span className="font-medium">UOM:</span> {selectedPickslipData.UOM}</p>
//           </div>
//           <div>
//             <p><span className="font-medium">Quantity Per Pallet:</span> {selectedPickslipData.QuantityPerPallet}</p>
//             <p><span className="font-medium">Number of Packs:</span> {selectedPickslipData.NumberOfPacks}</p>
//             <p><span className="font-medium">Location:</span> {selectedPickslipData.Location}</p>
//             <p><span className="font-medium">Load Number:</span> {selectedPickslipData.LoadNumber}</p>
//             <p><span className="font-medium">Carrier:</span> {selectedPickslipData.Carrier}</p>
//           </div>
//         </div>
//       </div>

//       {/* Sales Details Table */}
//       <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
//         <div className="flex justify-end mb-4 px-4 py-2">
//             <Button
//                 onClick={handleSubmitSalesDetails}
//                 disabled={isSubmitting || salesDetailsTableData.length === 0}
//                 variant="primary"
//                 icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaPlusCircle />}
//             >
//                 {isSubmitting ? 'Adding Details...' : 'Add Details'}
//             </Button>
//         </div>
//         <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
//           <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
//             <tr>
//               <th scope="col" className="px-6 py-3">Line No.</th>
//               <th scope="col" className="px-6 py-3">Product ID</th>
//               <th scope="col" className="px-6 py-3">Product Description</th>
//               <th scope="col" className="px-6 py-3">Lot Number</th>
//               <th scope="col" className="px-6 py-3">Order Number</th>
//               <th scope="col" className="px-6 py-3">Customer Order Number</th>
//               <th scope="col" className="px-6 py-3">UOM</th>
//               <th scope="col" className="px-6 py-3">Quantity per Pack</th>
//               <th scope="col" className="px-6 py-3">Number of Packs</th>
//               <th scope="col" className="px-6 py-3">Total</th>
//             </tr>
//           </thead>
//           <tbody>
//             {salesDetailsTableData.length === 0 ? (
//               <tr>
//                 <td colSpan={10} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No sales details to display.</td>
//               </tr>
//             ) : (
//               salesDetailsTableData.map((row, index) => (
//                 <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
//                   <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
//                     {row.lineNumber}
//                   </td>
//                   <td className="px-6 py-4">{row.productId}</td>
//                   <td className="px-6 py-4">{row.productDescription}</td>
//                   <td className="px-6 py-4">{row.lotNumber === 'NULL' ? '' : row.lotNumber}</td>
//                   <td className="px-6 py-4">{row.orderNumber === 'NULL' ? '' : row.orderNumber}</td>
//                   <td className="px-6 py-4">{row.customerOrderNumber === 'NULL' ? '' : row.customerOrderNumber}</td>
//                   <td className="px-6 py-4">{row.uom}</td>
//                   <td className="px-6 py-4">{row.quantityPerPack !== 0 ? row.quantityPerPack.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4">{row.numberOfPacks !== 0 ? row.numberOfPacks.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4 font-semibold">{row.total.toFixed(3)}</td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </motion.div>
//   );
// };


// export default CreateSalesDetailsForm;




interface CreateSalesDetailsFormProps {
  salesHeaderID: string;
  onSalesDetailsAdded: () => void;
}

// Define the structure of a row in the sales details table
interface SalesDetailsTableRow {
  productId: string | null; // KEY FIX: Can be null
  productDescription: string | null; // KEY FIX: Can be null
  lotNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
  orderNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
  customerOrderNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
  lineNumber: number;
  uom: string | null; // KEY FIX: Can be null
  quantityPerPack: number | null; // KEY FIX: Can be null
  numberOfPacks: number | null; // KEY FIX: Can be null
  total: number | null; // KEY FIX: Can be null
  isAdditionalItem: boolean; 
}

const CreateSalesDetailsForm: React.FC<CreateSalesDetailsFormProps> = ({ salesHeaderID, onSalesDetailsAdded }) => {
  const { token } = useUserAuth();
  const { selectedPickslipData } = useSalesModuleContext();

  const authHeader = useMemo(() => ({
    Authorization: token ? `Bearer ${token}` : '',
  }), [token]);

  const [additionalItems, setAdditionalItems] = useState<AdditionalItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      const fetchAdditionalItems = async () => {
        setIsLoading(true); 
        setError(null); 
        try {
          const response = await getAdditionalItems(authHeader);
          if (response.isSuccess && response.jToken?.Data) {
            setAdditionalItems(response.jToken.Data);
          } else {
            const errorMessage = response.errorMessage?.join(', ') || response.message || 'Failed to fetch additional items.';
            setError(errorMessage);
            toast.error(`Error fetching additional items: ${errorMessage}`, { duration: 5000 });
          }
        } catch (err: any) {
          const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
          setError(`Error: ${errMsg}`);
          toast.error(`Error fetching additional items: ${errMsg}`, { duration: 5000 });
          console.error('Error fetching additional items:', err);
        } finally {
          setIsLoading(false); 
        }
      };
      fetchAdditionalItems();
    } else {
      setIsLoading(false);
      setError('Authentication token is missing. Cannot fetch additional items.');
      toast.error('Please log in to fetch sales details.', { duration: 5000 });
    }
  }, [token, authHeader]); 

  const generateTableData = useCallback((): SalesDetailsTableRow[] => {
    if (!selectedPickslipData) return [];

    const tableRows: SalesDetailsTableRow[] = [];
    let currentLineNo = 10;

    // Safely get NumberOfPacks, defaulting to 0 if null/undefined
    const numberOfPacksForCalc = selectedPickslipData.NumberOfPacks ?? 0;
    const quantityPerPalletForCalc = selectedPickslipData.QuantityPerPallet ?? 0;


    // Add additional items first
    additionalItems.forEach((item, index) => {
      const isThirdItem = index === 2; 

      // KEY FIX: Ensure all properties match the SalesDetailsTableRow interface (nullable)
      tableRows.push({
        productId: item.ProductId ?? null, // Default to null if undefined
        productDescription: item.ProductDescription ?? null, // Default to null if undefined
        lotNumber: 'NULL', 
        orderNumber: 'NULL',
        customerOrderNumber: 'NULL',
        lineNumber: currentLineNo,
        uom: item.UOM ?? null, // Default to null if undefined
        quantityPerPack: null, // Additional items might not have this relevant, explicitly null
        numberOfPacks: null, // Additional items might not have this relevant, explicitly null
        // Calculate total for additional items, safely handling potential nulls in calculations
        total: isThirdItem 
          ? parseFloat((numberOfPacksForCalc * numberOfPacksForCalc).toFixed(3)) 
          : parseFloat(numberOfPacksForCalc.toFixed(3)),
        isAdditionalItem: true,
      });
      currentLineNo += 10;
    });

    // Add the main pickslip product detail
    // KEY FIX: Ensure all properties match the SalesDetailsTableRow interface (nullable)
    tableRows.push({
      productId: selectedPickslipData.ProductID ?? null,
      productDescription: selectedPickslipData.ProductDescription ?? null,
      lotNumber: selectedPickslipData.LotNumber || 'NULL', 
      orderNumber: selectedPickslipData.OrderNumber || 'NULL', 
      customerOrderNumber: 'NULL', 
      lineNumber: currentLineNo,
      uom: selectedPickslipData.UOM ?? null,
      quantityPerPack: quantityPerPalletForCalc, // Use the safely handled value
      numberOfPacks: numberOfPacksForCalc, // Use the safely handled value
      // Calculate total for main pickslip item, safely handling potential nulls
      total: parseFloat((quantityPerPalletForCalc * numberOfPacksForCalc).toFixed(3)),
      isAdditionalItem: false,
    });

    return tableRows;
  }, [additionalItems, selectedPickslipData]); 

  const salesDetailsTableData = generateTableData();

  const handleSubmitSalesDetails = useCallback(async () => {
    if (!salesHeaderID || !selectedPickslipData) {
      toast.error('Sales Header ID or Pickslip data missing. Cannot add details.', { duration: 3000 });
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: SalesDetailsCreatePayload[] = [{
        salesHeaderID: salesHeaderID,
        saleDetails: salesDetailsTableData.map(row => ({
          lineNo: row.lineNumber,
          salesHeaderID: salesHeaderID,
          productID: row.productId ?? '', // Provide fallback empty string if null for API
          productDescription: row.productDescription ?? '', // Provide fallback empty string if null for API
          lotNumber: row.lotNumber,
          orderNumber: row.orderNumber,
          customerOrderNumber: row.customerOrderNumber,
          uom: row.uom ?? '', // Provide fallback empty string if null for API
          // Ensure these are parsed correctly as numbers if the backend expects them as such
          // and use the actual calculated values, defaulting to 0 if null
          quantityPerPallet: parseFloat((row.quantityPerPack ?? 0).toFixed(3)), 
          numberOfPacks: parseFloat((row.numberOfPacks ?? 0).toFixed(3)),
          totalQuantity: parseFloat((row.total ?? 0).toFixed(3)), 
        })),
      }];

      console.log('Sales Details Payload:', payload);

      const response = await addSalesDetails(payload, authHeader); 

      if (response && response[0]?.isSuccess) {
        toast.success(response[0].message || 'Sales Details added successfully!', { duration: 4000 });
        onSalesDetailsAdded(); 
      } else {
        const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to add Sales Details.';
        setError(errorMessage);
        toast.error(errorMessage, { duration: 5000 });
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred during Sales Details creation.';
      setError(`Error: ${errMsg}`);
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error('Error adding sales details:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [salesHeaderID, selectedPickslipData, salesDetailsTableData, authHeader, onSalesDetailsAdded]); 

  // Show loader while initial data is being fetched
  if (isLoading) {
    return <Loader message="Fetching additional items..." />;
  }

  // Show error if data fetching failed
  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
        <h2 className="text-2xl font-bold mb-4">Error Loading Sales Details</h2>
        <p className="mb-4">{error}</p>
        <p>Please try again or contact support.</p>
      </div>
    );
  }

  // If pickslip data is somehow missing at this stage, display a prompt
  if (!selectedPickslipData) {
    return (
      <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
        <h2 className="text-2xl font-bold mb-4">Pickslip Data Missing</h2>
        <p>Please go back and find a Pickslip first to proceed with sales details.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700"
    >
      <div className="flex items-center justify-center mb-8">
        <FaBoxes className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">Add Sales Details</h1>
      </div>

      {/* Pickslip Details Card */}
      <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner border border-gray-100 dark:border-gray-600">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <FaTruckLoading className="mr-2 text-xl" /> Pickslip Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
          <div>
            <p><span className="font-medium">Pickslip Number:</span> <span className="font-mono text-blue-700 dark:text-blue-300">{selectedPickslipData.PickslipNumber}</span></p>
            <p><span className="font-medium">Product ID:</span> {selectedPickslipData.ProductID ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Product Description:</span> {selectedPickslipData.ProductDescription ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Quantity:</span> {selectedPickslipData.Quantity?.toFixed(3) ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">UOM:</span> {selectedPickslipData.UOM ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
          </div>
          <div>
            <p><span className="font-medium">Quantity Per Pallet:</span> {selectedPickslipData.QuantityPerPallet?.toFixed(3) ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Number of Packs:</span> {selectedPickslipData.NumberOfPacks ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Location:</span> {selectedPickslipData.Location ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Load Number:</span> {selectedPickslipData.LoadNumber ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
            <p><span className="font-medium">Carrier:</span> {selectedPickslipData.Carrier ?? 'N/A'}</p> {/* KEY FIX: Handle null */}
          </div>
        </div>
      </div>

      {/* Sales Details Table */}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <div className="flex justify-end mb-4 px-4 py-2">
            <Button
                onClick={handleSubmitSalesDetails}
                disabled={isSubmitting || salesDetailsTableData.length === 0}
                variant="primary"
                icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaPlusCircle />}
            >
                {isSubmitting ? 'Adding Details...' : 'Add Details'}
            </Button>
        </div>
        <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">Line No.</th>
              <th scope="col" className="px-6 py-3">Product ID</th>
              <th scope="col" className="px-6 py-3">Product Description</th>
              <th scope="col" className="px-6 py-3">Lot Number</th>
              <th scope="col" className="px-6 py-3">Order Number</th>
              <th scope="col" className="px-6 py-3">Customer Order Number</th>
              <th scope="col" className="px-6 py-3">UOM</th>
              <th scope="col" className="px-6 py-3">Quantity per Pack</th>
              <th scope="col" className="px-6 py-3">Number of Packs</th>
              <th scope="col" className="px-6 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {salesDetailsTableData.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No sales details to display.</td>
              </tr>
            ) : (
              salesDetailsTableData.map((row, index) => (
                <tr key={`${row.productId}-${row.lineNumber}-${index}`} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    {row.lineNumber}
                  </td>
                  <td className="px-6 py-4">{row.productId ?? 'N/A'}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.productDescription ?? 'N/A'}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.lotNumber === 'NULL' ? '' : row.lotNumber ?? ''}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.orderNumber === 'NULL' ? '' : row.orderNumber ?? ''}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.customerOrderNumber === 'NULL' ? '' : row.customerOrderNumber ?? ''}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.uom ?? 'N/A'}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.quantityPerPack !== null && row.quantityPerPack !== 0 ? row.quantityPerPack.toFixed(3) : ''}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4">{row.numberOfPacks !== null && row.numberOfPacks !== 0 ? row.numberOfPacks.toFixed(3) : ''}</td> {/* KEY FIX: Handle null */}
                  <td className="px-6 py-4 font-semibold">{row.total?.toFixed(3) ?? 'N/A'}</td> {/* KEY FIX: Handle null */}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default CreateSalesDetailsForm;
