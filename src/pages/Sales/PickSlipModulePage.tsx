import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion"; // For smooth animations
import { toast, Toaster } from "sonner"; // Changed from react-toastify to sonner
import Button from "../../components/ui/button/SalesBtn";
import { FaArrowLeft, FaPlus, FaSearch, FaTruckLoading } from "react-icons/fa";
import CreatePickslipHeaderForm from "../../components/operations/Sales/outbound-logistics/pickslip/CreatePickSlip";
import PickslipScanningPage from "../../components/operations/Sales/outbound-logistics/pickslip/PickSlipScanningPage";
import Loader from "../../components/ui/loader/NxtLoader";
import { useNavigate } from "react-router";
import { useSalesModuleContext } from "../../context/sales/SalesModuleContext";
import { usePickslipContext } from "../../context/sales/PickSlipContext";
import { useProductContext } from "../../context/production/ProductContext";
import { useUserAuth } from "../../context/auth/AuthContext";
import {
  getAllPickslips,
  PickslipHeaderPascalCase,
} from "../../api/sales/salesService";
import AllPickslipsTable from "../../components/operations/Sales/outbound-logistics/pickslip/AllPickslipTableComponent";
import PickslipLookupModal from "../../components/ui/modal/sales/PickslipLookupModal";
import CreateSalesDetailsForm from "../../components/operations/Sales/outbound-logistics/sales/CreateSalesDetails";
import CreateSalesHeaderFormNew from "../../components/operations/Sales/outbound-logistics/sales/CreateSalesHeader";

const Pickslip: React.FC = () => {
  const navigate = useNavigate();
  const {
    pickslipCreationStage,
    setPickslipCreationStage,
    createdPickslipId,
    setCreatedPickslipId,
    showLoaderAfterHeader,
    setShowLoaderAfterHeader,
    resetPickslipFlow,
    setSelectedPickslipData,
  } = useSalesModuleContext();

  const { clearSelectedPickslipId } = usePickslipContext();
  const { clearSelectedProductId, clearNumberOfPacks } = useProductContext();
  const { token } = useUserAuth();

  const [showPickslipLookupModal, setShowPickslipLookupModal] = useState(false);

  const [allPickslips, setAllPickslips] = useState<PickslipHeaderPascalCase[]>(
    []
  );
  const [isLoadingAllPickslips, setIsLoadingAllPickslips] =
    useState<boolean>(true);
  const [errorAllPickslips, setErrorAllPickslips] = useState<string | null>(
    null
  );

  const authHeader = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
    }),
    [token]
  );

  useEffect(() => {
    const fetchAllPickslipsData = async () => {
      if (
        pickslipCreationStage === null ||
        pickslipCreationStage === "completed_flow"
      ) {
        setIsLoadingAllPickslips(true);
        setErrorAllPickslips(null);
        if (!token) {
          setErrorAllPickslips(
            "Authentication token is missing. Cannot fetch pickslips."
          );
          setIsLoadingAllPickslips(false);
          return;
        }

        try {
          const response = await getAllPickslips(authHeader);
          if (response.isSuccess && response.jToken) {
            setAllPickslips(response.jToken);
          } else {
            const errorMessage =
              response.errorMessage?.join(", ") ||
              response.message ||
              "Failed to fetch all pickslips.";
            setErrorAllPickslips(errorMessage);
            toast.error(`Error fetching pickslips: ${errorMessage}`, {
              duration: 5000,
            });
          }
        } catch (err: any) {
          const errMsg =
            err.response?.data?.message ||
            err.message ||
            "An unexpected error occurred.";
          setErrorAllPickslips(`Error: ${errMsg}`);
          toast.error(`Error fetching pickslips: ${errMsg}`, {
            duration: 5000,
          });
          console.error("Error fetching all pickslips:", err);
        } finally {
          setIsLoadingAllPickslips(false);
        }
      }
    };

    fetchAllPickslipsData();
  }, [pickslipCreationStage, token, authHeader]);

  const handleCreateNewPickslipClick = useCallback(() => {
    setCreatedPickslipId(null);
    setSelectedPickslipData(null);
    setPickslipCreationStage("header");
    toast.info("Starting new Pickslip creation flow.", { duration: 2000 });
  }, [setCreatedPickslipId, setSelectedPickslipData, setPickslipCreationStage]);

  const handlePickslipHeaderCreated = useCallback(
    (id: string) => {
      setCreatedPickslipId(id);
      setShowLoaderAfterHeader(true);
      setTimeout(() => {
        setShowLoaderAfterHeader(false);
        setPickslipCreationStage("scanning");
        toast.success("Pickslip Header created. Proceeding to scanning.", {
          duration: 2000,
        });
      }, 2000);
    },
    [setCreatedPickslipId, setShowLoaderAfterHeader, setPickslipCreationStage]
  );

  const handlePickslipDetailsAdded = useCallback(
    (_pickslipId: string) => {
      setShowLoaderAfterHeader(true);
      setTimeout(() => {
        setShowLoaderAfterHeader(false);
        setPickslipCreationStage("completed_flow");
        toast.success(
          "Pickslip details successfully added. Pickslip flow concluded.",
          { duration: 3000 }
        );
      }, 2000);
    },
    [setShowLoaderAfterHeader, setPickslipCreationStage]
  );

  const handleGoBack = useCallback(() => {
    switch (pickslipCreationStage) {
      case "header":
        resetPickslipFlow();
        toast.info("Pickslip creation flow cancelled.", { duration: 2000 });
        break;
      case "scanning":
        clearSelectedPickslipId();
        clearSelectedProductId();
        clearNumberOfPacks();
        setCreatedPickslipId(null);
        setPickslipCreationStage("header");
        toast.info("Returned to Pickslip Header creation.", { duration: 2000 });
        break;
      case "completed_flow":
        resetPickslipFlow();
        toast.info("Flow reset to start a new Pickslip.", { duration: 2000 });
        break;
      case "sales_header": // Added case for sales_header to go back to initial state
        resetPickslipFlow();
        toast.info(
          "Sales Header creation cancelled. Returned to main Pickslip view.",
          { duration: 2000 }
        );
        break;
      default:
        resetPickslipFlow();
        break;
    }
  }, [
    pickslipCreationStage,
    resetPickslipFlow,
    clearSelectedPickslipId,
    clearSelectedProductId,
    clearNumberOfPacks,
    setCreatedPickslipId,
  ]);

  const handleNavigateToSalesModule = useCallback(() => {
    navigate("/sales-delivery");
    toast.info("Navigating to Sales Module...", { duration: 2000 });
    resetPickslipFlow();
  }, [navigate, resetPickslipFlow]);

  const handleOpenPickslipLookupModal = useCallback(() => {
    setShowPickslipLookupModal(true);
  }, []);

  const handlePickslipFoundInModal = useCallback(() => {
    setShowPickslipLookupModal(false);
    setPickslipCreationStage("sales_header");
    toast.success("Pickslip found! Proceeding to Sales Header creation.", {
      duration: 2000,
    });
  }, [setPickslipCreationStage]);

  // Function to close the modal (used by the modal itself)
  const handleClosePickslipLookupModal = useCallback(() => {
    setShowPickslipLookupModal(false);
    toast.info("Pickslip lookup cancelled.", { duration: 2000 });
  }, []);

  // Handle sales header creation from the form
  const handleSalesHeaderCreated = useCallback(
    (salesHeaderId: string) => {
      // After sales header is created, you might want to transition to sales details or completion
      console.log("Sales Header Created with ID:", salesHeaderId);
      setPickslipCreationStage("sales_details"); // Assuming 'sales_details' is the next stage
      // Store the created sales header ID in context if needed for sales details
      // setCreatedSalesHeaderId(salesHeaderId); // You might need to add this to context
      toast.success(
        `Sales Header created: ${salesHeaderId}. Proceeding to add sales details.`,
        { duration: 3000 }
      );
    },
    [setPickslipCreationStage]
  );

  const showCreatePickslipButtonInInitialState =
    pickslipCreationStage === null ||
    pickslipCreationStage === "completed_flow";
  const showGoBackButton =
    pickslipCreationStage !== null &&
    pickslipCreationStage !== "completed_flow";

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
              onClick={handleGoBack}
              variant="secondary"
              className="px-4 py-2 text-sm rounded-md shadow-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600"
              icon={<FaArrowLeft className="mr-2" />}
            >
              Go Back
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center mb-8 space-x-4">
        {showCreatePickslipButtonInInitialState &&
          !isLoadingAllPickslips &&
          !errorAllPickslips &&
          allPickslips.length === 0 && (
            <motion.div
              key="createPickslipBtnInitial"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <Button
                onClick={handleCreateNewPickslipClick}
                variant="primary"
                size="lg"
                icon={<FaPlus />}
              >
                Create New Pickslip
              </Button>
            </motion.div>
          )}
        {showCreatePickslipButtonInInitialState &&
          !isLoadingAllPickslips &&
          !errorAllPickslips && (
            <motion.div
              key="openPickslipLookupBtn"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, delay: 0.1 }}
            >
              <Button
                onClick={handleOpenPickslipLookupModal}
                variant="outline"
                size="lg"
                icon={<FaSearch />}
              >
                Lookup Existing Pickslip
              </Button>
            </motion.div>
          )}
      </div>

      <AnimatePresence mode="wait">
        {showLoaderAfterHeader || isLoadingAllPickslips ? (
          <motion.div
            key="loaderMain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Loader
              message={
                showLoaderAfterHeader
                  ? "Loading next stage..."
                  : "Loading Pickslips..."
              }
            />
          </motion.div>
        ) : (
          <>
            {/* Conditional rendering for stages OR the All Pickslips Table */}
            {pickslipCreationStage === "header" && !createdPickslipId && (
              <motion.div
                key="createPickslipHeader"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <CreatePickslipHeaderForm
                  onPickslipCreated={handlePickslipHeaderCreated}
                />
              </motion.div>
            )}

            {pickslipCreationStage === "scanning" && createdPickslipId && (
              <motion.div
                key="pickslipScanningPage"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <PickslipScanningPage
                  onPickslipDetailsAdded={handlePickslipDetailsAdded}
                />
              </motion.div>
            )}

            {/* KEY FIX: Render CreateSalesHeaderFormNew without pickslipHeaderID prop */}
            {/* Also ensure selectedPickslipData exists before rendering */}
            {pickslipCreationStage === "sales_header" && (
              <motion.div
                key="createSalesHeaderForm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                {/* No pickslipHeaderID prop needed, it's read from context */}
                <CreateSalesHeaderFormNew
                  onSalesHeaderCreated={handleSalesHeaderCreated}
                />
              </motion.div>
            )}

            {/* NEW: Render CreateSalesDetailsForm when stage is 'sales_details' */}
            {pickslipCreationStage === "sales_details" && (
              <motion.div
                key="createSalesDetailsForm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                {/* Assuming createdSalesHeaderId is available in context or passed as prop */}
                <CreateSalesDetailsForm
                  salesHeaderID={createdPickslipId || ""} // Use createdPickslipId as salesHeaderID for now, adjust if you have a separate createdSalesHeaderId state
                  onSalesDetailsAdded={() => {
                    setPickslipCreationStage("completed_flow");
                    toast.success("Sales Details added successfully!", {
                      duration: 3000,
                    });
                  }}
                />
              </motion.div>
            )}

            {pickslipCreationStage === "completed_flow" && (
              <motion.div
                key="pickslipFlowCompletedMessage"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="text-center p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg"
              >
                <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-4">
                  Pickslip Flow Completed!
                </h2>
                {/* {createdPickslipId && (
                    <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
                        Pickslip ID: <span className="font-mono font-semibold">{createdPickslipId}</span>
                    </p>
                )} */}
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  The Pickslip creation and detail scanning process is complete.
                </p>
                <div className="flex justify-center gap-4">
                  <Button
                    onClick={handleCreateNewPickslipClick}
                    variant="secondary"
                    className="mt-6"
                    icon={<FaPlus />}
                  >
                    Create Another Pickslip
                  </Button>
                  <Button
                    onClick={handleNavigateToSalesModule}
                    variant="primary"
                    className="mt-6"
                    icon={<FaTruckLoading />}
                  >
                    Proceed to Sales Module
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Display the All Pickslips Table when in the initial or completed state */}
            {(pickslipCreationStage === null ||
              pickslipCreationStage === "completed_flow") &&
              !isLoadingAllPickslips &&
              !errorAllPickslips &&
              allPickslips.length > 0 && (
                <motion.div
                  key="allPickslipsTable"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <AllPickslipsTable
                    data={allPickslips}
                    isLoading={isLoadingAllPickslips}
                    error={errorAllPickslips}
                    onNewPickslipClick={handleCreateNewPickslipClick}
                  />
                </motion.div>
              )}

            {/* Also show error if fetching all pickslips failed in the initial state */}
            {(pickslipCreationStage === null ||
              pickslipCreationStage === "completed_flow") &&
              errorAllPickslips && (
                <motion.div
                  key="allPickslipsError"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 max-w-2xl mx-auto"
                >
                  <h2 className="text-2xl font-bold mb-4">
                    Failed to Load Pickslips
                  </h2>
                  <p className="mb-4">{errorAllPickslips}</p>
                  <Button
                    onClick={handleCreateNewPickslipClick}
                    variant="primary"
                  >
                    Create New Pickslip Instead
                  </Button>
                </motion.div>
              )}
          </>
        )}
      </AnimatePresence>

      {/* Render PickslipLookupModal when showPickslipLookupModal is true */}
      <AnimatePresence>
        {showPickslipLookupModal && (
          <PickslipLookupModal
            onPickslipFound={handlePickslipFoundInModal}
            onClose={handleClosePickslipLookupModal} // Pass the close handler
          />
        )}
      </AnimatePresence>

      <Toaster position="top-right" richColors />
    </div>
  );
};

export default Pickslip;
