// src/components/Sales/CreateSalesHeaderFormNew.tsx (or adjust path)
import React, { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  FaCalendarAlt,
  FaUser,
  FaTruck,
  FaShippingFast,
  FaClipboard,
  FaTag,
  FaSave,
  FaSpinner,
  FaFileContract,
} from "react-icons/fa";
import { useUserAuth } from "../../../../../context/auth/AuthContext";
import {
  createSalesHeader,
  SalesHeaderCreatePayload,
} from "../../../../../api/sales/salesHeader";
import SubInput from "../../../../form/input/SubInput";
import Button from "../../../../ui/button/Button";
import { useSalesModuleContext } from "../../../../../context/sales/SalesModuleContext";

// interface CreateSalesHeaderFormNewProps {
//   onSalesHeaderCreated: (salesHeaderId: string) => void;
// }

// const CreateSalesHeaderFormNew: React.FC<CreateSalesHeaderFormNewProps> = ({ onSalesHeaderCreated }) => {
//   const { token } = useUserAuth();
//   const { selectedPickslipData } = useSalesModuleContext();

//   const authHeader = { Authorization: token ? `Bearer ${token}` : '' };

//   // Form states
//   const [salesDate, setSalesDate] = useState<string>(new Date().toISOString().split('T')[0]);
//   const [customerID, setCustomerID] = useState<string>(''); // Will be pre-filled from context
//   const [promisedDeliveryDate, setPromisedDeliveryDate] = useState<string>('');
//   const [carrier, setCarrier] = useState<string>('');
//   const [vehicleReg, setVehicleReg] = useState<string>('');
//   const [specialDeliveryInstruction, setSpecialDeliveryInstruction] = useState<string>('');
//   const [shipDate, setShipDate] = useState<string>(new Date().toISOString().split('T')[0]);
//   const [loadNumber, setLoadNumber] = useState<string>(''); // Will be pre-filled from context
//   const [contractID, setContractID] = useState<string>(''); // NEW: State for Contract ID

//   // UI states
//   const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
//   const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

//   // Use useEffect to pre-fill fields from selectedPickslipData
//   useEffect(() => {
//     if (selectedPickslipData) {
//       setCustomerID(selectedPickslipData.CustomerNumber?.toString() || '');
//       setLoadNumber(selectedPickslipData.ShipmentNumber || '');
//       setPromisedDeliveryDate(selectedPickslipData.PromisedDeliveryDate.split('T')[0]);
//       setCarrier(selectedPickslipData.Carrier || '');
//       setVehicleReg(selectedPickslipData.VehicleRegNo || '');
//       setSpecialDeliveryInstruction(selectedPickslipData.SpecialDeliveryInstructions === "NULL" ? "" : selectedPickslipData.SpecialDeliveryInstructions || '');
//     }
//   }, [selectedPickslipData]);

//   // Client-side validation logic
//   const validateForm = useCallback(() => {
//     const errors: { [key: string]: string } = {};

//     if (!salesDate) errors.salesDate = 'Sales Date is required.';
//     if (!promisedDeliveryDate) errors.promisedDeliveryDate = 'Promised Delivery Date is required.';
//     else if (new Date(promisedDeliveryDate) < new Date(new Date().setHours(0,0,0,0))) {
//       errors.promisedDeliveryDate = 'Promised Delivery Date cannot be in the past.';
//     }
//     if (!carrier.trim()) errors.carrier = 'Carrier is required.';
//     if (!vehicleReg.trim()) errors.vehicleReg = 'Vehicle Registration is required.';
//     if (!shipDate) errors.shipDate = 'Ship Date is required.';
//     else if (new Date(shipDate) < new Date(new Date().setHours(0,0,0,0))) {
//       errors.shipDate = 'Ship Date cannot be in the past.';
//     }
//     if (!contractID.trim()) errors.contractID = 'Contract ID is required.'; // NEW: Validate Contract ID

//     setFormErrors(errors);
//     return Object.keys(errors).length === 0;
//   }, [salesDate, promisedDeliveryDate, carrier, vehicleReg, shipDate, contractID]); // Added contractID to dependencies

//   // Handle form submission
//   const handleSubmit = useCallback(async (e: React.FormEvent) => {
//     e.preventDefault();
//     setFormErrors({});

//     if (!selectedPickslipData || !selectedPickslipData.PickslipHeaderID) {
//       toast.error('No pickslip selected. Please select a pickslip first.', { duration: 5000 });
//       return;
//     }

//     if (!validateForm()) {
//       toast.error('Please correct the errors in the form.', { duration: 3000 });
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const payload: SalesHeaderCreatePayload = [{
//         pickslipHeaderID: selectedPickslipData.PickslipHeaderID,
//         sapContractID: contractID.trim(), // KEY FIX: Use Contract ID input value
//         sapSalesOrderID: "NULL",
//         sapSalesOrderObjectID: "NULL",
//         sapDeliveryProposalID: "NULL",
//         sapOutboundDeliveryID: "NULL",
//         sapInvoiceRequestID: "NULL",
//         sapInvoiceID: "NULL",
//         salesDate: new Date(salesDate).toISOString(),
//         customerID: customerID.trim(),
//         totalAmount: 0, // KEY FIX: Hardcoded to 0
//         sapQuantity: 0, // KEY FIX: Hardcoded to 0
//         promisedDeliveryDate: new Date(promisedDeliveryDate).toISOString(),
//         carrier: carrier.trim(),
//         vehicleReg: vehicleReg.trim(),
//         specialDeliveryInstruction: specialDeliveryInstruction.trim(),
//         shipdate: new Date(shipDate).toISOString(),
//         loadNumber: loadNumber.trim(),
//         statusCode: 0,
//       }];

//       console.log('Create Sales Header Payload:', payload);

//       const response = await createSalesHeader(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         const salesHeaderId = response[0].id;
//         if (salesHeaderId) {
//           toast.success(response[0].message || `Sales Header created successfully! ID: ${salesHeaderId}`, { duration: 4000 });
//           onSalesHeaderCreated(salesHeaderId);

//           // Reset only the user-inputted fields, not the pre-filled ones
//           setSalesDate(new Date().toISOString().split('T')[0]);
//           setPromisedDeliveryDate('');
//           setCarrier('');
//           setVehicleReg('');
//           setSpecialDeliveryInstruction('');
//           setShipDate(new Date().toISOString().split('T')[0]);
//           setContractID(''); // Reset Contract ID
//         } else {
//           toast.error('Sales Header created, but no ID returned. Please check backend.', { duration: 5000 });
//         }
//       } else {
//         const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to create Sales Header.';
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (error: any) {
//       const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred during Sales Header creation.';
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error('Error creating Sales Header:', error);
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [
//     selectedPickslipData, salesDate, customerID, promisedDeliveryDate, carrier,
//     vehicleReg, specialDeliveryInstruction, shipDate, loadNumber, contractID, // Added contractID
//     authHeader, onSalesHeaderCreated, validateForm
//   ]);

//   if (!selectedPickslipData) {
//     return (
//       <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 max-w-lg mx-auto">
//         <h2 className="text-2xl font-bold mb-4">No Pickslip Selected</h2>
//         <p className="mb-4">Please select or look up a pickslip before creating a Sales Header.</p>
//         {/* Button to go back to sales module initial state */}
//         <Button onClick={() => window.location.reload()} variant="outline"> {/* Simple reload for now */}
//           Go Back to Sales Start
//         </Button>
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       transition={{ duration: 0.3 }}
//       className="max-w-3xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700"
//     >
//       <div className="flex items-center justify-center mb-8">
//         <FaClipboard className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
//         <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">Create Sales Header</h1>
//       </div>

//       <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-6">
//         Associated Pickslip Number: <span className="font-mono font-semibold text-blue-700 dark:text-blue-300 break-all">{selectedPickslipData.PickslipNumber}</span>
//       </p>

//       <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         <div className="flex flex-col">
//           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer ID</label>
//           <div className="relative flex items-center border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-700 px-3 py-2">
//             <FaUser className="text-gray-400 dark:text-gray-500 mr-2" />
//             <span className="text-gray-900 dark:text-gray-200 flex-grow">
//               {customerID || 'N/A'}
//             </span>
//           </div>
//           {formErrors.customerID && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{formErrors.customerID}</p>}
//         </div>

//         <div className="flex flex-col">
//           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Load Number (Shipment)</label>
//           <div className="relative flex items-center border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-700 px-3 py-2">
//             <FaTag className="text-gray-400 dark:text-gray-500 mr-2" />
//             <span className="text-gray-900 dark:text-gray-200 flex-grow">
//               {loadNumber || 'N/A'}
//             </span>
//           </div>
//           {formErrors.loadNumber && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{formErrors.loadNumber}</p>}
//         </div>

//         <SubInput
//           label="Contract ID"
//           type="text"
//           value={contractID}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContractID(e.target.value)}
//           placeholder="Enter Contract ID"
//           error={formErrors.contractID}
//           icon={<FaFileContract />}
//           required
//         />

//         <SubInput
//           label="Sales Date"
//           type="date"
//           value={salesDate}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSalesDate(e.target.value)}
//           error={formErrors.salesDate}
//           icon={<FaCalendarAlt />}
//           required
//         />

//         {/* REMOVED: Total Amount and SAP Quantity inputs */}
//         {/* <SubInput ... label="Total Amount" ... /> */}
//         {/* <SubInput ... label="SAP Quantity" ... /> */}

//         <SubInput
//           label="Promised Delivery Date"
//           type="date"
//           value={promisedDeliveryDate}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPromisedDeliveryDate(e.target.value)}
//           error={formErrors.promisedDeliveryDate}
//           icon={<FaCalendarAlt />}
//           required
//         />
//         <SubInput
//           label="Carrier"
//           type="text"
//           value={carrier}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCarrier(e.target.value)}
//           placeholder="Enter Carrier Name"
//           error={formErrors.carrier}
//           icon={<FaTruck />}
//           required
//         />
//         <SubInput
//           label="Vehicle Registration"
//           type="text"
//           value={vehicleReg}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVehicleReg(e.target.value)}
//           placeholder="Enter Vehicle Registration"
//           error={formErrors.vehicleReg}
//           icon={<FaShippingFast />}
//           required
//         />
//         <SubInput
//           label="Special Delivery Instruction"
//           type="text"
//           value={specialDeliveryInstruction}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpecialDeliveryInstruction(e.target.value)}
//           placeholder="Any special instructions"
//           error={formErrors.specialDeliveryInstruction}
//           icon={<FaClipboard />}
//         />
//         <SubInput
//           label="Ship Date"
//           type="date"
//           value={shipDate}
//           onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShipDate(e.target.value)}
//           error={formErrors.shipDate}
//           icon={<FaCalendarAlt />}
//           required
//         />

//         <div className="md:col-span-2 mt-4">
//           <Button
//             type="submit"
//             disabled={isSubmitting}
//             variant="primary"
//             className="w-full py-3 text-lg font-semibold rounded-md shadow-md transition-all duration-300 ease-in-out hover:scale-105"
//             icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />}
//           >
//             {isSubmitting ? 'Creating Sales Header...' : 'Create Sales Header'}
//           </Button>
//         </div>
//       </form>
//     </motion.div>
//   );
// };

// export default CreateSalesHeaderFormNew;

interface CreateSalesHeaderFormNewProps {
  onSalesHeaderCreated: (salesHeaderId: string) => void;
}

const CreateSalesHeaderFormNew: React.FC<CreateSalesHeaderFormNewProps> = ({
  onSalesHeaderCreated,
}) => {
  const { token } = useUserAuth();
  const { selectedPickslipData } = useSalesModuleContext();

  const authHeader = { Authorization: token ? `Bearer ${token}` : "" };

  // Form states
  const [salesDate, setSalesDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [customerID, setCustomerID] = useState<string>(""); // Will be pre-filled from context
  const [promisedDeliveryDate, setPromisedDeliveryDate] = useState<string>(""); // Will be pre-filled from context
  const [carrier, setCarrier] = useState<string>(""); // Will be pre-filled from context
  const [vehicleReg, setVehicleReg] = useState<string>(""); // Will be pre-filled from context
  const [specialDeliveryInstruction, setSpecialDeliveryInstruction] =
    useState<string>(""); // Will be pre-filled from context
  const [shipDate, setShipDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [loadNumber, setLoadNumber] = useState<string>(""); // Will be pre-filled from context
  const [contractID, setContractID] = useState<string>("");

  // UI states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Use useEffect to pre-fill fields from selectedPickslipData
  useEffect(() => {
    if (selectedPickslipData) {
      setCustomerID(selectedPickslipData.CustomerNumber?.toString() || "");
      setLoadNumber(selectedPickslipData.ShipmentNumber || "");
      setPromisedDeliveryDate(
        selectedPickslipData.PromisedDeliveryDate.split("T")[0]
      );
      setCarrier(selectedPickslipData.Carrier || "");
      setVehicleReg(selectedPickslipData.VehicleRegNo || "");
      setSpecialDeliveryInstruction(
        selectedPickslipData.SpecialDeliveryInstructions === "NULL"
          ? ""
          : selectedPickslipData.SpecialDeliveryInstructions || ""
      );
    }
  }, [selectedPickslipData]);

  // Client-side validation logic
  const validateForm = useCallback(() => {
    const errors: { [key: string]: string } = {};

    if (!salesDate) errors.salesDate = "Sales Date is required.";
    if (!shipDate) errors.shipDate = "Ship Date is required.";
    else if (new Date(shipDate) < new Date(new Date().setHours(0, 0, 0, 0))) {
      errors.shipDate = "Ship Date cannot be in the past.";
    }
    if (!contractID.trim()) errors.contractID = "Contract ID is required.";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [salesDate, shipDate, contractID]);

  // Handle form submission
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormErrors({});

      if (!selectedPickslipData || !selectedPickslipData.PickslipHeaderID) {
        toast.error("No pickslip selected. Please select a pickslip first.", {
          duration: 5000,
        });
        return;
      }

      if (!validateForm()) {
        toast.error("Please correct the errors in the form.", {
          duration: 3000,
        });
        return;
      }

      setIsSubmitting(true);
      try {
        const payload: SalesHeaderCreatePayload = [
          {
            pickslipHeaderID: selectedPickslipData.PickslipHeaderID,
            sapContractID: contractID.trim(),
            sapSalesOrderID: "NULL",
            sapSalesOrderObjectID: "NULL",
            sapDeliveryProposalID: "NULL",
            sapOutboundDeliveryID: "NULL",
            sapInvoiceRequestID: "NULL",
            sapInvoiceID: "NULL",
            salesDate: new Date(salesDate).toISOString(),
            customerID: customerID.trim(),
            totalAmount: 0,
            sapQuantity: 0,
            promisedDeliveryDate: new Date(promisedDeliveryDate).toISOString(), // Use pre-filled value
            carrier: carrier.trim(), // Use pre-filled value
            vehicleReg: vehicleReg.trim(), // Use pre-filled value
            specialDeliveryInstruction: specialDeliveryInstruction.trim(), // Use pre-filled value
            shipdate: new Date(shipDate).toISOString(),
            loadNumber: loadNumber.trim(),
            statusCode: 0,
          },
        ];

        console.log("Create Sales Header Payload:", payload);

        const response = await createSalesHeader(payload, authHeader);

        if (response && response[0]?.isSuccess) {
          const salesHeaderId = response[0].id;
          if (salesHeaderId) {
            toast.success(
              response[0].message ||
                `Sales Order created successfully! ID: ${salesHeaderId}`,
              { duration: 4000 }
            );
            onSalesHeaderCreated(salesHeaderId);

            // Reset only the user-inputted fields
            setSalesDate(new Date().toISOString().split("T")[0]);
            setContractID("");
            // Special Delivery Instruction is now read-only, no need to reset its state
            setShipDate(new Date().toISOString().split("T")[0]);
          } else {
            toast.error(
              "Sales Order created, but no ID returned. Please check backend.",
              { duration: 5000 }
            );
          }
        } else {
          const errorMessage =
            (response && response[0]?.errorMessage?.join(", ")) ||
            response[0]?.message ||
            "Failed to create Sales Order.";
          toast.error(errorMessage, { duration: 5000 });
        }
      } catch (error: any) {
        const errMsg =
          error.response?.data?.message ||
          error.message ||
          "An unexpected error occurred during Sales Order creation.";
        toast.error(`Error: ${errMsg}`, { duration: 5000 });
        console.error("Error creating Sales Order:", error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      selectedPickslipData,
      salesDate,
      customerID,
      promisedDeliveryDate,
      carrier,
      vehicleReg,
      specialDeliveryInstruction,
      shipDate,
      loadNumber,
      contractID,
      authHeader,
      onSalesHeaderCreated,
      validateForm,
    ]
  );

  if (!selectedPickslipData) {
    return (
      <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 max-w-lg mx-auto">
        <h2 className="text-2xl font-bold mb-4">No Pickslip Selected</h2>
        <p className="mb-4">
          Please select or look up a pickslip before creating a Sales Order.
        </p>
        <Button onClick={() => window.location.reload()} variant="outline">
          Go Back to Sales Start
        </Button>
      </div>
    );
  }

  // Helper for rendering read-only fields
  const renderReadOnlyField = (
    label: string,
    value: string | number | null | undefined,
    icon: React.ReactElement
  ) => (
    <div className="flex flex-col">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
      </label>
      <div className="relative flex items-center border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-700 px-3 py-2">
        {icon}
        <span className="text-gray-900 dark:text-gray-200 flex-grow">
          {value || "N/A"}
        </span>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700"
    >
      <div className="flex items-center justify-center mb-8">
        <FaClipboard className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">
          Create New Sales Order
        </h1>
      </div>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-6">
        Associated Pickslip Number:{" "}
        <span className="font-mono font-semibold text-blue-700 dark:text-blue-300 break-all">
          {selectedPickslipData.PickslipNumber}
        </span>
      </p>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Read-only fields */}
        {renderReadOnlyField(
          "Customer ID",
          customerID,
          <FaUser className="text-gray-400 dark:text-gray-500 mr-2" />
        )}
        {renderReadOnlyField(
          "Load Number (Shipment)",
          loadNumber,
          <FaTag className="text-gray-400 dark:text-gray-500 mr-2" />
        )}
        {renderReadOnlyField(
          "Carrier",
          carrier,
          <FaTruck className="text-gray-400 dark:text-gray-500 mr-2" />
        )}
        {renderReadOnlyField(
          "Vehicle Registration",
          vehicleReg,
          <FaShippingFast className="text-gray-400 dark:text-gray-500 mr-2" />
        )}
        {renderReadOnlyField(
          "Promised Delivery Date",
          selectedPickslipData.PromisedDeliveryDate
            ? selectedPickslipData.PromisedDeliveryDate.split("T")[0]
            : "N/A",
          <FaCalendarAlt className="text-gray-400 dark:text-gray-500 mr-2" />
        )}
        {renderReadOnlyField(
          "Special Delivery Instruction",
          specialDeliveryInstruction,
          <FaClipboard className="text-gray-400 dark:text-gray-500 mr-2" />
        )}

        {/* Editable fields */}
        <SubInput
          label="Contract ID"
          type="text"
          value={contractID}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setContractID(e.target.value)
          }
          placeholder="Enter Contract ID"
          error={formErrors.contractID}
          icon={<FaFileContract />}
          required
        />

        <SubInput
          label="Sales Date"
          type="date"
          value={salesDate}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSalesDate(e.target.value)
          }
          error={formErrors.salesDate}
          icon={<FaCalendarAlt />}
          required
        />

        <SubInput
          label="Ship Date"
          type="date"
          value={shipDate}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setShipDate(e.target.value)
          }
          error={formErrors.shipDate}
          icon={<FaCalendarAlt />}
          required
        />

        <div className="md:col-span-2 mt-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            variant="primary"
            className="w-full py-3 text-lg font-semibold rounded-md shadow-md transition-all duration-300 ease-in-out hover:scale-105"
            icon={
              isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />
            }
          >
            {isSubmitting
              ? "Finalizing Sales Order..."
              : "Finalize Sales Order"}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreateSalesHeaderFormNew;
