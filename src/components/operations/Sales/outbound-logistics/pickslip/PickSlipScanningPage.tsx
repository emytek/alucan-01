import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast, Toaster } from 'sonner';
import { AnimatePresence, motion } from "framer-motion";
import { FaBarcode, FaTimesCircle, FaPlus, FaCamera, FaSpinner, FaSave, FaInfoCircle, FaKeyboard, FaDownload, FaTrash } from 'react-icons/fa';
import { usePickslipContext } from '../../../../../context/sales/PickSlipContext';
import { useProductContext } from '../../../../../context/production/ProductContext';
import { useUserAuth } from '../../../../../context/auth/AuthContext';
import { addPickslipDetails } from '../../../../../api/sales/pickslip';
import Loader from '../../../../ui/loader/NxtLoader';
import Card from '../../../../common/Card';
import Button from '../../../../ui/button/SalesBtn';
import LiveBarcodeScannerUI from './LiveBarcodeScanner';
import { getProductionDetailsByIdentifiedStock, ProductionDetailItem } from '../../../../../api/production/production';
import SubInput from '../../../../form/input/SubInput';

// Define structure for a scanned item to display in the list
// interface ScannedItem {
//   lineNo: number;
//   productID: string;
//   identifiedStockID: string; // The barcode
//   quantity: number; // Quantity for this specific line item (8.169)
//   uom: 'EA' | 'TH';
//   timestamp: string; // For display
//   productionDetails: ProductionDetailItem;
// }

// const PickslipScanningPage: React.FC = () => {
//   const { selectedPickslipId, clearSelectedPickslipId } = usePickslipContext();
//   const { selectedProductId, numberOfPacks, clearSelectedProductId, clearNumberOfPacks } = useProductContext();
//   const { token } = useUserAuth();

//   const authHeader = { Authorization: token ? `Bearer ${token}` : '' };

//   const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
//   const [currentTotalScannedQuantity, setCurrentTotalScannedQuantity] = useState<number>(0);
//   const [isScanningActive, setIsScanningActive] = useState(false); // Controls the camera scanner activation
//   const [showWarningModal, setShowWarningModal] = useState(false);
//   const [warningMessage, setWarningMessage] = useState('');
//   const [isSubmittingDetails, setIsSubmittingDetails] = useState(false);
//   const [isBarcodeValidating, setIsBarcodeValidating] = useState(false); // Global loader for any barcode validation
//   const [currentScannedProductionDetails, setCurrentScannedProductionDetails] = useState<ProductionDetailItem | null>(null);
//   const [manualBarcodeInput, setManualBarcodeInput] = useState<string>(''); // State for manual input field

//   const BASE_QUANTITY_PER_SCAN = 8.169;
//   const UOM_STATIC = 'TH';

//   const [initialLoading, setInitialLoading] = useState(true);
  
//   // Refs for audio feedback
//   const successAudioRef = useRef<HTMLAudioElement | null>(null);
//   const errorAudioRef = useRef<HTMLAudioElement | null>(null);

//   const missingDataToastShownRef = useRef(false);

//   // Initialize audio elements on component mount
//   useEffect(() => {
//     successAudioRef.current = new Audio('/sounds/success_beep.mp3');
//     errorAudioRef.current = new Audio('/sounds/error_beep.mp3');
//     successAudioRef.current.onerror = () => successAudioRef.current = new Audio('data:audio/wav;base64,UklGRl9vT1NXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAJgEBAAAA');
//     errorAudioRef.current.onerror = () => errorAudioRef.current = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAACoBAAA=');
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setInitialLoading(false);
//     }, 2000);
//     return () => clearTimeout(timer);
//   }, []);

//   useEffect(() => { // <--- ADDED THIS ENTIRE useEffect BLOCK
//     const isPickslipDataMissing = !selectedPickslipId || !selectedProductId || numberOfPacks === null;
  
//     if (isPickslipDataMissing) {
//       // Only show toast if it hasn't been shown for this specific condition
//       if (!missingDataToastShownRef.current) {
//         toast.info('Pickslip setup incomplete. Please create a new pickslip to start scanning.', {
//           duration: 90000, // Make it very long or indefinite until dismissed by user action
//           id: 'missing-pickslip-data-toast', // Use an ID to prevent duplicates
//           // Optional: Add a close button if you want it to be dismissible by user
//           // action: {
//           //   label: 'Dismiss',
//           //   onClick: () => toast.dismiss('missing-pickslip-data-toast'),
//           // },
//         });
//         missingDataToastShownRef.current = true; // Mark as shown
//       }
//       // Automatically clear context to prepare for new setup
//       clearSelectedPickslipId();
//       clearSelectedProductId();
//       clearNumberOfPacks();
//       // Also ensure camera is off if data is missing
//       setIsScanningActive(false);
//     } else {
//       // If data is now present, dismiss the toast and reset the ref
//       toast.dismiss('missing-pickslip-data-toast');
//       missingDataToastShownRef.current = false;
//     }
//   }, [selectedPickslipId, selectedProductId, numberOfPacks, clearSelectedPickslipId, clearSelectedProductId, clearNumberOfPacks]);

//   // Shared function for barcode validation and adding to list
//   const handleBarcodeValidationAndAddition = useCallback(async (code: string) => {
//     if (!code) {
//       setWarningMessage('Barcode cannot be empty.');
//       setShowWarningModal(true);
//       errorAudioRef.current?.play();
//       return;
//     }

//     setIsBarcodeValidating(true);
//     setCurrentScannedProductionDetails(null);

//     if (!selectedProductId || numberOfPacks === null || selectedPickslipId === null) {
//       setWarningMessage('Missing pickslip setup data (Product ID, Number of Packs, or Pickslip Header ID). Please restart the process.');
//       setShowWarningModal(true);
//       errorAudioRef.current?.play();
//       setIsBarcodeValidating(false);
//       return;
//     }

//     if (scannedItems.length >= numberOfPacks) {
//       setWarningMessage(`You have already scanned the maximum allowed number of packs (${numberOfPacks}).`);
//       setShowWarningModal(true);
//       errorAudioRef.current?.play();
//       setIsBarcodeValidating(false);
//       return;
//     }

//     try {
//       const productionResponse = await getProductionDetailsByIdentifiedStock(code, authHeader);

//       if (!productionResponse.status || productionResponse.data.length === 0) {
//         setWarningMessage(`Scanned barcode "${code}" does not exist in the system or no details found.`);
//         setShowWarningModal(true);
//         errorAudioRef.current?.play();
//         return;
//       }

//       const fetchedProductionDetail = productionResponse.data[0];

//       if (fetchedProductionDetail.SAPProductID !== selectedProductId) {
//         setWarningMessage(`Scanned product ID "${fetchedProductionDetail.SAPProductID}" does not match the selected product ID for this pickslip "${selectedProductId}".`);
//         setShowWarningModal(true);
//         errorAudioRef.current?.play();
//         return;
//       }

//       if (scannedItems.some(item => item.identifiedStockID === code)) {
//         setWarningMessage(`Barcode "${code}" has already been scanned in this session. Duplicate scans are not allowed.`);
//         setShowWarningModal(true);
//         errorAudioRef.current?.play();
//         return;
//       }

//       setCurrentScannedProductionDetails(fetchedProductionDetail);

//       const newScannedItem: ScannedItem = {
//         lineNo: (scannedItems.length + 1) * 10,
//         productID: selectedProductId,
//         identifiedStockID: code,
//         quantity: BASE_QUANTITY_PER_SCAN,
//         uom: UOM_STATIC,
//         timestamp: new Date().toLocaleString(),
//         productionDetails: fetchedProductionDetail,
//       };

//       setScannedItems((prevItems) => {
//         const updatedItems = [...prevItems, newScannedItem];
//         setCurrentTotalScannedQuantity(parseFloat((updatedItems.length * BASE_QUANTITY_PER_SCAN).toFixed(3)));
//         return updatedItems;
//       });

//       toast.success(`Barcode "${code}" validated and added. (${scannedItems.length + 1} of ${numberOfPacks})`, { duration: 2000 });
//       successAudioRef.current?.play();
//       if (navigator.vibrate) {
//         navigator.vibrate(100);
//       }

//     } catch (error: any) {
//       const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred during barcode validation.';
//       setWarningMessage(`Validation Error: ${errMsg}`);
//       setShowWarningModal(true);
//       errorAudioRef.current?.play();
//       console.error('Barcode validation error:', error);
//     } finally {
//       setIsBarcodeValidating(false);
//       setManualBarcodeInput('');
//     }
//   }, [selectedProductId, numberOfPacks, selectedPickslipId, scannedItems, authHeader]);

//   // Handler for camera scans
//   const handleCameraScan = useCallback(async (code: string) => {
//     setIsScanningActive(false);
//     await handleBarcodeValidationAndAddition(code);
//   }, [handleBarcodeValidationAndAddition]);

//   // Handler for manual/handheld input
//   const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setManualBarcodeInput(e.target.value);
//   };

//   const handleManualInputKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === 'Enter' && manualBarcodeInput.trim() !== '') {
//       e.preventDefault();
//       if (isScanningActive) {
//         setIsScanningActive(false);
//       }
//       await handleBarcodeValidationAndAddition(manualBarcodeInput.trim());
//     }
//   };

//   const handleAddDetails = async () => {
//     if (!selectedPickslipId) {
//       toast.error('Pickslip Header ID is missing. Cannot add details.');
//       errorAudioRef.current?.play();
//       return;
//     }
//     if (scannedItems.length === 0) {
//       toast.error('No items scanned to add details.');
//       errorAudioRef.current?.play();
//       return;
//     }
//     if (numberOfPacks !== null && scannedItems.length !== numberOfPacks) {
//       setWarningMessage(`You must scan exactly ${numberOfPacks} items to complete the pickslip. Currently scanned: ${scannedItems.length}.`);
//       setShowWarningModal(true);
//       errorAudioRef.current?.play();
//       return;
//     }

//     setIsSubmittingDetails(true);
//     try {
//       const payload = [{
//         pickslipHeaderID: selectedPickslipId,
//         pickslipDetails: scannedItems.map(item => ({
//           pickslipHeaderID: selectedPickslipId,
//           lineNo: item.lineNo,
//           productID: item.productID,
//           identifiedStockID: item.identifiedStockID,
//           quantity: item.quantity,
//           uom: item.uom,
//         })),
//       }];

//       console.log('Add Pickslip Details Payload:', payload);

//       const response = await addPickslipDetails(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(response[0].message || 'Pickslip details added successfully!', { duration: 3000 });
//         successAudioRef.current?.play();
//         if (navigator.vibrate) {
//           navigator.vibrate(100);
//         }
//         clearSelectedPickslipId();
//         clearSelectedProductId();
//         clearNumberOfPacks();
//         setScannedItems([]);
//         setCurrentTotalScannedQuantity(0);
//         setIsScanningActive(false);
//         setCurrentScannedProductionDetails(null);
//       } else {
//         const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to add pickslip details.';
//         toast.error(errorMessage, { duration: 5000 });
//         errorAudioRef.current?.play();
//       }
//     } catch (error: any) {
//       const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred.';
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       errorAudioRef.current?.play();
//       console.error('Error adding pickslip details:', error);
//     } finally {
//       setIsSubmittingDetails(false);
//     }
//   };

//   // Function to reset the scanner and scanned items
//   const resetPickslipScanning = useCallback(() => {
//     clearSelectedPickslipId();
//     clearSelectedProductId();
//     clearNumberOfPacks();
//     setScannedItems([]);
//     setCurrentTotalScannedQuantity(0);
//     setIsScanningActive(false); // Ensure camera is off on reset
//     setCurrentScannedProductionDetails(null);
//     setManualBarcodeInput('');
//     toast.info("Pickslip scanning reset.", { duration: 1500 });
//   }, [clearSelectedPickslipId, clearSelectedProductId, clearNumberOfPacks]);

//   // Function to export scanned items to CSV
//   const exportToCSV = useCallback(() => {
//     if (scannedItems.length === 0) {
//       toast.error("No items to export.", { duration: 2000 });
//       return;
//     }

//     const headers = ["Line No", "Product ID", "Identified Stock ID", "Quantity", "UOM", "Timestamp", "SAP Product Description", "Is Posted"];
//     const csvContent = [
//       headers.join(","),
//       ...scannedItems.map(item => 
//         `${item.lineNo},${item.productID},${item.identifiedStockID},${item.quantity.toFixed(3)},${item.uom},"${item.timestamp}","${item.productionDetails?.SAPProductDescription || 'N/A'}",${item.productionDetails?.IsPosted ? 'Yes' : 'No'}`
//       )
//     ].join("\n");

//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.setAttribute('href', url);
//     link.setAttribute('download', `pickslip_${selectedPickslipId}_scans_${new Date().toISOString().slice(0,10)}.csv`);
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     URL.revokeObjectURL(url); // Clean up
//     toast.success("Scanned items exported to CSV!", { duration: 2000 });
//   }, [scannedItems, selectedPickslipId]);


//   if (initialLoading) {
//     return <Loader message="Preparing Scanner..." />;
//   }

//   // if (!selectedPickslipId || !selectedProductId || numberOfPacks === null) {
//   //   return (
//   //     <Card className="max-w-2xl mx-auto p-6 text-center text-blue-600 dark:text-blue-400 border-l-4 border-blue-500 dark:border-blue-600"> {/* Changed border color */}
//   //       <FaInfoCircle className="text-6xl mx-auto mb-4 text-blue-500" /> {/* Changed icon and icon color */}
//   //       <h2 className="text-2xl font-bold mb-3">Pickslip Setup Required</h2> {/* Changed heading text */}
//   //       <p>Please navigate to "Create New Pickslip" to begin the scanning process.</p> {/* Changed paragraph text */}
//   //       <Button onClick={() => {
//   //         clearSelectedPickslipId();
//   //         clearSelectedProductId();
//   //         clearNumberOfPacks();
//   //       }} className="mt-4">
//   //         Go Back
//   //       </Button>
//   //     </Card>
//   //   );
//   // }
//   const isPickslipDataReady = selectedPickslipId && selectedProductId && numberOfPacks !== null;

//   // const scansRemaining = numberOfPacks - scannedItems.length;
//   // const canActivateCameraScan = !isBarcodeValidating && !isScanningActive && scannedItems.length < numberOfPacks;
//   // const isAddDetailsButtonEnabled = scannedItems.length === numberOfPacks && !isSubmittingDetails;
//   // const showAddDetailsButton = scannedItems.length === numberOfPacks;

//   const scansRemaining = (numberOfPacks ?? 0) - scannedItems.length; // <--- CHANGE IS HERE
//   const canActivateCameraScan = !isBarcodeValidating && !isScanningActive && (numberOfPacks === null || scannedItems.length < numberOfPacks);
//   const isAddDetailsButtonEnabled = numberOfPacks !== null && scannedItems.length === numberOfPacks && !isSubmittingDetails;
//   const showAddDetailsButton = numberOfPacks !== null && scannedItems.length === numberOfPacks;

//   return (
//     <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 transition-colors duration-200">
//       <h1 className="text-3xl font-bold mb-8 text-center text-blue-700 dark:text-blue-400">Pickslip Scanning</h1>

//       <div className="flex justify-end mb-4 space-x-2">
//         <AnimatePresence>
//           {scannedItems.length > 0 && (
//             <motion.div
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: 20 }}
//               transition={{ duration: 0.2 }}
//             >
//               <Button
//                 onClick={exportToCSV}
//                 variant="secondary"
//                 icon={<FaDownload className="mr-1" />}
//               >
//                 Export CSV
//               </Button>
//             </motion.div>
//           )}
//           {showAddDetailsButton && (
//             <motion.div
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: 20 }}
//               transition={{ duration: 0.2 }}
//             >
//               <Button
//                 onClick={handleAddDetails}
//                 disabled={!isAddDetailsButtonEnabled}
//                 variant="primary"
//                 icon={isSubmittingDetails ? <FaSpinner className="animate-spin" /> : <FaSave />}
//               >
//                 {isSubmittingDetails ? 'Adding Details...' : 'Add Details'}
//               </Button>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>

//       {isPickslipDataReady ? (
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Left Column: Scanner Section (Moved to top) */}
//         <div className="space-y-6">
//           <Card className="p-6">
//             <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
//               <FaCamera className="mr-2 text-purple-500" /> Barcode Scanner
//             </h3>
//             {/* Conditional rendering of the camera display area */}
//             <AnimatePresence mode="wait">
//               {isScanningActive && ( // Only render if camera is active
//                 <motion.div
//                   key="camera-active"
//                   initial={{ opacity: 0, height: 0 }}
//                   animate={{ opacity: 1, height: 'auto' }}
//                   exit={{ opacity: 0, height: 0 }}
//                   transition={{ duration: 0.3 }}
//                   className="relative aspect-video rounded-md overflow-hidden shadow-md mb-4 bg-gray-100 dark:bg-gray-900 flex items-center justify-center"
//                 >
//                   {/* Loader for barcode validation */}
//                   {isBarcodeValidating && (
//                     <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-500/80 dark:bg-gray-900/80">
//                       <Loader message="Validating Barcode..." fullScreen={false} />
//                     </div>
//                   )}
//                   {/* LiveBarcodeScannerUI only renders if currentCameraId is available internally */}
//                   <LiveBarcodeScannerUI
//                     onScan={handleCameraScan}
//                     scanActive={isScanningActive}
//                     onError={(err) => toast.error(`Scanner Error: ${err instanceof Error ? err.message : String(err)}`, { duration: 5000 })}
//                   />
//                   {/* Visual Feedback: Scan Line & Overlays */}
//                   <>
//                     <div className="absolute inset-0 bg-black opacity-10 rounded-md" />
//                     <div className="absolute top-1/2 left-1/2 w-full h-1 bg-blue-500 animate-scan-line" /> {/* Animated Scan Line */}
//                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 border-2 border-dashed border-blue-300 rounded-md" />
//                     <p className="absolute bottom-4 left-4 text-white text-sm bg-blue-800 bg-opacity-50 rounded-md py-1 px-2 z-10">
//                       Point camera at barcode
//                     </p>
//                   </>
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <div className="flex justify-center mt-4 space-x-2">
//               <Button
//                 onClick={() => setIsScanningActive(true)}
//                 disabled={!canActivateCameraScan}
//                 variant="secondary"
//                 className="w-1/2"
//               >
//                 <FaBarcode className="mr-2" /> Start Camera Scan
//               </Button>
//               <Button
//                 onClick={() => setIsScanningActive(false)}
//                 disabled={!isScanningActive}
//                 variant="secondary"
//                 className="w-1/2"
//               >
//                 <FaTimesCircle className="mr-2" /> Stop Camera Scan
//               </Button>
//             </div>

//             {/* Manual/Handheld Barcode Input Field */}
//             <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
//               <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white flex items-center">
//                 <FaKeyboard className="mr-2 text-blue-500" /> Manual/Handheld Scan
//               </h4>
//               <SubInput
//                 label="Enter Barcode"
//                 type="text"
//                 value={manualBarcodeInput}
//                 onChange={handleManualInputChange}
//                 onKeyDown={handleManualInputKeyDown}
//                 placeholder="Scan or type barcode and press Enter"
//                 error={isBarcodeValidating ? "Validating..." : undefined}
//                 disabled={isBarcodeValidating}
//                 className="w-full"
//               />
//               <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
//                 For handheld scanners, place cursor here and scan.
//               </p>
//             </div>
//           </Card>

//           {/* Current Pickslip Details Card (Now below scanner) */}
//           <Card className="p-6">
//             <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
//               <FaBarcode className="mr-2 text-blue-500" /> Current Pickslip Details
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">Pickslip Header ID:</span>
//                 <span className="font-medium text-gray-900 dark:text-white break-all">{selectedPickslipId}</span>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">Product ID:</span>
//                 <span className="font-medium text-gray-900 dark:text-white">{selectedProductId}</span>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">Number of Packs (Target):</span>
//                 <span className="font-medium text-gray-900 dark:text-white">{numberOfPacks}</span>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">Quantity Per Scan:</span>
//                 <span className="font-medium text-gray-900 dark:text-white">{BASE_QUANTITY_PER_SCAN}</span>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">UOM:</span>
//                 <span className="font-medium text-gray-900 dark:text-white">{UOM_STATIC}</span>
//               </div>
//               <div className="flex flex-col">
//                 <span className="text-gray-500 dark:text-gray-400">Total Scanned Quantity:</span>
//                 <span className="font-bold text-lg text-blue-600 dark:text-blue-400">{currentTotalScannedQuantity.toFixed(3)}</span>
//               </div>
//             </div>
//             <div className="mt-6 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700">
//               <p className="text-blue-700 dark:text-blue-200 font-medium text-center">
//                 Scanned: <span className="font-bold">{scannedItems.length}</span> / {numberOfPacks} packs.
//                 (<span className="font-bold">{scansRemaining}</span> remaining)
//               </p>
//             </div>
//           </Card>

//           {/* New Card: Scanned Product Details (Last validated barcode) */}
//           <AnimatePresence mode="wait">
//             {currentScannedProductionDetails && (
//               <motion.div
//                 key={currentScannedProductionDetails.IdentifiedStockID}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -20 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 <Card className="p-6 border-l-4 border-green-500 dark:border-green-600">
//                   <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
//                     <FaInfoCircle className="mr-2 text-green-500" /> Last Scanned Product Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">Identified Stock ID:</span>
//                       <span className="font-medium text-gray-900 dark:text-white break-all">{currentScannedProductionDetails.IdentifiedStockID}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">Production Date:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{new Date(currentScannedProductionDetails.ProductionDate).toLocaleDateString()}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">SAP Product ID:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.SAPProductID}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">SAP Product Description:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.SAPProductDescription}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">Is Posted:</span>
//                       <span className={`font-medium ${currentScannedProductionDetails.IsPosted ? 'text-green-600' : 'text-red-600'}`}>
//                         {currentScannedProductionDetails.IsPosted ? 'Yes' : 'No'}
//                       </span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">Completed Quantity:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.CompletedQuantity.toFixed(2)}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">UoM Quantity Per Pallet:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.UoMQuantityPallet.toFixed(2)}</span>
//                     </div>
//                     <div className="flex flex-col">
//                       <span className="text-gray-500 dark:text-gray-400">Quantity Unit Code:</span>
//                       <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.QuantityUnitCode || 'N/A'}</span>
//                     </div>
//                   </div>
//                 </Card>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Right Column: Scanned Items List */}
//         <Card className="p-6">
//           <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
//             <FaPlus className="mr-2 text-green-500" /> Scanned Items List ({scannedItems.length})
//           </h3>
//           {scannedItems.length === 0 ? (
//             <div className="text-center text-gray-500 dark:text-gray-400 py-10">
//               <p>No items scanned yet.</p>
//               <p className="text-sm mt-2">Start scanning barcodes or enter manually.</p>
//             </div>
//           ) : (
//             <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
//               <AnimatePresence>
//                 {scannedItems.map((item, index) => (
//                   <motion.div
//                     key={item.identifiedStockID + item.lineNo}
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, x: 50 }} // Slide out on removal
//                     transition={{ duration: 0.3, delay: index * 0.05 }}
//                     className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 flex flex-col sm:flex-row sm:justify-between sm:items-center"
//                   >
//                     <div className="flex-grow">
//                       <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
//                         Line No: {item.lineNo}
//                       </p>
//                       {/* <p className="text-gray-800 dark:text-gray-100">
//                         Product ID: <span className="font-medium">{item.productID}</span>
//                       </p> */}
//                       <p className="text-gray-600 dark:text-gray-300 text-sm">
//                         Batch No: <span className="font-mono break-all">{item.identifiedStockID}</span>
//                       </p>
//                     </div>
//                     <div className="mt-2 sm:mt-0 sm:text-right">
//                       <p className="text-gray-800 dark:text-gray-100">
//                         Quantity: <span className="font-bold">{item.quantity.toFixed(3)} {item.uom}</span>
//                       </p>
//                       <p className="text-gray-500 dark:text-gray-400 text-xs">
//                         Scanned At: {item.timestamp}
//                       </p>
//                       {item.productionDetails && (
//                         <div className="mt-1 text-xs text-gray-400 dark:text-gray-500">
//                           <p>Prod. Desc: {item.productionDetails.SAPProductDescription}</p>
//                           {/* <p>Posted: {item.productionDetails.IsPosted ? 'Yes' : 'No'}</p> */}
//                         </div>
//                       )}
//                     </div>
//                   </motion.div>
//                 ))}
//               </AnimatePresence>
//             </div>
//           )}
//           {scannedItems.length > 0 && (
//             <div className="mt-4 text-center">
//               <Button
//                 onClick={() => setScannedItems([])}
//                 variant="outline"
//                 size="sm"
//                 className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/30"
//                 icon={<FaTrash className="mr-1" />}
//               >
//                 Clear All Scanned Items
//               </Button>
//             </div>
//           )}
//         </Card>
//       </div>
//        ) : (
//         // NEW: Render this message when pickslip data is missing
//         <div className="max-w-2xl mx-auto p-6 text-center text-gray-600 dark:text-gray-300"> {/* <--- ADDED THIS BLOCK */}
//           <FaInfoCircle className="text-6xl mx-auto mb-4 text-blue-500" />
//           <h2 className="text-2xl font-bold mb-3">Pickslip Setup Required</h2>
//           <p>Please navigate to "Create New Pickslip" to begin the scanning process.</p>
//           {/* No "Go Back" button needed as the toast guides the user and the UI is not blocking */}
//         </div>
//       )}
      
//       <WarningModal
//         isOpen={showWarningModal}
//         onClose={() => setShowWarningModal(false)}
//         message={warningMessage}
//         timeout={5000}
//       />
//       <Toaster position="top-right" richColors />

//       {/* Custom Scrollbar Style */}
//       <style>{`
//         .custom-scrollbar::-webkit-scrollbar {
//           width: 8px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-track {
//           background: #f1f1f1;
//           border-radius: 10px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb {
//           background: #888;
//           border-radius: 10px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: #555;
//         }
//         .dark .custom-scrollbar::-webkit-scrollbar-track {
//           background: #333;
//         }
//         .dark .custom-scrollbar::-webkit-scrollbar-thumb {
//           background: #555;
//         }
//         .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: #777;
//         }

//         /* Keyframes for scan line animation */
//         @keyframes scan-line {
//           0% { top: 0%; }
//           50% { top: 100%; }
//           100% { top: 0%; }
//         }

//         .animate-scan-line {
//           animation: scan-line 2s infinite linear;
//         }
//       `}</style>
//     </div>
//   );
// };


// Define structure for a scanned item to display in the list
interface ScannedItem {
  lineNo: number;
  productID: string;
  identifiedStockID: string; // The barcode
  quantity: number; // Quantity for this specific line item (8.169)
  uom: 'EA' | 'TH';
  timestamp: string; // For display
  productionDetails: ProductionDetailItem;
}

// NEW: Define props for PickslipScanningPage
interface PickslipScanningPageProps {
  onPickslipDetailsAdded: (pickslipId: string) => void;
}

const PickslipScanningPage: React.FC<PickslipScanningPageProps> = ({ onPickslipDetailsAdded }) => { // Destructure props
  const { selectedPickslipId } = usePickslipContext(); // No longer clear it here
  const { selectedProductId, numberOfPacks, clearSelectedProductId, clearNumberOfPacks } = useProductContext();
  const { token } = useUserAuth();

  const authHeader = { Authorization: token ? `Bearer ${token}` : '' };

  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [currentTotalScannedQuantity, setCurrentTotalScannedQuantity] = useState<number>(0);
  const [isScanningActive, setIsScanningActive] = useState(false);
  const [_showWarningModal, setShowWarningModal] = useState(false);
  const [_warningMessage, setWarningMessage] = useState('');
  const [isSubmittingDetails, setIsSubmittingDetails] = useState(false);
  const [isBarcodeValidating, setIsBarcodeValidating] = useState(false);
  const [currentScannedProductionDetails, setCurrentScannedProductionDetails] = useState<ProductionDetailItem | null>(null);
  const [manualBarcodeInput, setManualBarcodeInput] = useState<string>('');

  const BASE_QUANTITY_PER_SCAN = 8.169;
  const UOM_STATIC = 'TH';

  const [initialLoading, setInitialLoading] = useState(true);
  
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);
  const missingDataToastShownRef = useRef(false);

  useEffect(() => {
    successAudioRef.current = new Audio('/sounds/success_beep.mp3');
    errorAudioRef.current = new Audio('/sounds/error_beep.mp3');
    successAudioRef.current.onerror = () => successAudioRef.current = new Audio('data:audio/wav;base64,UklGRl9vT1NXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAJgEBAAAA');
    errorAudioRef.current.onerror = () => errorAudioRef.current = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAACoBAAA=');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const isPickslipDataMissing = !selectedPickslipId || !selectedProductId || numberOfPacks === null;

    if (isPickslipDataMissing) {
      if (!missingDataToastShownRef.current) {
        // toast.info('Pickslip setup incomplete. Please create a new pickslip to start scanning.', {
        //   duration: 90000,
        //   id: 'missing-pickslip-data-toast',
        // });
        missingDataToastShownRef.current = true;
      }
      // Removed clearSelectedPickslipId() here, as it's now handled by parent's resetPickslipFlow
      clearSelectedProductId();
      clearNumberOfPacks();
      setIsScanningActive(false);
    } else {
      toast.dismiss('missing-pickslip-data-toast');
      missingDataToastShownRef.current = false;
    }
  }, [selectedPickslipId, selectedProductId, numberOfPacks, clearSelectedProductId, clearNumberOfPacks]);


  const handleBarcodeValidationAndAddition = useCallback(async (code: string) => {
    if (!code) {
      setWarningMessage('Barcode cannot be empty.');
      setShowWarningModal(true);
      errorAudioRef.current?.play();
      return;
    }

    setIsBarcodeValidating(true);
    setCurrentScannedProductionDetails(null);

    if (!selectedProductId || numberOfPacks === null || selectedPickslipId === null) {
      setWarningMessage('Missing pickslip setup data. Please complete pickslip creation before scanning.');
      setShowWarningModal(true);
      errorAudioRef.current?.play();
      setIsBarcodeValidating(false);
      return;
    }

    if (scannedItems.length >= numberOfPacks) {
      setWarningMessage(`You have already scanned the maximum allowed number of packs (${numberOfPacks}).`);
      setShowWarningModal(true);
      errorAudioRef.current?.play();
      setIsBarcodeValidating(false);
      return;
    }

    try {
      const productionResponse = await getProductionDetailsByIdentifiedStock(code, authHeader);

      if (!productionResponse.status || productionResponse.data.length === 0) {
        setWarningMessage(`Scanned barcode "${code}" does not exist in the system or no details found.`);
        setShowWarningModal(true);
        errorAudioRef.current?.play();
        return;
      }

      const fetchedProductionDetail = productionResponse.data[0];

      if (fetchedProductionDetail.SAPProductID !== selectedProductId) {
        setWarningMessage(`Scanned product ID "${fetchedProductionDetail.SAPProductID}" does not match the selected product ID for this pickslip "${selectedProductId}".`);
        setShowWarningModal(true);
        errorAudioRef.current?.play();
        return;
      }

      if (scannedItems.some(item => item.identifiedStockID === code)) {
        setWarningMessage(`Barcode "${code}" has already been scanned in this session. Duplicate scans are not allowed.`);
        setShowWarningModal(true);
        errorAudioRef.current?.play();
        return;
      }

      setCurrentScannedProductionDetails(fetchedProductionDetail);

      const newScannedItem: ScannedItem = {
        lineNo: (scannedItems.length + 1) * 10,
        productID: selectedProductId,
        identifiedStockID: code,
        quantity: BASE_QUANTITY_PER_SCAN,
        uom: UOM_STATIC,
        timestamp: new Date().toLocaleString(),
        productionDetails: fetchedProductionDetail,
      };

      setScannedItems((prevItems) => {
        const updatedItems = [...prevItems, newScannedItem];
        setCurrentTotalScannedQuantity(parseFloat((updatedItems.length * BASE_QUANTITY_PER_SCAN).toFixed(3)));
        return updatedItems;
      });

      toast.success(`Barcode "${code}" validated and added. (${scannedItems.length + 1} of ${numberOfPacks})`, { duration: 2000 });
      successAudioRef.current?.play();
      if (navigator.vibrate) {
        navigator.vibrate(100);
      }

    } catch (error: any) {
      const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred during barcode validation.';
      setWarningMessage(`Validation Error: ${errMsg}`);
      setShowWarningModal(true);
      errorAudioRef.current?.play();
      console.error('Barcode validation error:', error);
    } finally {
      setIsBarcodeValidating(false);
      setManualBarcodeInput('');
    }
  }, [selectedProductId, numberOfPacks, selectedPickslipId, scannedItems, authHeader]);

  const handleCameraScan = useCallback(async (code: string) => {
    setIsScanningActive(false);
    await handleBarcodeValidationAndAddition(code);
  }, [handleBarcodeValidationAndAddition]);

  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setManualBarcodeInput(e.target.value);
  };

  const handleManualInputKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && manualBarcodeInput.trim() !== '') {
      e.preventDefault();
      if (isScanningActive) {
        setIsScanningActive(false);
      }
      await handleBarcodeValidationAndAddition(manualBarcodeInput.trim());
    }
  };

  const handleAddDetails = async () => {
    if (!selectedPickslipId) {
      toast.error('Pickslip Header ID is missing. Cannot add details.');
      errorAudioRef.current?.play();
      return;
    }
    if (scannedItems.length === 0) {
      toast.error('No items scanned to add details.');
      errorAudioRef.current?.play();
      return;
    }
    if (numberOfPacks !== null && scannedItems.length !== numberOfPacks) {
      setWarningMessage(`You must scan exactly ${numberOfPacks} items to complete the pickslip. Currently scanned: ${scannedItems.length}.`);
      setShowWarningModal(true);
      errorAudioRef.current?.play();
      return;
    }

    setIsSubmittingDetails(true);
    try {
      const payload = [{
        pickslipHeaderID: selectedPickslipId,
        pickslipDetails: scannedItems.map(item => ({
          pickslipHeaderID: selectedPickslipId,
          lineNo: item.lineNo,
          productID: item.productID,
          identifiedStockID: item.identifiedStockID,
          quantity: item.quantity,
          uom: item.uom,
        })),
      }];

      console.log('Add Pickslip Details Payload:', payload);

      const response = await addPickslipDetails(payload, authHeader);

      if (response && response[0]?.isSuccess) {
        toast.success(response[0].message || 'Pickslip details added successfully!', { duration: 3000 });
        successAudioRef.current?.play();
        if (navigator.vibrate) {
          navigator.vibrate(100);
        }
        // IMPORTANT: DO NOT CLEAR selectedPickslipId here. It's needed for the next stage.
        clearSelectedProductId(); // Clear product context specific to this scanning session
        clearNumberOfPacks(); // Clear number of packs specific to this scanning session
        setScannedItems([]); // Clear scanned items for this session
        setCurrentTotalScannedQuantity(0);
        setIsScanningActive(false);
        setCurrentScannedProductionDetails(null);

        // NEW: Call the prop to signal completion to the parent
        onPickslipDetailsAdded(selectedPickslipId);

      } else {
        const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to add pickslip details.';
        toast.error(errorMessage, { duration: 5000 });
        errorAudioRef.current?.play();
      }
    } catch (error: any) {
      const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred.';
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      errorAudioRef.current?.play();
      console.error('Error adding pickslip details:', error);
    } finally {
      setIsSubmittingDetails(false);
    }
  };

  const resetPickslipScanning = useCallback(() => {
    // Only clear states relevant to this component's session
    setScannedItems([]);
    setCurrentTotalScannedQuantity(0);
    setIsScanningActive(false);
    setCurrentScannedProductionDetails(null);
    setManualBarcodeInput('');
    // The parent (Pickslip.tsx) will handle clearing selectedPickslipId etc.
    toast.info("Current scanning session reset.", { duration: 1500 });
  }, []);

  const exportToCSV = useCallback(() => {
    if (scannedItems.length === 0) {
      toast.error("No items to export.", { duration: 2000 });
      return;
    }

    const headers = ["Line No", "Product ID", "Identified Stock ID", "Quantity", "UOM", "Timestamp", "SAP Product Description", "Is Posted"];
    const csvContent = [
      headers.join(","),
      ...scannedItems.map(item => 
        `${item.lineNo},${item.productID},${item.identifiedStockID},${item.quantity.toFixed(3)},${item.uom},"${item.timestamp}","${item.productionDetails?.SAPProductDescription || 'N/A'}",${item.productionDetails?.IsPosted ? 'Yes' : 'No'}`
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `pickslip_${selectedPickslipId}_scans_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Scanned items exported to CSV!", { duration: 2000 });
  }, [scannedItems, selectedPickslipId]);


  if (initialLoading) {
    return <Loader message="Preparing Scanner..." />;
  }

  const isPickslipDataReady = selectedPickslipId && selectedProductId && numberOfPacks !== null;

  const scansRemaining = (numberOfPacks ?? 0) - scannedItems.length;
  const canActivateCameraScan = !isBarcodeValidating && !isScanningActive && (numberOfPacks === null || scannedItems.length < numberOfPacks);
  const isAddDetailsButtonEnabled = numberOfPacks !== null && scannedItems.length === numberOfPacks && !isSubmittingDetails;
  const showAddDetailsButton = numberOfPacks !== null && scannedItems.length === numberOfPacks;


  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 transition-colors duration-200">
      <h1 className="text-3xl font-bold mb-8 text-center text-blue-700 dark:text-blue-400">Pickslip Scanning</h1>

      <div className="flex justify-end mb-4 space-x-2">
        <AnimatePresence>
          {scannedItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <Button
                onClick={exportToCSV}
                variant="secondary"
                icon={<FaDownload className="mr-1" />}
              >
                Export CSV
              </Button>
            </motion.div>
          )}
          {showAddDetailsButton && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <Button
                onClick={handleAddDetails}
                disabled={!isAddDetailsButtonEnabled}
                variant="primary"
                icon={isSubmittingDetails ? <FaSpinner className="animate-spin" /> : <FaSave />}
              >
                {isSubmittingDetails ? 'Adding Details...' : 'Add Details'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isPickslipDataReady ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
                <FaCamera className="mr-2 text-purple-500" /> Barcode Scanner
              </h3>
              <AnimatePresence mode="wait">
                {isScanningActive && (
                  <motion.div
                    key="camera-active"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative aspect-video rounded-md overflow-hidden shadow-md mb-4 bg-gray-100 dark:bg-gray-900 flex items-center justify-center"
                  >
                    {isBarcodeValidating && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-gray-500/80 dark:bg-gray-900/80">
                        <Loader message="Validating Barcode..." fullScreen={false} />
                      </div>
                    )}
                    <LiveBarcodeScannerUI
                      onScan={handleCameraScan}
                      scanActive={isScanningActive}
                      onError={(err) => toast.error(`Scanner Error: ${err instanceof Error ? err.message : String(err)}`, { duration: 5000 })}
                    />
                    <>
                      <div className="absolute inset-0 bg-black opacity-10 rounded-md" />
                      <div className="absolute top-1/2 left-1/2 w-full h-1 bg-blue-500 animate-scan-line" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 border-2 border-dashed border-blue-300 rounded-md" />
                      <p className="absolute bottom-4 left-4 text-white text-sm bg-blue-800 bg-opacity-50 rounded-md py-1 px-2 z-10">
                        Point camera at barcode
                      </p>
                    </>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-center mt-4 space-x-2">
                <Button
                  onClick={() => setIsScanningActive(true)}
                  disabled={!canActivateCameraScan}
                  variant="secondary"
                  className="w-1/2"
                >
                  <FaBarcode className="mr-2" /> Start Camera Scan
                </Button>
                <Button
                  onClick={() => setIsScanningActive(false)}
                  disabled={!isScanningActive}
                  variant="secondary"
                  className="w-1/2"
                >
                  <FaTimesCircle className="mr-2" /> Stop Camera Scan
                </Button>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white flex items-center">
                  <FaKeyboard className="mr-2 text-blue-500" /> Manual/Handheld Scan
                </h4>
                <SubInput
                  label="Enter Barcode"
                  type="text"
                  value={manualBarcodeInput}
                  onChange={handleManualInputChange}
                  onKeyDown={handleManualInputKeyDown}
                  placeholder="Scan or type barcode and press Enter"
                  error={isBarcodeValidating ? "Validating..." : undefined}
                  disabled={isBarcodeValidating}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  For handheld scanners, place cursor here and scan.
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
                <FaBarcode className="mr-2 text-blue-500" /> Current Pickslip Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {/* <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">Pickslip Header ID:</span>
                  <span className="font-medium text-gray-900 dark:text-white break-all">{selectedPickslipId}</span>
                </div> */}
                <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">Product ID:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedProductId}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">Number of Packs (Target):</span>
                  <span className="font-medium text-gray-900 dark:text-white">{numberOfPacks}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">Quantity Per Scan:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{BASE_QUANTITY_PER_SCAN}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">UOM:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{UOM_STATIC}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-500 dark:text-gray-400">Total Scanned Quantity:</span>
                  <span className="font-bold text-lg text-blue-600 dark:text-blue-400">{currentTotalScannedQuantity.toFixed(3)}</span>
                </div>
              </div>
              <div className="mt-6 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700">
                <p className="text-blue-700 dark:text-blue-200 font-medium text-center">
                  Scanned: <span className="font-bold">{scannedItems.length}</span> / {numberOfPacks} packs.
                  (<span className="font-bold">{scansRemaining}</span> remaining)
                </p>
              </div>
            </Card>

            <AnimatePresence mode="wait">
              {currentScannedProductionDetails && (
                <motion.div
                  key={currentScannedProductionDetails.IdentifiedStockID}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="p-6 border-l-4 border-green-500 dark:border-green-600">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
                      <FaInfoCircle className="mr-2 text-green-500" /> Last Scanned Product Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">Identified Stock ID:</span>
                        <span className="font-medium text-gray-900 dark:text-white break-all">{currentScannedProductionDetails.IdentifiedStockID}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">Production Date:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{new Date(currentScannedProductionDetails.ProductionDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">SAP Product ID:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.SAPProductID}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">SAP Product Description:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.SAPProductDescription}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">Is Posted:</span>
                        <span className={`font-medium ${currentScannedProductionDetails.IsPosted ? 'text-green-600' : 'text-red-600'}`}>
                          {currentScannedProductionDetails.IsPosted ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">Completed Quantity:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.CompletedQuantity.toFixed(2)}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">UoM Quantity Per Pallet:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.UoMQuantityPallet.toFixed(2)}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 dark:text-gray-400">Quantity Unit Code:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{currentScannedProductionDetails.QuantityUnitCode || 'N/A'}</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center">
              <FaPlus className="mr-2 text-green-500" /> Scanned Items List ({scannedItems.length})
            </h3>
            {scannedItems.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-10">
                <p>No items scanned yet.</p>
                <p className="text-sm mt-2">Start scanning barcodes or enter manually.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence>
                  {scannedItems.map((item, index) => (
                    <motion.div
                      key={item.identifiedStockID + item.lineNo}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 flex flex-col sm:flex-row sm:justify-between sm:items-center"
                    >
                      <div className="flex-grow">
                        <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                          Line No: {item.lineNo}
                        </p>
                        {/* <p className="text-gray-800 dark:text-gray-100">
                          Product ID: <span className="font-medium">{item.productID}</span>
                        </p> */}
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                          Batch No: <span className="font-mono break-all">{item.identifiedStockID}</span>
                        </p>
                      </div>
                      <div className="mt-2 sm:mt-0 sm:text-right">
                        <p className="text-gray-800 dark:text-gray-100">
                          Quantity: <span className="font-bold">{item.quantity.toFixed(3)} {item.uom}</span>
                        </p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">
                          Scanned At: {item.timestamp}
                        </p>
                        {item.productionDetails && (
                          <div className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                            <p>Prod. Desc: {item.productionDetails.SAPProductDescription}</p>
                            {/* <p>Posted: {item.productionDetails.IsPosted ? 'Yes' : 'No'}</p> */}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
            {scannedItems.length > 0 && (
              <div className="mt-4 text-center">
                <Button
                  onClick={resetPickslipScanning} // Changed to reset current scanning session, not entire flow
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/30"
                  icon={<FaTrash className="mr-1" />}
                >
                  Clear Current Scans
                </Button>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto p-6 text-center text-gray-600 dark:text-gray-300">
          <FaInfoCircle className="text-6xl mx-auto mb-4 text-blue-500" />
          <h2 className="text-2xl font-bold mb-3">Pickslip Setup Required</h2>
          <p>Please navigate to "Create New Pickslip" to begin the scanning process.</p>
        </div>
      )}

      <Toaster position="top-right" richColors />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-track {
          background: #333;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #555;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #777;
        }

        @keyframes scan-line {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }

        .animate-scan-line {
          animation: scan-line 2s infinite linear;
        }
      `}</style>
    </div>
  );
};


export default PickslipScanningPage;

