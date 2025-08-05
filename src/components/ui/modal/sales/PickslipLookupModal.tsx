import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { FaSearch, FaSpinner, FaClipboardList, FaTimes } from 'react-icons/fa'; // FaSpinner is already there
import { useUserAuth } from '../../../../context/auth/AuthContext';
// Corrected import to use the PascalCase interface for context and CamelCase for API response
import { useSalesModuleContext, PickslipData } from '../../../../context/sales/SalesModuleContext'; 
import { getPickslipByID, PickslipHeaderCamelCase } from '../../../../api/sales/salesService'; // Import the CamelCase API response type
import SubInput from '../../../form/input/SubInput';
import Button from '../../button/Button';


interface PickslipLookupModalProps {
    onPickslipFound: () => void;
    onClose: () => void;
  }
  
//   const PickslipLookupModal: React.FC<PickslipLookupModalProps> = ({ onPickslipFound, onClose }) => {
//     const [pickslipNumber, setPickslipNumber] = useState<string>('');
//     const [isLoading, setIsLoading] = useState<boolean>(false);
//     const [error, setError] = useState<string | null>(null);
  
//     const { token } = useUserAuth();
//     const { setSelectedPickslipData } = useSalesModuleContext();
  
//     const authHeader = useMemo(() => ({ Authorization: token ? `Bearer ${token}` : '' }), [token]);
  
//     const handleSearch = async (e: React.FormEvent) => {
//       e.preventDefault();
//       setError(null);
  
//       if (!pickslipNumber.trim()) {
//         setError('Pickslip Number is required.');
//         toast.error('Please enter a Pickslip Number.', { duration: 3000 });
//         return;
//       }
  
//       const parsedPickslipNumber = parseInt(pickslipNumber.trim());
//       if (isNaN(parsedPickslipNumber) || parsedPickslipNumber <= 0) {
//         setError('Invalid Pickslip Number. Please enter a positive number.');
//         toast.error('Invalid Pickslip Number.', { duration: 3000 });
//         return;
//       }
  
//       setIsLoading(true);
//       try {
//         const responseArray = await getPickslipByID(pickslipNumber.trim(), authHeader);
  
//         if (Array.isArray(responseArray) && responseArray.length > 0) {
//           const apiPickslipData: PickslipHeaderCamelCase = responseArray[0];
  
//           const transformedPickslipData: PickslipData = {
//             PickslipHeaderID: apiPickslipData.pickslipHeaderID,
//             CustomerNumber: apiPickslipData.customerNumber ?? null,
//             PickslipNumber: apiPickslipData.pickslipNumber,
//             PickslipDate: apiPickslipData.pickslipDate,
//             PickslipTime: apiPickslipData.pickslipTime,
//             ShipmentNumber: apiPickslipData.shipmentNumber ?? null,
//             LoadNumber: apiPickslipData.loadNumber ?? null,
//             OrderNumber: apiPickslipData.orderNumber ?? null,
//             Carrier: apiPickslipData.carrier ?? null,
//             VehicleRegNo: apiPickslipData.vehicleRegNo ?? null,
//             SpecialDeliveryInstructions: apiPickslipData.specialDeliveryInstructions === "NULL" ? null : apiPickslipData.specialDeliveryInstructions ?? null,
//             PromisedDeliveryDate: apiPickslipData.promisedDeliveryDate,
//             Location: apiPickslipData.location ?? null,
//             PickedFromLocation: apiPickslipData.pickedFromLocation ?? null,
//             LotNumber: apiPickslipData.lotNumber === "NULL" ? null : apiPickslipData.lotNumber ?? null,
//             PickedLotNumber: apiPickslipData.pickedLotNumber === "NULL" ? null : apiPickslipData.pickedLotNumber ?? null,
//             Quantity: apiPickslipData.quantity ?? null,
//             UOM: apiPickslipData.uom ?? null,
//             QuantityPerPallet: apiPickslipData.quantityPerPallet ?? null,
//             PickQuantityPerPack: apiPickslipData.pickQuantityPerPack ?? null,
//             NumberOfPacks: apiPickslipData.numberOfPacks ?? null,
//             NumberOfPacksPicked: apiPickslipData.numberOfPacksPicked ?? null,
//             TotalQuantityPicked: apiPickslipData.totalQuantityPicked ?? null,
//             ProductID: apiPickslipData.productID ?? null,
//             ProductDescription: apiPickslipData.productDescription ?? null,
//           };
  
//           setSelectedPickslipData(transformedPickslipData);
//           onPickslipFound();
//         } else {
//           const errorMessage = `Pickslip with number ${pickslipNumber} not found.`;
//           setError(errorMessage);
//           toast.error(errorMessage, { duration: 5000 });
//         }
//       } catch (err: any) {
//         const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
//         setError(`Error: ${errMsg}`);
//         toast.error(`Error searching pickslip: ${errMsg}`, { duration: 5000 });
//         console.error('Error fetching pickslip:', err);
//       } finally {
//         setIsLoading(false);
//       }
//     };
  
//     return (
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         transition={{ duration: 0.3 }}
//         className="fixed inset-0 bg-black/50 bg-opacity-50 dark:bg-opacity-75 flex justify-center items-center z-50 p-4"
//         onClick={onClose}
//       >
//         <motion.div
//           initial={{ y: "-100vh", opacity: 0, scale: 0.8 }}
//           animate={{ y: "0", opacity: 1, scale: 1 }}
//           exit={{ y: "100vh", opacity: 0, scale: 0.8 }}
//           transition={{
//             type: "spring",
//             stiffness: 260,
//             damping: 20
//           }}
//           className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full border border-gray-200 dark:border-gray-700 relative"
//           onClick={(e) => e.stopPropagation()}
//         >
//           {/* Close Button */}
//           <Button
//             onClick={onClose}
//             variant="ghost"
//             className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
//             icon={<FaTimes className="h-5 w-5" />}
//             title="Close"
//           />
  
//           <div className="flex flex-col items-center justify-center mb-6">
//             <FaClipboardList className="text-5xl text-blue-600 dark:text-blue-400 mb-4" />
//             <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-300 text-center">
//               Find Pickslip for Sales
//             </h2>
//             <p className="text-gray-600 dark:text-gray-400 text-center mt-2">
//               Enter the Pickslip Number to proceed with Sales Header creation.
//             </p>
//           </div>
  
//           <form onSubmit={handleSearch} className="space-y-4">
//             <SubInput
//               label="Pickslip Number"
//               type="text"
//               value={pickslipNumber}
//               onChange={(e) => {
//                 setPickslipNumber(e.target.value);
//                 setError(null);
//               }}
//               placeholder="e.g., 12345"
//               error={error ?? undefined}
//               icon={<FaSearch />}
//               required
//             />
//             <Button
//               type="submit"
//               disabled={isLoading}
//               variant="primary"
//               className="w-full py-3 text-lg font-semibold rounded-md shadow-md transition-all duration-300 ease-in-out hover:scale-105"
//               icon={isLoading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
//             >
//               {isLoading ? 'Searching...' : 'Find Pickslip'}
//             </Button>
//           </form>
//         </motion.div>
//       </motion.div>
//     );
//   };
  
//   export default PickslipLookupModal;
  

const PickslipLookupModal: React.FC<PickslipLookupModalProps> = ({ onPickslipFound, onClose }) => {
    const [pickslipNumber, setPickslipNumber] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
  
    const { token } = useUserAuth();
    const { setSelectedPickslipData } = useSalesModuleContext();
  
    const authHeader = useMemo(() => ({ Authorization: token ? `Bearer ${token}` : '' }), [token]);
  
    const handleSearch = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
  
      if (!pickslipNumber.trim()) {
        setError('Pickslip Number is required.');
        toast.error('Please enter a Pickslip Number.', { duration: 3000 });
        return;
      }
  
      const parsedPickslipNumber = parseInt(pickslipNumber.trim());
      if (isNaN(parsedPickslipNumber) || parsedPickslipNumber <= 0) {
        setError('Invalid Pickslip Number. Please enter a positive number.');
        toast.error('Invalid Pickslip Number.', { duration: 3000 });
        return;
      }
  
      setIsLoading(true);
      try {
        // Assuming the API now returns a customerName field
        const responseArray = await getPickslipByID(pickslipNumber.trim(), authHeader);
  
        if (Array.isArray(responseArray) && responseArray.length > 0) {
          const apiPickslipData: PickslipHeaderCamelCase = responseArray[0];
          
          // This is where we assume customerName is available from the API and map it
          const transformedPickslipData: PickslipData = {
            PickslipHeaderID: apiPickslipData.pickslipHeaderID,
            CustomerNumber: apiPickslipData.customerNumber ?? null,
            CustomerName: apiPickslipData.customerName ?? null, // ADDED: New field for customer name
            PickslipNumber: apiPickslipData.pickslipNumber,
            PickslipDate: apiPickslipData.pickslipDate,
            PickslipTime: apiPickslipData.pickslipTime,
            ShipmentNumber: apiPickslipData.shipmentNumber ?? null,
            LoadNumber: apiPickslipData.loadNumber ?? null,
            OrderNumber: apiPickslipData.orderNumber ?? null,
            Carrier: apiPickslipData.carrier ?? null,
            VehicleRegNo: apiPickslipData.vehicleRegNo ?? null,
            SpecialDeliveryInstructions: apiPickslipData.specialDeliveryInstructions === "NULL" ? null : apiPickslipData.specialDeliveryInstructions ?? null,
            PromisedDeliveryDate: apiPickslipData.promisedDeliveryDate,
            Location: apiPickslipData.location ?? null,
            PickedFromLocation: apiPickslipData.pickedFromLocation ?? null,
            LotNumber: apiPickslipData.lotNumber === "NULL" ? null : apiPickslipData.lotNumber ?? null,
            PickedLotNumber: apiPickslipData.pickedLotNumber === "NULL" ? null : apiPickslipData.pickedLotNumber ?? null,
            Quantity: apiPickslipData.quantity ?? null,
            UOM: apiPickslipData.uom ?? null,
            QuantityPerPallet: apiPickslipData.quantityPerPallet ?? null,
            PickQuantityPerPack: apiPickslipData.pickQuantityPerPack ?? null,
            NumberOfPacks: apiPickslipData.numberOfPacks ?? null,
            NumberOfPacksPicked: apiPickslipData.numberOfPacksPicked ?? null,
            TotalQuantityPicked: apiPickslipData.totalQuantityPicked ?? null,
            ProductID: apiPickslipData.productID ?? null,
            ProductDescription: apiPickslipData.productDescription ?? null,
          };
  
          setSelectedPickslipData(transformedPickslipData);
          onPickslipFound();
        } else {
          const errorMessage = `Pickslip with number ${pickslipNumber} not found.`;
          setError(errorMessage);
          toast.error(errorMessage, { duration: 5000 });
        }
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
        setError(`Error: ${errMsg}`);
        toast.error(`Error searching pickslip: ${errMsg}`, { duration: 5000 });
        console.error('Error fetching pickslip:', err);
      } finally {
        setIsLoading(false);
      }
    };
  
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 bg-black/50 bg-opacity-50 dark:bg-opacity-75 flex justify-center items-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: "-100vh", opacity: 0, scale: 0.8 }}
          animate={{ y: "0", opacity: 1, scale: 1 }}
          exit={{ y: "100vh", opacity: 0, scale: 0.8 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 20
          }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full border border-gray-200 dark:border-gray-700 relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <Button
            onClick={onClose}
            variant="ghost"
            className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            icon={<FaTimes className="h-5 w-5" />}
            title="Close"
          />
  
          <div className="flex flex-col items-center justify-center mb-6">
            <FaClipboardList className="text-5xl text-blue-600 dark:text-blue-400 mb-4" />
            <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-300 text-center">
              Find Pickslip for Delivery
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-center mt-2">
              Enter the Pickslip Number to proceed with Delivery creation.
            </p>
          </div>
  
          <form onSubmit={handleSearch} className="space-y-4">
            <SubInput
              label="Pickslip Number"
              type="text"
              value={pickslipNumber}
              onChange={(e) => {
                setPickslipNumber(e.target.value);
                setError(null);
              }}
              placeholder="e.g., 12345"
              error={error ?? undefined}
              icon={<FaSearch />}
              required
            />
            <Button
              type="submit"
              disabled={isLoading}
              variant="primary"
              className="w-full py-3 text-lg font-semibold rounded-md shadow-md transition-all duration-300 ease-in-out hover:scale-105"
              icon={isLoading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
            >
              {isLoading ? 'Searching...' : 'Find Pickslip'}
            </Button>
          </form>
        </motion.div>
      </motion.div>
    );
  };
  
  export default PickslipLookupModal;
  