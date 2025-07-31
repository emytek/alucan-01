import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast, Toaster } from "sonner";
import {
  FaArrowLeft,
  FaClipboardList,
  FaBarcode,
} from "react-icons/fa";
import { useUserAuth } from "../../../../../context/auth/AuthContext";
import {
  getPickslipByID,
  PickslipHeaderCamelCase
} from "../../../../../api/sales/salesService";
import Loader from "../../../../ui/loader/NxtLoader";
import Button from "../../../../ui/button/Button";



const PickslipDetailsPage: React.FC = () => {
    const { pickslipNumber } = useParams<{ pickslipNumber: string }>();
    const navigate = useNavigate();
    const { token } = useUserAuth();
  
    const [pickslipData, setPickslipData] = useState<PickslipHeaderCamelCase | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
  
    const authHeader = useMemo(() => ({
      Authorization: token ? `Bearer ${token}` : '',
    }), [token]);
  
    useEffect(() => {
      const fetchPickslipDetails = async () => {
        if (!pickslipNumber) {
          setError('Pickslip Number not provided in URL.');
          setIsLoading(false);
          toast.error('Pickslip number is missing.', { duration: 3000 });
          return;
        }
        if (!token) {
          setError('Authentication token is missing. Please log in.');
          setIsLoading(false);
          toast.error('Authentication required to view pickslip details.', {
            duration: 3000,
          });
          return;
        }
  
        setIsLoading(true);
        setError(null);
        try {
          const responseArray = await getPickslipByID(pickslipNumber, authHeader); 
          
          if (Array.isArray(responseArray) && responseArray.length > 0) {
            setPickslipData(responseArray[0]); 
          } else {
            setError(`Pickslip with number ${pickslipNumber} not found.`);
            toast.error(`Pickslip with number ${pickslipNumber} not found.`, { duration: 5000 });
          }
        } catch (err: any) {
          const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
          setError(`Error fetching pickslip details: ${errMsg}`);
          toast.error(`Error: ${errMsg}`, { duration: 5000 });
          console.error('Error fetching pickslip details:', err);
        } finally {
          setIsLoading(false);
        }
      };
  
      fetchPickslipDetails();
    }, [pickslipNumber, token, authHeader]); 
  
    const formatDate = (dateString: string) => {
      if (!dateString) return 'N/A';
      try {
        return new Date(dateString).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      } catch {
        return dateString;
      }
    };
  
    const formatTime = (timeString: string) => {
      if (!timeString) return 'N/A';
      try {
        const [hours, minutes, seconds] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours || '0'), parseInt(minutes || '0'), parseInt(seconds || '0'));
        return date.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
      } catch {
        return timeString;
      }
    }
  
    if (isLoading) {
      return (
        <Loader message={`Loading details for Pickslip #${pickslipNumber}...`} />
      );
    }
  
    if (error) {
      return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 flex flex-col items-center justify-center">
          <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-4">Error</h2>
            <p className="mb-4">{error}</p>
            <Button onClick={() => navigate('/pickslip')} variant="outline">
              Go Back to Pickslips
            </Button>
          </div>
        </div>
      );
    }
  
    if (!pickslipData) {
      return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 p-6 sm:p-10 flex flex-col items-center justify-center">
          <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 max-w-lg w-full">
            <h2 className="text-2xl font-bold mb-4">Pickslip Not Found</h2>
            <p className="mb-4">
              The pickslip with number {pickslipNumber} could not be retrieved or
              does not exist.
            </p>
            <Button onClick={() => navigate('/pickslip')} variant="outline">
              Go Back to Pickslips
            </Button>
          </div>
        </div>
      );
    }
  
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800"
      >
        <Button
          onClick={() => navigate('/pickslip')}
          className="inline-flex items-center px-4 py-2 mb-4 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          icon={<FaArrowLeft className="mr-2" />}
        >
          Go Back
        </Button>
        <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white flex items-center">
          <FaClipboardList className="mr-3 text-blue-600 dark:text-blue-400" />
          Pickslip Details: {pickslipData.pickslipNumber} {/* Corrected casing */}
        </h1>
  
        {/* Display Pickslip Header Information */}
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
          Pickslip Header
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-700 dark:text-gray-300 mb-8">
          {/* <p><strong>Pickslip Header ID:</strong>{" "}
            <span className="font-mono break-all">{pickslipData.pickslipHeaderID}</span> 
          </p> */}
          <p><strong>Customer Number:</strong> {pickslipData.customerNumber ?? 'N/A'}</p> 
          <p><strong>Pickslip Date:</strong>{" "}
            {formatDate(pickslipData.pickslipDate)} {/* Corrected casing */}
          </p>
          <p><strong>Pickslip Time:</strong>{" "}
            {formatTime(pickslipData.pickslipTime)} {/* Corrected casing */}
          </p>
          <p><strong>Shipment Number:</strong> {pickslipData.shipmentNumber}</p> {/* Corrected casing */}
          <p><strong>Load Number:</strong> {pickslipData.loadNumber}</p> {/* Corrected casing */}
          <p><strong>Order Number:</strong> {pickslipData.orderNumber}</p> {/* Corrected casing */}
          <p><strong>Carrier:</strong> {pickslipData.carrier}</p> {/* Corrected casing */}
          <p><strong>Vehicle Reg. No:</strong> {pickslipData.vehicleRegNo}</p> {/* Corrected casing */}
          <p><strong>Special Delivery Instructions:</strong>{" "}
            {pickslipData.specialDeliveryInstructions === "NULL"
              ? "N/A"
              : pickslipData.specialDeliveryInstructions ?? 'N/A'} 
          </p>
          <p><strong>Promised Delivery Date:</strong>{" "}
            {formatDate(pickslipData.promisedDeliveryDate)} {/* Corrected casing */}
          </p>
          <p><strong>Location:</strong> {pickslipData.location}</p> {/* Corrected casing */}
          <p><strong>Picked From Location:</strong>{" "}
            {pickslipData.pickedFromLocation || "N/A"} {/* Corrected casing */}
          </p>
          <p><strong>Lot Number:</strong> {pickslipData.lotNumber || "N/A"}</p> {/* Corrected casing */}
          <p><strong>Picked Lot Number:</strong>{" "}
            {pickslipData.pickedLotNumber || "N/A"} {/* Corrected casing */}
          </p>
          <p><strong>Quantity:</strong> {pickslipData.quantity?.toFixed(3) ?? 'N/A'}</p> {/* Corrected casing */}
          <p><strong>UOM:</strong> {pickslipData.uom}</p> {/* Corrected casing */}
          <p><strong>Quantity Per Pallet:</strong>{" "}
            {pickslipData.quantityPerPallet?.toFixed(3) ?? 'N/A'} {/* Corrected casing */}
          </p>
          <p><strong>Pick Quantity Per Pack:</strong>{" "}
            {pickslipData.pickQuantityPerPack?.toFixed(3) ?? 'N/A'} {/* Corrected casing */}
          </p>
          <p><strong>Number Of Packs:</strong> {pickslipData.numberOfPacks ?? 'N/A'}</p> {/* Corrected casing */}
          <p><strong>Number Of Packs Picked:</strong>{" "}
            {pickslipData.numberOfPacksPicked || "N/A"} {/* Corrected casing */}
          </p>
          <p><strong>Total Quantity Picked:</strong>{" "}
            {pickslipData.totalQuantityPicked?.toFixed(3) || "N/A"} {/* Corrected casing */}
          </p>
          <p><strong>Product ID:</strong> {pickslipData.productID || "N/A"}</p> {/* Corrected casing */}
          <p><strong>Product Description:</strong>{" "}
            {pickslipData.productDescription || "N/A"} {/* Corrected casing */}
          </p>
        </div>
  
        {/* Display Pickslip Details (Scanned Items) */}
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <FaBarcode className="mr-2 text-blue-600 dark:text-blue-400" /> Scanned
          Pickslip Entries
        </h3>
        {pickslipData.pickslipDetails &&
        pickslipData.pickslipDetails.length > 0 ? (
          <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                    Line No.
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                    Product ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                    Identified Stock ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                    UOM
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                {pickslipData.pickslipDetails.map((detail) => (
                  <tr
                    key={detail.pickslipDetailID} /* Corrected casing */
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {detail.lineNo} {/* Corrected casing */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {detail.productID} {/* Corrected casing */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {detail.identifiedStockID} {/* Corrected casing */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {detail.quantity?.toFixed(3) ?? 'N/A'} {/* Corrected casing */}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {detail.uom} {/* Corrected casing */}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            No scanned pickslip entries found for this pickslip.
          </p>
        )}
        <Toaster position="top-right" richColors />
      </motion.div>
    );
  };
  
  export default PickslipDetailsPage;

