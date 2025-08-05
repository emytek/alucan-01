import React, { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaSpinner,
  FaBoxes,
  FaTruckLoading,
  FaPaperPlane,
  FaPlus,
  FaQuestionCircle,
  FaTrashAlt,
  FaSave,
} from "react-icons/fa";

// Contexts

// API Call
import Button from "../../../../ui/button/Button";
import { useUserAuth } from "../../../../../context/auth/AuthContext";
import { useSalesModuleContext } from "../../../../../context/sales/SalesModuleContext";
import {
  addSalesDetails,
  getAdditionalItems,
  getOptionalAdditionalItems,
  OptionalAdditionalItem,
  postSales,
} from "../../../../../api/sales/salesService";
import Loader from "../../../../ui/loader/NxtLoader";

// interface CreateSalesDetailsFormProps {
//   salesHeaderID: string;
//   onSalesDetailsAdded: () => void;
// }

// interface SalesDetailsTableRow {
//   productId: string | null;
//   productDescription: string | null;
//   lotNumber: string | 'NULL' | null;
//   orderNumber: string | 'NULL' | null;
//   customerOrderNumber: string | 'NULL' | null;
//   lineNumber: number;
//   uom: string | null;
//   quantityPerPack: number | null;
//   numberOfPacks: number | null;
//   total: number | null;
//   isAdditionalItem: boolean;
// }

// const CreateSalesDetailsForm: React.FC<CreateSalesDetailsFormProps> = ({
//   salesHeaderID,
//   onSalesDetailsAdded,
// }) => {
//   const { token, user } = useUserAuth();
//   const { selectedPickslipData } = useSalesModuleContext();

//   const authHeader = useMemo(() => ({
//     Authorization: token ? `Bearer ${token}` : '',
//   }), [token]);

//   const [additionalItems, setAdditionalItems] = useState<any[]>([]);
//   const [isLoading, setIsLoading] = useState<boolean>(true);
//   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   // New state to control the visibility of the "Post to SAP BYD" button
//   const [showPostButton, setShowPostButton] = useState<boolean>(false);
//   const [isPosting, setIsPosting] = useState<boolean>(false);

//   // const userIdData = user?.id;

//   useEffect(() => {
//     if (token) {
//       const fetchAdditionalItems = async () => {
//         setIsLoading(true);
//         setError(null);
//         try {
//           const response = await getAdditionalItems(authHeader);
//           if (response.isSuccess && response.jToken?.Data) {
//             setAdditionalItems(response.jToken.Data);
//           } else {
//             const errorMessage =
//               response.errorMessage?.join(', ') || response.message || 'Failed to fetch additional items.';
//             setError(errorMessage);
//             toast.error(`Error fetching additional items: ${errorMessage}`, { duration: 5000 });
//           }
//         } catch (err: any) {
//           const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
//           setError(`Error: ${errMsg}`);
//           toast.error(`Error fetching additional items: ${errMsg}`, { duration: 5000 });
//           console.error('Error fetching additional items:', err);
//         } finally {
//           setIsLoading(false);
//         }
//       };
//       fetchAdditionalItems();
//     } else {
//       setIsLoading(false);
//       setError('Authentication token is missing. Cannot fetch additional items.');
//       toast.error('Please log in to fetch sales details.', { duration: 5000 });
//     }
//   }, [token, authHeader]);

//   const generateTableData = useCallback((): SalesDetailsTableRow[] => {
//     if (!selectedPickslipData) return [];

//     const tableRows: SalesDetailsTableRow[] = [];
//     let currentLineNo = 10;

//     const numberOfPacksForCalc = selectedPickslipData.NumberOfPacks ?? 0;
//     const quantityPerPalletForCalc = selectedPickslipData.QuantityPerPallet ?? 0;

//     tableRows.push({
//       productId: selectedPickslipData.ProductID ?? null,
//       productDescription: selectedPickslipData.ProductDescription ?? null,
//       lotNumber: selectedPickslipData.LotNumber || 'NULL',
//       orderNumber: selectedPickslipData.OrderNumber || 'NULL',
//       customerOrderNumber: 'NULL',
//       lineNumber: currentLineNo,
//       uom: selectedPickslipData.UOM ?? null,
//       quantityPerPack: quantityPerPalletForCalc,
//       numberOfPacks: numberOfPacksForCalc,
//       total: parseFloat((quantityPerPalletForCalc * numberOfPacksForCalc).toFixed(3)),
//       isAdditionalItem: false,
//     });
//     currentLineNo += 10;

//     additionalItems.forEach((item, index) => {
//       const isThirdItem = index === 2;

//       tableRows.push({
//         productId: item.ProductId ?? null,
//         productDescription: item.ProductDescription ?? null,
//         lotNumber: 'NULL',
//         orderNumber: 'NULL',
//         customerOrderNumber: 'NULL',
//         lineNumber: currentLineNo,
//         uom: item.UOM ?? null,
//         quantityPerPack: null,
//         numberOfPacks: null,
//         total: isThirdItem
//           ? parseFloat((numberOfPacksForCalc * numberOfPacksForCalc).toFixed(3))
//           : parseFloat(numberOfPacksForCalc.toFixed(3)),
//         isAdditionalItem: true,
//       });
//       currentLineNo += 10;
//     });

//     return tableRows;
//   }, [additionalItems, selectedPickslipData]);

//   const salesDetailsTableData = generateTableData();

//   const handleSubmitSalesDetails = useCallback(async () => {
//     if (!salesHeaderID || !selectedPickslipData) {
//       toast.error('Delivery data missing. Cannot add details.', { duration: 3000 });
//       return;
//     }

//     setIsSubmitting(true);
//     setError(null);

//     try {
//       const payload: any[] = [{
//         salesHeaderID: salesHeaderID,
//         saleDetails: salesDetailsTableData.map(row => ({
//           lineNo: row.lineNumber,
//           salesHeaderID: salesHeaderID,
//           productID: row.productId ?? '',
//           productDescription: row.productDescription ?? '',
//           lotNumber: row.lotNumber,
//           orderNumber: row.orderNumber,
//           customerOrderNumber: row.customerOrderNumber,
//           uom: row.uom ?? '',
//           quantityPerPallet: parseFloat((row.quantityPerPack ?? 0).toFixed(3)),
//           numberOfPacks: parseFloat((row.numberOfPacks ?? 0).toFixed(3)),
//           totalQuantity: parseFloat((row.total ?? 0).toFixed(3)),
//         })),
//       }];

//       console.log('Sales Details Payload:', payload);

//       const response = await addSalesDetails(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(response[0].message || 'Delivery Details added successfully!', { duration: 4000 });
//         setShowPostButton(true); // Show the "Post" button
//       } else {
//         const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to add Delivery Details.';
//         setError(errorMessage);
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (err: any) {
//       const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred during Delivery Details creation.';
//       setError(`Error: ${errMsg}`);
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error('Error adding sales details:', err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [salesHeaderID, selectedPickslipData, salesDetailsTableData, authHeader]);

//   // Handler for the new "Post to SAP BYD" button
//   const handlePostSales = useCallback(async () => {
//     setIsPosting(true);
//     try {
//       if (!salesHeaderID) {
//         throw new Error('Cannot post sales.');
//       }
//       const response = await postSales([salesHeaderID], authHeader);
//       if (response.status) {
//         toast.success(response.message || 'Delivery posted to SAP BYD successfully!');
//         setShowPostButton(false); // Hide the button after success
//         onSalesDetailsAdded(); // Trigger a re-fetch or state update in the parent
//       } else {
//         const errMsg = response.message || 'Failed to post sales to SAP BYD.';
//         toast.error(errMsg);
//       }
//     } catch (err: any) {
//       const errMsg = err.message || 'An unexpected error occurred during posting.';
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error('Error posting sales:', err);
//     } finally {
//       setIsPosting(false);
//     }
//   }, [salesHeaderID, authHeader, onSalesDetailsAdded]);

//   if (isLoading) {
//     return <Loader message="Fetching additional items..." />;
//   }

//   if (error) {
//     return (
//       <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//         <h2 className="text-2xl font-bold mb-4">Error Loading Delivery Details</h2>
//         <p className="mb-4">{error}</p>
//         <p>Please try again or contact support.</p>
//       </div>
//     );
//   }

//   if (!selectedPickslipData) {
//     return (
//       <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
//         <h2 className="text-2xl font-bold mb-4">Pickslip Data Missing</h2>
//         <p>Please go back and find a Pickslip first to proceed with sales details.</p>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700 relative"
//     >
//       <div className="flex items-center justify-center mb-8">
//         <FaBoxes className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
//         <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">Add Delivery Details</h1>
//       </div>

//       {/* Pickslip Details Card */}
//       <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner border border-gray-100 dark:border-gray-600">
//         <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
//           <FaTruckLoading className="mr-2 text-xl" /> Pickslip
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
//           <div>
//             <p><span className="font-medium">Pickslip Number:</span> <span className="font-mono text-blue-700 dark:text-blue-300">{selectedPickslipData.PickslipNumber}</span></p>
//             <p><span className="font-medium">Product ID:</span> {selectedPickslipData.ProductID ?? 'N/A'}</p>
//             <p><span className="font-medium">Product Description:</span> {selectedPickslipData.ProductDescription ?? 'N/A'}</p>
//             <p><span className="font-medium">Quantity:</span> {selectedPickslipData.Quantity?.toFixed(3) ?? 'N/A'}</p>
//             <p><span className="font-medium">UOM:</span> {selectedPickslipData.UOM ?? 'N/A'}</p>
//           </div>
//           <div>
//             <p><span className="font-medium">Quantity Per Pallet:</span> {selectedPickslipData.QuantityPerPallet?.toFixed(3) ?? 'N/A'}</p>
//             <p><span className="font-medium">Number of Packs:</span> {selectedPickslipData.NumberOfPacks ?? 'N/A'}</p>
//             <p><span className="font-medium">Location:</span> {selectedPickslipData.Location ?? 'N/A'}</p>
//             <p><span className="font-medium">Load Number:</span> {selectedPickslipData.LoadNumber ?? 'N/A'}</p>
//             <p><span className="font-medium">Carrier:</span> {selectedPickslipData.Carrier ?? 'N/A'}</p>
//           </div>
//         </div>
//       </div>

//       {/* Sales Details Table */}
//       <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
//         <div className="flex justify-end mb-4 px-4 py-2">
//           {/* Conditional rendering for the "Add Details" and "Post" buttons */}
//           {!showPostButton ? (
//             <Button
//               onClick={handleSubmitSalesDetails}
//               disabled={isSubmitting || salesDetailsTableData.length === 0}
//               variant="primary"
//               icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaPlusCircle />}
//               className="rounded-xl px-6 py-3 shadow-xl"
//             >
//               {isSubmitting ? 'Adding Details...' : 'Add Details'}
//             </Button>
//           ) : (
//             <motion.div
//               initial={{ opacity: 0, scale: 0.9 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ duration: 0.3 }}
//             >
//               <Button
//                 onClick={handlePostSales}
//                 disabled={isPosting}
//                 variant="primary"
//                 icon={isPosting ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
//                 className="rounded-xl px-6 py-3 shadow-xl"
//               >
//                 {isPosting ? 'Posting...' : 'Post to SAP'}
//               </Button>
//             </motion.div>
//           )}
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
//                 <tr key={`${row.productId}-${row.lineNumber}-${index}`} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
//                   <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
//                     {row.lineNumber}
//                   </td>
//                   <td className="px-6 py-4">{row.productId ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.productDescription ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.lotNumber === 'NULL' ? '' : row.lotNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.orderNumber === 'NULL' ? '' : row.orderNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.customerOrderNumber === 'NULL' ? '' : row.customerOrderNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.uom ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.quantityPerPack !== null && row.quantityPerPack !== 0 ? row.quantityPerPack.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4">{row.numberOfPacks !== null && row.numberOfPacks !== 0 ? row.numberOfPacks.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4 font-semibold">{row.total?.toFixed(3) ?? 'N/A'}</td>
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



// interface CreateSalesDetailsFormProps {
//   salesHeaderID: string;
//   onSalesDetailsAdded: () => void;
// }

// interface SalesDetailsTableRow {
//   productId: string | null;
//   productDescription: string | null;
//   lotNumber: string | "NULL" | null;
//   orderNumber: string | "NULL" | null;
//   customerOrderNumber: string | "NULL" | null;
//   lineNumber: number;
//   uom: string | null;
//   quantityPerPack: number | null;
//   numberOfPacks: number | null;
//   total: number | null;
//   isAdditionalItem: boolean;
// }

// const CreateSalesDetailsForm: React.FC<CreateSalesDetailsFormProps> = ({
//   salesHeaderID,
//   onSalesDetailsAdded,
// }) => {
//   const { token, user } = useUserAuth();
//   const { selectedPickslipData } = useSalesModuleContext();

//   const authHeader = useMemo(
//     () => ({
//       Authorization: token ? `Bearer ${token}` : "",
//     }),
//     [token]
//   );

//   // State for the required additional items
//   const [additionalItems, setAdditionalItems] = useState<any[]>([]);
//   // NEW: State for the optional additional items
//   const [optionalAdditionalItems, setOptionalAdditionalItems] = useState<
//     OptionalAdditionalItem[]
//   >([]);

//   // State for loading and submission status
//   const [isLoading, setIsLoading] = useState<boolean>(true);
//   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
//   const [isFetchingOptional, setIsFetchingOptional] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   // State to control the visibility of the "Post to SAP BYD" button
//   const [showPostButton, setShowPostButton] = useState<boolean>(false);
//   const [isPosting, setIsPosting] = useState<boolean>(false);

//   // Effect to fetch the required additional items on component mount
//   useEffect(() => {
//     const fetchAdditionalItems = async () => {
//       if (!token) {
//         setIsLoading(false);
//         setError(
//           "Authentication token is missing. Cannot fetch additional items."
//         );
//         toast.error("Please log in to fetch sales details.", {
//           duration: 5000,
//         });
//         return;
//       }

//       setIsLoading(true);
//       setError(null);
//       try {
//         const response = await getAdditionalItems(authHeader);
//         if (response.isSuccess && response.jToken?.Data) {
//           setAdditionalItems(response.jToken.Data);
//         } else {
//           const errorMessage =
//             response.errorMessage?.join(", ") ||
//             response.message ||
//             "Failed to fetch additional items.";
//           setError(errorMessage);
//           toast.error(`Error fetching additional items: ${errorMessage}`, {
//             duration: 5000,
//           });
//         }
//       } catch (err: any) {
//         const errMsg =
//           err.response?.data?.message ||
//           err.message ||
//           "An unexpected error occurred.";
//         setError(`Error: ${errMsg}`);
//         toast.error(`Error fetching additional items: ${errMsg}`, {
//           duration: 5000,
//         });
//         console.error("Error fetching additional items:", err);
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     fetchAdditionalItems();
//   }, [token, authHeader]);

//   /**
//    * Generates the table data by combining the main product, required additional items,
//    * and any optional additional items.
//    */
//   const generateTableData = useCallback((): SalesDetailsTableRow[] => {
//     if (!selectedPickslipData) return [];

//     const tableRows: SalesDetailsTableRow[] = [];
//     let currentLineNo = 10;

//     const numberOfPacksForCalc = selectedPickslipData.NumberOfPacks ?? 0;
//     const quantityPerPalletForCalc =
//       selectedPickslipData.QuantityPerPallet ?? 0;

//     // 1. Add the main product
//     tableRows.push({
//       productId: selectedPickslipData.ProductID ?? null,
//       productDescription: selectedPickslipData.ProductDescription ?? null,
//       lotNumber: selectedPickslipData.LotNumber || "NULL",
//       orderNumber: selectedPickslipData.OrderNumber || "NULL",
//       customerOrderNumber: "NULL",
//       lineNumber: currentLineNo,
//       uom: selectedPickslipData.UOM ?? null,
//       quantityPerPack: quantityPerPalletForCalc,
//       numberOfPacks: numberOfPacksForCalc,
//       total: parseFloat(
//         (quantityPerPalletForCalc * numberOfPacksForCalc).toFixed(3)
//       ),
//       isAdditionalItem: false,
//     });
//     currentLineNo += 10;

//     // 2. Add the required additional items
//     additionalItems.forEach((item, index) => {
//       const isThirdItem = index === 2; // Business logic from original code
//       tableRows.push({
//         productId: item.ProductId ?? null,
//         productDescription: item.ProductDescription ?? null,
//         lotNumber: "NULL",
//         orderNumber: "NULL",
//         customerOrderNumber: "NULL",
//         lineNumber: currentLineNo,
//         uom: item.UOM ?? null,
//         quantityPerPack: null,
//         numberOfPacks: null,
//         total: isThirdItem
//           ? parseFloat((numberOfPacksForCalc * numberOfPacksForCalc).toFixed(3))
//           : parseFloat(numberOfPacksForCalc.toFixed(3)),
//         isAdditionalItem: true,
//       });
//       currentLineNo += 10;
//     });

//     // 3. NEW: Add the optional additional items
//     optionalAdditionalItems.forEach((item) => {
//       tableRows.push({
//         productId: item.ProductId ?? null,
//         productDescription: item.ProductDescription ?? null,
//         lotNumber: "NULL",
//         orderNumber: "NULL",
//         customerOrderNumber: "NULL",
//         lineNumber: currentLineNo,
//         uom: item.UOM ?? null,
//         quantityPerPack: null,
//         numberOfPacks: null,
//         total: parseFloat(item.ProductQuanitiy.toFixed(3)), // Use the quantity from the optional item response
//         isAdditionalItem: true,
//       });
//       currentLineNo += 10;
//     });

//     return tableRows;
//   }, [additionalItems, optionalAdditionalItems, selectedPickslipData]);

//   // Hook to get the table data, ensuring it updates when dependencies change
//   const salesDetailsTableData = useMemo(
//     () => generateTableData(),
//     [generateTableData]
//   );

//   /**
//    * Handler to submit all sales details (main, required, and optional)
//    */
//   const handleSubmitSalesDetails = useCallback(async () => {
//     if (!salesHeaderID || !selectedPickslipData) {
//       toast.error("Delivery data missing. Cannot add details.", {
//         duration: 3000,
//       });
//       return;
//     }

//     setIsSubmitting(true);
//     setError(null);

//     try {
//       // The payload now includes all items from the salesDetailsTableData
//       const payload: any[] = [
//         {
//           salesHeaderID: salesHeaderID,
//           saleDetails: salesDetailsTableData.map((row) => ({
//             lineNo: row.lineNumber,
//             salesHeaderID: salesHeaderID,
//             productID: row.productId ?? "",
//             productDescription: row.productDescription ?? "",
//             lotNumber: row.lotNumber,
//             orderNumber: row.orderNumber,
//             customerOrderNumber: row.customerOrderNumber,
//             uom: row.uom ?? "",
//             quantityPerPallet: parseFloat(
//               (row.quantityPerPack ?? 0).toFixed(3)
//             ),
//             numberOfPacks: parseFloat((row.numberOfPacks ?? 0).toFixed(3)),
//             totalQuantity: parseFloat((row.total ?? 0).toFixed(3)),
//           })),
//         },
//       ];

//       console.log("Sales Details Payload:", payload);

//       const response = await addSalesDetails(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(
//           response[0].message || "Delivery Details added successfully!",
//           { duration: 4000 }
//         );
//         setShowPostButton(true);
//       } else {
//         const errorMessage =
//           (response && response[0]?.errorMessage?.join(", ")) ||
//           response[0]?.message ||
//           "Failed to add Delivery Details.";
//         setError(errorMessage);
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (err: any) {
//       const errMsg =
//         err.response?.data?.message ||
//         err.message ||
//         "An unexpected error occurred during Delivery Details creation.";
//       setError(`Error: ${errMsg}`);
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error("Error adding sales details:", err);
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [salesHeaderID, selectedPickslipData, salesDetailsTableData, authHeader]);

//   /**
//    * NEW: Handler for the "Add more items" button.
//    * This fetches the optional additional item and adds it to the state.
//    */
//   const handleAddOptionalItems = useCallback(async () => {
//     setIsFetchingOptional(true);
//     try {
//       const response = await getOptionalAdditionalItems(authHeader);
//       if (response.isSuccess && response.jToken?.Data) {
//         const newItems = response.jToken.Data;
//         setOptionalAdditionalItems((prevItems) => [...prevItems, ...newItems]);
//         toast.success("Optional item added to the list!", { duration: 3000 });
//       } else {
//         const errorMessage =
//           response.errorMessage?.join(", ") ||
//           response.message ||
//           "Failed to fetch optional items.";
//         toast.error(`Error fetching optional items: ${errorMessage}`, {
//           duration: 5000,
//         });
//       }
//     } catch (err: any) {
//       const errMsg =
//         err.response?.data?.message ||
//         err.message ||
//         "An unexpected error occurred.";
//       toast.error(`Error fetching optional items: ${errMsg}`, {
//         duration: 5000,
//       });
//       console.error("Error fetching optional items:", err);
//     } finally {
//       setIsFetchingOptional(false);
//     }
//   }, [authHeader]);

//   // Handler for the new "Post to SAP BYD" button
//   const handlePostSales = useCallback(async () => {
//     setIsPosting(true);
//     try {
//       if (!salesHeaderID) {
//         throw new Error("Cannot post sales.");
//       }
//       const response = await postSales([salesHeaderID], authHeader);
//       if (response.status) {
//         toast.success(
//           response.message || "Delivery posted to SAP successfully!"
//         );
//         setShowPostButton(false);
//         onSalesDetailsAdded();
//       } else {
//         const errMsg = response.message || "Failed to post sales to SAP BYD.";
//         toast.error(errMsg);
//       }
//     } catch (err: any) {
//       const errMsg =
//         err.message || "An unexpected error occurred during posting.";
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error("Error posting sales:", err);
//     } finally {
//       setIsPosting(false);
//     }
//   }, [salesHeaderID, authHeader, onSalesDetailsAdded]);

//   if (isLoading) {
//     return <Loader message="Fetching additional items..." />;
//   }

//   if (error) {
//     return (
//       <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//         <h2 className="text-2xl font-bold mb-4">
//           Error Loading Delivery Details
//         </h2>
//         <p className="mb-4">{error}</p>
//         <p>Please try again or contact support.</p>
//       </div>
//     );
//   }

//   if (!selectedPickslipData) {
//     return (
//       <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
//         <h2 className="text-2xl font-bold mb-4">Pickslip Data Missing</h2>
//         <p>
//           Please go back and find a Pickslip first to proceed with sales
//           details.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700 relative"
//     >
//       <div className="flex items-center justify-center mb-8">
//         <FaBoxes className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
//         <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
//           Add Delivery Details
//         </h1>
//       </div>

//       {/* Pickslip Details Card */}
//       <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner border border-gray-100 dark:border-gray-600">
//         <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
//           <FaTruckLoading className="mr-2 text-xl" /> Pickslip
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
//           <div>
//             <p>
//               <span className="font-medium">Pickslip Number:</span>{" "}
//               <span className="font-mono text-blue-700 dark:text-blue-300">
//                 {selectedPickslipData.PickslipNumber}
//               </span>
//             </p>
//             <p>
//               <span className="font-medium">Product ID:</span>{" "}
//               {selectedPickslipData.ProductID ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Product Description:</span>{" "}
//               {selectedPickslipData.ProductDescription ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Quantity:</span>{" "}
//               {selectedPickslipData.Quantity?.toFixed(3) ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">UOM:</span>{" "}
//               {selectedPickslipData.UOM ?? "N/A"}
//             </p>
//           </div>
//           <div>
//             <p>
//               <span className="font-medium">Quantity Per Pallet:</span>{" "}
//               {selectedPickslipData.QuantityPerPallet?.toFixed(3) ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Number of Packs:</span>{" "}
//               {selectedPickslipData.NumberOfPacks ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Location:</span>{" "}
//               {selectedPickslipData.Location ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Load Number:</span>{" "}
//               {selectedPickslipData.LoadNumber ?? "N/A"}
//             </p>
//             <p>
//               <span className="font-medium">Carrier:</span>{" "}
//               {selectedPickslipData.Carrier ?? "N/A"}
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Sales Details Table */}
//       <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
//         <div className="flex justify-end items-center gap-4 mb-4 px-4 py-2">
//           <Button
//             onClick={handleAddOptionalItems}
//             disabled={isFetchingOptional || showPostButton}
//             variant="outline"
//             icon={
//               isFetchingOptional ? (
//                 <FaSpinner className="animate-spin" />
//               ) : (
//                 <FaPlus />
//               )
//             }
//             className="rounded-lg px-6 py-3 bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {isFetchingOptional ? "Fetching..." : "Add more items"}
//           </Button>

//           {/* Conditional rendering for the "Add Details" and "Post" buttons */}
//           {!showPostButton ? (
//             <Button
//               onClick={handleSubmitSalesDetails}
//               disabled={isSubmitting || salesDetailsTableData.length === 0}
//               variant="primary"
//               icon={
//                 isSubmitting ? (
//                   <FaSpinner className="animate-spin" />
//                 ) : (
//                   <FaPlusCircle />
//                 )
//               }
//               className="rounded-lg px-6 py-3 shadow-sm"
//             >
//               {isSubmitting ? "Adding Details..." : "Add Details"}
//             </Button>
//           ) : (
//             <motion.div
//               initial={{ opacity: 0, scale: 0.9 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ duration: 0.3 }}
//             >
//               <Button
//                 onClick={handlePostSales}
//                 disabled={isPosting}
//                 variant="primary"
//                 icon={
//                   isPosting ? (
//                     <FaSpinner className="animate-spin" />
//                   ) : (
//                     <FaPaperPlane />
//                   )
//                 }
//                 className="rounded-lg px-6 py-3 shadow-sm"
//               >
//                 {isPosting ? "Posting..." : "Post to SAP"}
//               </Button>
//             </motion.div>
//           )}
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
//                 <tr key={`${row.productId}-${row.lineNumber}-${index}`} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
//                   <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
//                     {row.lineNumber}
//                   </td>
//                   <td className="px-6 py-4">{row.productId ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.productDescription ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.lotNumber === 'NULL' ? '' : row.lotNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.orderNumber === 'NULL' ? '' : row.orderNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.customerOrderNumber === 'NULL' ? '' : row.customerOrderNumber ?? ''}</td>
//                   <td className="px-6 py-4">{row.uom ?? 'N/A'}</td>
//                   <td className="px-6 py-4">{row.quantityPerPack !== null && row.quantityPerPack !== 0 ? row.quantityPerPack.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4">{row.numberOfPacks !== null && row.numberOfPacks !== 0 ? row.numberOfPacks.toFixed(3) : ''}</td>
//                   <td className="px-6 py-4 font-semibold">{row.total?.toFixed(3) ?? 'N/A'}</td>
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

interface SalesDetailsTableRow {
  productId: string | null;
  productDescription: string | null;
  lotNumber: string | "NULL" | null;
  orderNumber: string | "NULL" | null;
  customerOrderNumber: string | "NULL" | null;
  lineNumber: number;
  uom: string | null;
  quantityPerPack: number | null;
  numberOfPacks: number | null;
  total: number | null;
  isAdditionalItem: boolean;
}

// Confirmation Modal Component
const ConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}> = ({ isOpen, onClose, onConfirm, isLoading }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 bg-opacity-50 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: -50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 max-w-sm w-full border border-gray-200 dark:border-gray-700 text-center"
      >
        <FaQuestionCircle className="text-6xl text-blue-500 dark:text-blue-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Confirm Save Details</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Are you sure you want to save these delivery details? This action is permanent.
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={onClose} variant="outline" disabled={isLoading}>
            No, Cancel
          </Button>
          <Button onClick={onConfirm} variant="primary" disabled={isLoading}>
            {isLoading ? <FaSpinner className="animate-spin mr-2" /> : 'Yes, Save'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};


const CreateSalesDetailsForm: React.FC<CreateSalesDetailsFormProps> = ({
  salesHeaderID,
  onSalesDetailsAdded,
}) => {
  const { token } = useUserAuth();
  const { selectedPickslipData } = useSalesModuleContext();

  const authHeader = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
    }),
    [token]
  );

  // State for the required additional items
  const [additionalItems, setAdditionalItems] = useState<any[]>([]);
  // NEW: State for the optional additional items
  const [optionalAdditionalItems, setOptionalAdditionalItems] = useState<
    OptionalAdditionalItem[]
  >([]);
  // NEW: State to track if an optional item has been added
  const [hasOptionalItemAdded, setHasOptionalItemAdded] = useState<boolean>(false);

  // State for loading and submission status
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isFetchingOptional, setIsFetchingOptional] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // State to control the visibility of the "Post to SAP BYD" button
  const [showPostButton, setShowPostButton] = useState<boolean>(false);
  const [isPosting, setIsPosting] = useState<boolean>(false);

  // NEW: State for the confirmation modal
  const [showConfirmationModal, setShowConfirmationModal] = useState<boolean>(false);


  // Effect to fetch the required additional items on component mount
  useEffect(() => {
    const fetchAdditionalItems = async () => {
      if (!token) {
        setIsLoading(false);
        setError(
          "Authentication token is missing. Cannot fetch additional items."
        );
        toast.error("Please log in to fetch sales details.", {
          duration: 5000,
        });
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const response = await getAdditionalItems(authHeader);
        if (response.isSuccess && response.jToken?.Data) {
          setAdditionalItems(response.jToken.Data);
        } else {
          const errorMessage =
            response.errorMessage?.join(", ") ||
            response.message ||
            "Failed to fetch additional items.";
          setError(errorMessage);
          toast.error(`Error fetching additional items: ${errorMessage}`, {
            duration: 5000,
          });
        }
      } catch (err: any) {
        const errMsg =
          err.response?.data?.message ||
          err.message ||
          "An unexpected error occurred.";
        setError(`Error: ${errMsg}`);
        toast.error(`Error fetching additional items: ${errMsg}`, {
          duration: 5000,
        });
        console.error("Error fetching additional items:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdditionalItems();
  }, [token, authHeader]);

  /**
   * Generates the table data by combining the main product, required additional items,
   * and any optional additional items.
   */
  const generateTableData = useCallback((): SalesDetailsTableRow[] => {
    if (!selectedPickslipData) return [];

    const tableRows: SalesDetailsTableRow[] = [];
    let currentLineNo = 10;

    const numberOfPacksForCalc = selectedPickslipData.NumberOfPacks ?? 0;
    const quantityPerPalletForCalc =
      selectedPickslipData.QuantityPerPallet ?? 0;

    // 1. Add the main product
    tableRows.push({
      productId: selectedPickslipData.ProductID ?? null,
      productDescription: selectedPickslipData.ProductDescription ?? null,
      lotNumber: selectedPickslipData.LotNumber || "NULL",
      orderNumber: selectedPickslipData.OrderNumber || "NULL",
      customerOrderNumber: "NULL",
      lineNumber: currentLineNo,
      uom: selectedPickslipData.UOM ?? null,
      quantityPerPack: quantityPerPalletForCalc,
      numberOfPacks: numberOfPacksForCalc,
      total: parseFloat(
        (quantityPerPalletForCalc * numberOfPacksForCalc).toFixed(3)
      ),
      isAdditionalItem: false,
    });
    currentLineNo += 10;

    // 2. Add the required additional items
    additionalItems.forEach((item, index) => {
      const isThirdItem = index === 2; // Business logic from original code
      tableRows.push({
        productId: item.ProductId ?? null,
        productDescription: item.ProductDescription ?? null,
        lotNumber: "NULL",
        orderNumber: "NULL",
        customerOrderNumber: "NULL",
        lineNumber: currentLineNo,
        uom: item.UOM ?? null,
        quantityPerPack: null,
        // The total for the third additional item is a specific calculation, others are just number of packs
        numberOfPacks: numberOfPacksForCalc,
        total: isThirdItem
          ? parseFloat((numberOfPacksForCalc * numberOfPacksForCalc).toFixed(3))
          : parseFloat(numberOfPacksForCalc.toFixed(3)),
        isAdditionalItem: true,
      });
      currentLineNo += 10;
    });

    // 3. NEW: Add the optional additional items
    optionalAdditionalItems.forEach((item) => {
      tableRows.push({
        productId: item.ProductId ?? null,
        productDescription: item.ProductDescription ?? null,
        lotNumber: "NULL",
        orderNumber: "NULL",
        customerOrderNumber: "NULL",
        lineNumber: currentLineNo,
        uom: item.UOM ?? null,
        quantityPerPack: null,
        // As requested, the total and numberOfPacks for the optional item are now
        // set to the main product's numberOfPacks.
        numberOfPacks: numberOfPacksForCalc,
        total: parseFloat(numberOfPacksForCalc.toFixed(3)),
        isAdditionalItem: true,
      });
      currentLineNo += 10;
    });

    return tableRows;
  }, [additionalItems, optionalAdditionalItems, selectedPickslipData]);

  // Hook to get the table data, ensuring it updates when dependencies change
  const salesDetailsTableData = useMemo(
    () => generateTableData(),
    [generateTableData]
  );

  /**
   * NEW: Handler for the "Save Details" confirmation.
   * This is called when the user confirms the modal.
   */
  const handleConfirmSaveDetails = useCallback(async () => {
    setShowConfirmationModal(false); // Close the modal immediately

    if (!salesHeaderID || !selectedPickslipData) {
      toast.error("Delivery data missing. Cannot add details.", {
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: any[] = [
        {
          salesHeaderID: salesHeaderID,
          saleDetails: salesDetailsTableData.map((row) => ({
            lineNo: row.lineNumber,
            salesHeaderID: salesHeaderID,
            productID: row.productId ?? "",
            productDescription: row.productDescription ?? "",
            lotNumber: row.lotNumber,
            orderNumber: row.orderNumber,
            customerOrderNumber: row.customerOrderNumber,
            uom: row.uom ?? "",
            quantityPerPallet: parseFloat(
              (row.quantityPerPack ?? 0).toFixed(3)
            ),
            numberOfPacks: parseFloat((row.numberOfPacks ?? 0).toFixed(3)),
            totalQuantity: parseFloat((row.total ?? 0).toFixed(3)),
          })),
        },
      ];

      console.log("Sales Details Payload:", payload);

      const response = await addSalesDetails(payload, authHeader);

      if (response && response[0]?.isSuccess) {
        toast.success(
          response[0].message || "Delivery Details added successfully!",
          { duration: 4000 }
        );
        setShowPostButton(true);
      } else {
        const errorMessage =
          (response && response[0]?.errorMessage?.join(", ")) ||
          response[0]?.message ||
          "Failed to add Delivery Details.";
        setError(errorMessage);
        toast.error(errorMessage, { duration: 5000 });
      }
    } catch (err: any) {
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred during Delivery Details creation.";
      setError(`Error: ${errMsg}`);
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error("Error adding sales details:", err);
    } finally {
      setIsSubmitting(false);
    }
  }, [salesHeaderID, selectedPickslipData, salesDetailsTableData, authHeader]);

  /**
   * NEW: Handler for the "Add more items" button.
   * This fetches the optional additional item and adds it to the state.
   */
  const handleAddOptionalItems = useCallback(async () => {
    setIsFetchingOptional(true);
    try {
      const response = await getOptionalAdditionalItems(authHeader);
      if (response.isSuccess && response.jToken?.Data) {
        setOptionalAdditionalItems(response.jToken.Data);
        setHasOptionalItemAdded(true); // Mark as added
        toast.success("Optional item added to the list!", { duration: 3000 });
      } else {
        const errorMessage =
          response.errorMessage?.join(", ") ||
          response.message ||
          "Failed to fetch optional items.";
        toast.error(`Error fetching optional items: ${errorMessage}`, {
          duration: 5000,
        });
      }
    } catch (err: any) {
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred.";
      toast.error(`Error fetching optional items: ${errMsg}`, {
        duration: 5000,
      });
      console.error("Error fetching optional items:", err);
    } finally {
      setIsFetchingOptional(false);
    }
  }, [authHeader]);

  /**
   * NEW: Handler for the "Remove item" button.
   * This removes the optional item from the state.
   */
  const handleRemoveOptionalItems = useCallback(() => {
    setOptionalAdditionalItems([]);
    setHasOptionalItemAdded(false);
    toast.success("Optional item removed from the table.", { duration: 3000 });
  }, []);

  // Handler for the new "Post to SAP BYD" button
  const handlePostSales = useCallback(async () => {
    setIsPosting(true);
    try {
      if (!salesHeaderID) {
        throw new Error("Cannot post sales.");
      }
      const response = await postSales([salesHeaderID], authHeader);
      if (response.status) {
        toast.success(
          response.message || "Delivery posted to SAP successfully!"
        );
        // Reset the form for a new sales detail creation
        setShowPostButton(false);
        setOptionalAdditionalItems([]);
        setHasOptionalItemAdded(false);
        onSalesDetailsAdded();
      } else {
        const errMsg = response.message || "Failed to post sales to SAP BYD.";
        toast.error(errMsg);
      }
    } catch (err: any) {
      const errMsg =
        err.message || "An unexpected error occurred during posting.";
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error("Error posting sales:", err);
    } finally {
      setIsPosting(false);
    }
  }, [salesHeaderID, authHeader, onSalesDetailsAdded]);

  if (isLoading) {
    return <Loader message="Fetching additional items..." />;
  }

  if (error) {
    return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
        <h2 className="text-2xl font-bold mb-4">
          Error Loading Delivery Details
        </h2>
        <p className="mb-4">{error}</p>
        <p>Please try again or contact support.</p>
      </div>
    );
  }

  if (!selectedPickslipData) {
    return (
      <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
        <h2 className="text-2xl font-bold mb-4">Pickslip Data Missing</h2>
        <p>
          Please go back and find a Pickslip first to proceed with sales
          details.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700 relative"
    >
      <div className="flex items-center justify-center mb-8">
        <FaBoxes className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
          Add Delivery Details
        </h1>
      </div>

      {/* Pickslip Details Card */}
      <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-inner border border-gray-100 dark:border-gray-600">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <FaTruckLoading className="mr-2 text-xl" /> Pickslip
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
          <div>
            <p>
              <span className="font-medium">Pickslip Number:</span>{" "}
              <span className="font-mono text-blue-700 dark:text-blue-300">
                {selectedPickslipData.PickslipNumber}
              </span>
            </p>
            <p>
              <span className="font-medium">Product ID:</span>{" "}
              {selectedPickslipData.ProductID ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Product Description:</span>{" "}
              {selectedPickslipData.ProductDescription ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Quantity:</span>{" "}
              {selectedPickslipData.Quantity?.toFixed(3) ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">UOM:</span>{" "}
              {selectedPickslipData.UOM ?? "N/A"}
            </p>
          </div>
          <div>
            <p>
              <span className="font-medium">Quantity Per Pallet:</span>{" "}
              {selectedPickslipData.QuantityPerPallet?.toFixed(3) ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Number of Packs:</span>{" "}
              {selectedPickslipData.NumberOfPacks ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Location:</span>{" "}
              {selectedPickslipData.Location ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Load Number:</span>{" "}
              {selectedPickslipData.LoadNumber ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Carrier:</span>{" "}
              {selectedPickslipData.Carrier ?? "N/A"}
            </p>
          </div>
        </div>
      </div>

      {/* Sales Details Table */}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <div className="flex justify-end items-center gap-4 mb-4 px-4 py-2">
          {/* Add/Remove Optional Items Button */}
          {hasOptionalItemAdded ? (
            <Button
              onClick={handleRemoveOptionalItems}
              disabled={isFetchingOptional || showPostButton}
              variant="outline"
              icon={isFetchingOptional ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
              className="rounded-lg px-6 py-3 bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Remove item
            </Button>
          ) : (
            <Button
              onClick={handleAddOptionalItems}
              disabled={isFetchingOptional || showPostButton}
              variant="outline"
              icon={isFetchingOptional ? <FaSpinner className="animate-spin" /> : <FaPlus />}
              className="rounded-lg px-6 py-3 bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add more items
            </Button>
          )}

          {/* Conditional rendering for the "Save Details" and "Post" buttons */}
          {!showPostButton ? (
            <Button
              onClick={() => setShowConfirmationModal(true)} // Open modal on click
              disabled={isSubmitting || salesDetailsTableData.length === 0}
              variant="primary"
              icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />}
              className="rounded-lg px-6 py-3 shadow-sm"
            >
              Save Details
            </Button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                onClick={handlePostSales}
                disabled={isPosting}
                variant="primary"
                icon={isPosting ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                className="rounded-lg px-6 py-3 shadow-sm"
              >
                {isPosting ? "Posting..." : "Post to SAP"}
              </Button>
            </motion.div>
          )}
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
                  <td className="px-6 py-4">{row.productId ?? 'N/A'}</td>
                  <td className="px-6 py-4">{row.productDescription ?? 'N/A'}</td>
                  <td className="px-6 py-4">{row.lotNumber === 'NULL' ? '' : row.lotNumber ?? ''}</td>
                  <td className="px-6 py-4">{row.orderNumber === 'NULL' ? '' : row.orderNumber ?? ''}</td>
                  <td className="px-6 py-4">{row.customerOrderNumber === 'NULL' ? '' : row.customerOrderNumber ?? ''}</td>
                  <td className="px-6 py-4">{row.uom ?? 'N/A'}</td>
                  <td className="px-6 py-4">{row.quantityPerPack !== null && row.quantityPerPack !== 0 ? row.quantityPerPack.toFixed(3) : ''}</td>
                  <td className="px-6 py-4">{row.numberOfPacks !== null && row.numberOfPacks !== 0 ? row.numberOfPacks.toFixed(3) : ''}</td>
                  <td className="px-6 py-4 font-semibold">{row.total?.toFixed(3) ?? 'N/A'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <AnimatePresence>
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmSaveDetails}
          isLoading={isSubmitting}
        />
      </AnimatePresence>
    </motion.div>
  );
};
export default CreateSalesDetailsForm;
