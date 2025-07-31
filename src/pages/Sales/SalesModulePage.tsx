// src/pages/SalesModulePage.tsx
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { FaArrowLeft, FaBoxes, FaPlusCircle } from 'react-icons/fa';
import { useSalesModuleContext } from '../../context/sales/SalesModuleContext';
import Button from '../../components/ui/button/Button';
import Loader from '../../components/ui/loader/NxtLoader';
import CreateSalesHeaderFormNew from '../../components/operations/Sales/outbound-logistics/sales/CreateSalesHeader';
import CreateSalesDetailsForm from '../../components/operations/Sales/outbound-logistics/sales/CreateSalesDetails';
import PickslipLookupModal from '../../components/ui/modal/sales/PickslipLookupModal';
import { useUserAuth } from '../../context/auth/AuthContext';
import { getAllSales, SalesHeaderResponseCamelCase } from '../../api/sales/salesService';
import AllSalesTable from '../../components/operations/Sales/outbound-logistics/sales/AllSalesTable';

// type SalesCreationStage = 'initial' | 'lookup_pickslip' | 'create_sales_header' | 'add_sales_details' | 'completed_sales_flow' | null;

// const SalesModulePage: React.FC = () => {
//   const {
//     createdSalesHeaderId,
//     setCreatedSalesHeaderId,
//     selectedPickslipData, // The data from pickslip lookup
//     setShowLoaderAfterHeader,
//     showLoaderAfterHeader,
//     resetPickslipFlow, // Use this to reset the entire context if needed
//     setSelectedPickslipData, // Also need to reset this manually when starting new flow
//   } = useSalesModuleContext();

//   // KEY FIX: Initial stage is now 'initial', not 'lookup_pickslip'
//   const [salesStage, setSalesStage] = useState<SalesCreationStage>('initial'); 

//   // Function to start a new sales transaction
//   const handleStartNewSales = useCallback(() => {
//     resetPickslipFlow(); // Clear any previous context data
//     setSelectedPickslipData(null); // Ensure selected pickslip is also cleared
//     setCreatedSalesHeaderId(null); // Ensure created sales header is cleared
//     setSalesStage('lookup_pickslip'); // Transition to showing the lookup modal
//     toast.info('Starting new Sales Transaction. Please look up a Pickslip.', { duration: 2000 });
//   }, [resetPickslipFlow, setSelectedPickslipData, setCreatedSalesHeaderId]);


//   const handlePickslipFound = () => {
//     setShowLoaderAfterHeader(true);
//     setTimeout(() => {
//       setShowLoaderAfterHeader(false);
//       setSalesStage('create_sales_header');
//       toast.success('Pickslip found! Proceeding to create Sales Header.', { duration: 2000 });
//     }, 2000);
//   };

//   const handleSalesHeaderCreated = (salesId: string) => {
//     setCreatedSalesHeaderId(salesId);
//     setShowLoaderAfterHeader(true);
//     setTimeout(() => {
//       setShowLoaderAfterHeader(false);
//       setSalesStage('add_sales_details'); // Transition to sales details stage
//       toast.success(`Sales Header ${salesId} created. Proceeding to Sales Details.`, { duration: 3000 });
//     }, 2000);
//   };

//   const handleSalesDetailsAdded = () => {
//     setShowLoaderAfterHeader(true);
//     setTimeout(() => {
//       setShowLoaderAfterHeader(false);
//       setSalesStage('completed_sales_flow'); // Transition to final 'completed' stage
//       toast.success(`All Sales Details for Sales Header ${createdSalesHeaderId} successfully added!`, { duration: 5000 });
//     }, 2000);
//   };

//   const handleGoBackSalesFlow = useCallback(() => {
//     switch (salesStage) {
//       case 'lookup_pickslip':
//         // If in lookup, go back to initial state (show "Create New Sales" button)
//         resetPickslipFlow();
//         setSalesStage('initial');
//         toast.info('Sales transaction cancelled. Returned to initial view.', { duration: 2000 });
//         break;
//       case 'create_sales_header':
//         // From sales header creation, go back to pickslip lookup
//         setCreatedSalesHeaderId(null); 
//         setSalesStage('lookup_pickslip');
//         toast.info('Returned to Pickslip Lookup.', { duration: 2000 });
//         break;
//       case 'add_sales_details':
//         // From sales details, go back to sales header creation
//         setSalesStage('create_sales_header');
//         toast.info('Returned to Sales Header creation.', { duration: 2000 });
//         break;
//       case 'completed_sales_flow':
//         // From completed flow, reset everything to start fresh
//         resetPickslipFlow(); 
//         setSalesStage('initial'); // Go back to the initial state
//         toast.info('Sales flow reset to start fresh.', { duration: 2000 });
//         break;
//       default:
//         resetPickslipFlow();
//         setSalesStage('initial');
//         break;
//     }
//   }, [salesStage, resetPickslipFlow, setCreatedSalesHeaderId]);

//   // Show "Go Back" button if not in the very initial state or completed flow
//   const showGoBackButton = salesStage !== 'initial' && salesStage !== 'completed_sales_flow';

//   return (
//     <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 transition-colors duration-200 relative">
//       <AnimatePresence>
//         {showGoBackButton && (
//           <motion.div
//             initial={{ opacity: 0, x: -20 }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: -20 }}
//             transition={{ duration: 0.2 }}
//             className="absolute top-6 left-6 z-10"
//           >
//             <Button
//               onClick={handleGoBackSalesFlow}
//               variant="outline"
//               className="px-4 py-2 text-sm rounded-md shadow-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600"
//               icon={<FaArrowLeft className="mr-2" />}
//             >
//               Go Back
//             </Button>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <div className="flex justify-center mb-8">
//         <h4 className="text-2xl font-extrabold text-blue-800 dark:text-blue-300">Sales Module</h4>
//       </div>

//       <AnimatePresence mode="wait">
//         {showLoaderAfterHeader ? (
//           <motion.div
//             key="loaderAfterHeader"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Loader message="Loading next stage..." />
//           </motion.div>
//         ) : (
//           <>
//             {/* KEY FIX: Initial state with "Create New Sales" button */}
//             {salesStage === 'initial' && (
//               <motion.div
//                 key="initialSalesButton"
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 exit={{ opacity: 0, scale: 0.9 }}
//                 transition={{ duration: 0.3 }}
//                 className="flex justify-center items-center min-h-[40vh]"
//               >
//                 <Button 
//                   onClick={handleStartNewSales} 
//                   variant="primary" 
//                   className="px-8 py-4 text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
//                   icon={<FaPlusCircle className="mr-3" />}
//                 >
//                   Create New Sales
//                 </Button>
//               </motion.div>
//             )}

//             {/* Stage 1: Pickslip Lookup Modal (only shown if stage is lookup_pickslip) */}
//             {salesStage === 'lookup_pickslip' && (
//               <motion.div
//                 key="pickslipLookupModal"
//                 initial={{ opacity: 0, y: -20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -20 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 <PickslipLookupModal onPickslipFound={handlePickslipFound} />
//               </motion.div>
//             )}

//             {/* Stage 2: Create Sales Header */}
//             {salesStage === 'create_sales_header' && selectedPickslipData && !createdSalesHeaderId && (
//               <motion.div
//                 key="createSalesHeaderFormNew"
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: 20 }}
//                 transition={{ duration: 0.3, delay: 0.2 }}
//               >
//                 <CreateSalesHeaderFormNew
//                   onSalesHeaderCreated={handleSalesHeaderCreated}
//                 />
//               </motion.div>
//             )}

//             {/* Stage 3: Add Sales Details */}
//             {salesStage === 'add_sales_details' && createdSalesHeaderId && selectedPickslipData && (
//               <motion.div
//                 key="createSalesDetailsForm"
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: 20 }}
//                 transition={{ duration: 0.3, delay: 0.2 }}
//               >
//                 <CreateSalesDetailsForm
//                   salesHeaderID={createdSalesHeaderId}
//                   onSalesDetailsAdded={handleSalesDetailsAdded}
//                 />
//               </motion.div>
//             )}

//             {/* Final Stage: Sales Flow Completed */}
//             {salesStage === 'completed_sales_flow' && (
//               <motion.div
//                 key="salesFlowCompletedMessage"
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: 20 }}
//                 transition={{ duration: 0.3, delay: 0.2 }}
//                 className="text-center p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg"
//               >
//                 <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-4">
//                   Sales Flow Completed!
//                 </h2>
//                 <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
//                   All sales processes for Pickslip #<span className="font-mono font-semibold">{selectedPickslipData?.PickslipNumber}</span>
//                   {' '}and Sales Header{' '} 
//                   <span className="font-mono font-semibold">{createdSalesHeaderId}</span>
//                   {' '}are complete.
//                 </p>
//                 <p className="text-gray-600 dark:text-gray-400">
//                   Ready to process another sales transaction?
//                 </p>
//                 <Button
//                   onClick={handleStartNewSales} // Use the new handler to reset and go to initial state
//                   variant="primary"
//                   className="mt-6"
//                   icon={<FaPlusCircle className="mr-2" />} // Changed to FaPlusCircle
//                 >
//                   Start New Sales Transaction
//                 </Button>
//               </motion.div>
//             )}
//           </>
//         )}
//       </AnimatePresence>
//       <Toaster position="top-right" richColors />
//     </div>
//   );
// };

type SalesCreationStage = 'initial' | 'lookup_pickslip' | 'create_sales_header' | 'add_sales_details' | 'completed_sales_flow' | null;

const SalesModulePage: React.FC = () => {
  const {
    createdSalesHeaderId,
    setCreatedSalesHeaderId,
    selectedPickslipData, 
    setShowLoaderAfterHeader,
    showLoaderAfterHeader,
    resetPickslipFlow, 
    setSelectedPickslipData, 
  } = useSalesModuleContext();

  const { token } = useUserAuth();

  const [salesStage, setSalesStage] = useState<SalesCreationStage>('initial'); 
  const [allSales, setAllSales] = useState<SalesHeaderResponseCamelCase[]>([]); 
  const [isLoadingAllSales, setIsLoadingAllSales] = useState<boolean>(true); 
  const [errorAllSales, setErrorAllSales] = useState<string | null>(null);

  // NEW STATE: Control for the Pickslip Lookup Modal visibility
  const [showPickslipLookupModal, setShowPickslipLookupModal] = useState(false);

  const authHeader = useMemo(() => ({ Authorization: token ? `Bearer ${token}` : '' }), [token]);


  useEffect(() => {
    const fetchAllSalesData = async () => {
      if (salesStage === 'initial' || salesStage === 'completed_sales_flow') {
        setIsLoadingAllSales(true);
        setErrorAllSales(null);
        if (!token) {
          setErrorAllSales('Authentication token is missing. Cannot fetch sales records.');
          setIsLoadingAllSales(false);
          return;
        }

        try {
          const response = await getAllSales(authHeader);
          if (Array.isArray(response)) { 
            setAllSales(response);
          } else {
            setErrorAllSales('Failed to fetch sales records: Unexpected response format.');
            toast.error('Error fetching sales records: Unexpected response format.', { duration: 5000 });
          }
        } catch (err: any) {
          const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
          setErrorAllSales(`Error: ${errMsg}`);
          toast.error(`Error fetching sales records: ${errMsg}`, { duration: 5000 });
          console.error('Error fetching all sales:', err);
        } finally {
          setIsLoadingAllSales(false);
        }
      }
    };

    fetchAllSalesData();
  }, [salesStage, token, authHeader]); 

  // Function to start a new sales transaction
  const handleStartNewSales = useCallback(() => {
    resetPickslipFlow(); 
    setSelectedPickslipData(null); 
    setCreatedSalesHeaderId(null); 
    setSalesStage('lookup_pickslip'); // Transition to showing the lookup modal
    setShowPickslipLookupModal(true); // Open the modal
    toast.info('Starting new Sales Transaction. Please look up a Pickslip.', { duration: 2000 });
  }, [resetPickslipFlow, setSelectedPickslipData, setCreatedSalesHeaderId, setSalesStage]);


  const handlePickslipFound = () => {
    setShowLoaderAfterHeader(true);
    setShowPickslipLookupModal(false); // Close the modal after finding a pickslip
    setTimeout(() => {
      setShowLoaderAfterHeader(false);
      setSalesStage('create_sales_header');
      toast.success('Pickslip found! Proceeding to create Sales Header.', { duration: 2000 });
    }, 2000);
  };

  // NEW: Function to handle closing the Pickslip Lookup Modal without finding a pickslip
  const handleClosePickslipLookupModal = useCallback(() => {
    setShowPickslipLookupModal(false); // Close the modal
    setSalesStage('initial'); // Go back to the initial state (showing the table/button)
    toast.info('Pickslip lookup cancelled.', { duration: 2000 });
  }, [setSalesStage]);


  const handleSalesHeaderCreated = (salesId: string) => {
    setCreatedSalesHeaderId(salesId);
    setShowLoaderAfterHeader(true);
    setTimeout(() => {
      setShowLoaderAfterHeader(false);
      setSalesStage('add_sales_details'); 
      toast.success(`Sales Header ${salesId} created. Proceeding to Sales Details.`, { duration: 3000 });
    }, 2000);
  };

  const handleSalesDetailsAdded = () => {
    setShowLoaderAfterHeader(true);
    setTimeout(() => {
      setShowLoaderAfterHeader(false);
      setSalesStage('completed_sales_flow'); 
      toast.success(`All Sales Details for Sales Header ${createdSalesHeaderId} successfully added!`, { duration: 5000 });
    }, 2000);
  };

  const handleGoBackSalesFlow = useCallback(() => {
    switch (salesStage) {
      case 'lookup_pickslip':
        resetPickslipFlow();
        setSalesStage('initial');
        toast.info('Sales transaction cancelled. Returned to initial view.', { duration: 2000 });
        break;
      case 'create_sales_header':
        setCreatedSalesHeaderId(null); 
        setSalesStage('lookup_pickslip');
        setShowPickslipLookupModal(true); // Re-open the lookup modal if going back from sales header
        toast.info('Returned to Pickslip Lookup.', { duration: 2000 });
        break;
      case 'add_sales_details':
        setSalesStage('create_sales_header');
        toast.info('Returned to Sales Header creation.', { duration: 2000 });
        break;
      case 'completed_sales_flow':
        resetPickslipFlow(); 
        setSalesStage('initial'); 
        toast.info('Sales flow reset to start fresh.', { duration: 2000 });
        break;
      default:
        resetPickslipFlow();
        setSalesStage('initial');
        break;
    }
  }, [salesStage, resetPickslipFlow, setCreatedSalesHeaderId, setSalesStage]);

  const showGoBackButton = salesStage !== 'initial' && salesStage !== 'completed_sales_flow';

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 transition-colors duration-200 relative">
      <AnimatePresence>
        {showGoBackButton && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="absolute top-6 left-6 z-10"
          >
            <Button
              onClick={handleGoBackSalesFlow}
              variant="outline"
              className="px-4 py-2 text-sm rounded-md shadow-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600"
              icon={<FaArrowLeft className="mr-2" />}
            >
              Go Back
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {showLoaderAfterHeader || isLoadingAllSales ? ( 
          <motion.div
            key="loaderMain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Loader message={showLoaderAfterHeader ? "Loading next stage..." : "Loading Sales Records..."} />
          </motion.div>
        ) : (
          <>
            {/* Display AllSalesTable or "Create New Sales" button in initial/completed state */}
            {(salesStage === 'initial' || salesStage === 'completed_sales_flow') && (
              <motion.div
                key="allSalesView"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {allSales.length > 0 && !errorAllSales ? (
                  <AllSalesTable
                    data={allSales}
                    isLoading={isLoadingAllSales}
                    error={errorAllSales}
                    onNewSalesClick={handleStartNewSales}
                  />
                ) : errorAllSales ? (
                  <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold mb-4">Failed to Load Sales Records</h2>
                    <p className="mb-4">{errorAllSales}</p>
                    <Button onClick={handleStartNewSales} variant="primary">
                      Create New Sales Instead
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center min-h-[40vh] bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    <FaBoxes size={64} className="text-gray-400 dark:text-gray-600 mb-6" />
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">No Sales Records Found</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
                      It looks like there are no sales records yet. Start by creating a new one!
                    </p>
                    <Button 
                      onClick={handleStartNewSales} 
                      variant="primary" 
                      className="px-8 py-4 text-xl rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
                      icon={<FaPlusCircle className="mr-3" />}
                    >
                      Create New Sales
                    </Button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Stage 1: Pickslip Lookup Modal (only shown if stage is lookup_pickslip AND showPickslipLookupModal is true) */}
            {salesStage === 'lookup_pickslip' && showPickslipLookupModal && (
              <motion.div
                key="pickslipLookupModal"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <PickslipLookupModal 
                  onPickslipFound={handlePickslipFound} 
                  onClose={handleClosePickslipLookupModal} // Pass the close handler
                />
              </motion.div>
            )}

            {/* Stage 2: Create Sales Header */}
            {salesStage === 'create_sales_header' && selectedPickslipData && !createdSalesHeaderId && (
              <motion.div
                key="createSalesHeaderFormNew"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <CreateSalesHeaderFormNew
                  onSalesHeaderCreated={handleSalesHeaderCreated}
                />
              </motion.div>
            )}

            {/* Stage 3: Add Sales Details */}
            {salesStage === 'add_sales_details' && createdSalesHeaderId && selectedPickslipData && (
              <motion.div
                key="createSalesDetailsForm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <CreateSalesDetailsForm
                  salesHeaderID={createdSalesHeaderId}
                  onSalesDetailsAdded={handleSalesDetailsAdded}
                />
              </motion.div>
            )}

            {/* Final Stage: Sales Flow Completed (handled by the initial view now) */}
            {/* The content for 'completed_sales_flow' is now integrated into the 'initial' state's rendering logic. */}
          </>
        )}
      </AnimatePresence>
      <Toaster position="top-right" richColors />
    </div>
  );
};

export default SalesModulePage;




