import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FaArrowLeft, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import { getSalesByID, postSales, SalesHeaderResponseCamelCase } from '../../../../../api/sales/salesService';
import { useUserAuth } from '../../../../../context/auth/AuthContext';
import Loader from '../../../../ui/loader/NxtLoader';
import Button from '../../../../ui/button/Button';


// Helper for date/time formatting
// const formatDateTime = (dateString: string | null) => {
//   if (!dateString) return 'N/A';
//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return 'Invalid Date';
//     return date.toLocaleString('en-US', { 
//       year: 'numeric', 
//       month: 'short', 
//       day: 'numeric', 
//       hour: '2-digit', 
//       minute: '2-digit', 
//       hour12: true 
//     });
//   } catch (e) {
//     return 'Invalid Date';
//   }
// };

// const formatDateOnly = (dateString: string | null) => {
//   if (!dateString) return 'N/A';
//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return 'Invalid Date';
//     return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
//   } catch (e) {
//     return 'Invalid Date';
//   }
// };


// const SalesInfoPage: React.FC = () => {
//   const { deliveryNoteNumber } = useParams<{ deliveryNoteNumber: string }>();
//   const navigate = useNavigate();
//   const { token } = useUserAuth();

//   const [salesData, setSalesData] = useState<SalesHeaderResponseCamelCase | null>(null);
//   const [isLoading, setIsLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   const authHeader = useMemo(() => ({ Authorization: token ? `Bearer ${token}` : '' }), [token]);

//   useEffect(() => {
//     const fetchSalesDetails = async () => {
//       if (!deliveryNoteNumber) {
//         setError('Delivery Note Number is missing.');
//         setIsLoading(false);
//         return;
//       }
//       if (!token) {
//         setError('Authentication token is missing.');
//         setIsLoading(false);
//         return;
//       }

//       setIsLoading(true);
//       setError(null);
//       try {
//         const response = await getSalesByID(deliveryNoteNumber, authHeader);
//         if (response && response.length > 0) {
//           setSalesData(response[0]); // Assuming API returns an array, take the first item
//         } else {
//           setError(`Delivery record with Delivery Note Number ${deliveryNoteNumber} not found.`);
//           toast.error(`Delivery record ${deliveryNoteNumber} not found.`, { duration: 5000 });
//         }
//       } catch (err: any) {
//         const errMsg = err.response?.data?.message || err.message || 'An unexpected error occurred.';
//         setError(`Error fetching sales details: ${errMsg}`);
//         toast.error(`Error fetching sales details: ${errMsg}`, { duration: 5000 });
//         console.error('Error fetching sales details:', err);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchSalesDetails();
//   }, [deliveryNoteNumber, token, authHeader]);

//   if (isLoading) {
//     return <Loader message="Loading sales details..." />;
//   }

//   if (error) {
//     return (
//       <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
//         <Button 
//           onClick={() => navigate('/sales-delivery')} 
//           variant="outline" 
//           className="mb-4"
//           icon={<FaArrowLeft className="mr-2" />}
//         >
//           Go Back to Delivery
//         </Button>
//         <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
//           <h2 className="text-2xl font-bold mb-4">Error Loading Delivery Details</h2>
//           <p className="mb-4">{error}</p>
//           <p>Please check the Delivery Note Number or try again later.</p>
//         </div>
//       </div>
//     );
//   }

//   if (!salesData) {
//     return (
//       <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
//         <Button 
//           onClick={() => navigate('/sales-delivery')} 
//           variant="outline" 
//           className="mb-4"
//           icon={<FaArrowLeft className="mr-2" />}
//         >
//           Go Back to Delivery
//         </Button>
//         <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
//           <h2 className="text-2xl font-bold mb-4">Delivery Record Not Found</h2>
//           <p>The delivery record for Delivery Note Number {deliveryNoteNumber} could not be loaded.</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
//       <Button 
//         onClick={() => navigate('/sales-delivery')} 
//         variant="outline" 
//         className="inline-flex items-center px-4 py-2 mb-4 text-sm font-medium text-gray-800 rounded-lg hover:bg-blue-700 transition" 
//         icon={<FaArrowLeft className="mr-2" />}
//       >
//         Go Back
//       </Button>
//       <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">
//         Delivery Details: {salesData.deliveryNoteNumber}
//       </h1>

//       {/* Display Delivery Header Information */}
//       {/* <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
//         Delivery Header
//       </h3> */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300 mb-8">
//         {/* <p>
//           <strong>Delivery Header ID:</strong>{" "}
//           {salesData.salesHeaderID}
//         </p> */}
//         <p>
//           <strong>Delivery Note Number:</strong>{" "}
//           {salesData.deliveryNoteNumber}
//         </p>
//         <p>
//           <strong>Contract ID:</strong> {salesData.sapContractID || "N/A"}
//         </p>
//         <p>
//           <strong>Customer ID:</strong> {salesData.customerID || "N/A"}
//         </p>
//         <p>
//           <strong>Delivery Date:</strong> {formatDateOnly(salesData.salesDate)}
//         </p>
//         <p>
//           <strong>Promised Delivery Date:</strong>{" "}
//           {formatDateOnly(salesData.promisedDeliveryDate)}
//         </p>
//         <p>
//           <strong>Carrier:</strong> {salesData.carrier || "N/A"}
//         </p>
//         <p>
//           <strong>Vehicle Reg No:</strong> {salesData.vehicleReg || "N/A"}
//         </p>
//         <p>
//           <strong>Ship Date:</strong> {formatDateOnly(salesData.shipdate)}
//         </p>
//         <p>
//           <strong>Load Number:</strong> {salesData.loadNumber || "N/A"}
//         </p>
//         <p>
//           <strong>Total Amount:</strong> {salesData.totalAmount?.toFixed(2) || "0.00"}
//         </p>
//         <p>
//           <strong>SAP Quantity:</strong> {salesData.sapQuantity?.toFixed(2) || "0.00"}
//         </p>
//         <p>
//           <strong>Special Delivery Instructions:</strong>{" "}
//           {salesData.specialDeliveryInstruction === "NULL" ? "N/A" : salesData.specialDeliveryInstruction || "N/A"}
//         </p>
//         {/* <p>
//           <strong>Status Code:</strong> {salesData.statusCode}
//         </p>
//         <p>
//           <strong>Failed:</strong> {salesData.failed ? "Yes" : "No"}
//         </p> */}
//         <p>
//           <strong>Is Finished:</strong> {salesData.isFinished ? "Yes" : "No"}
//         </p>
//         <p>
//           <strong>Is Approved:</strong> {salesData.isApproved ? "Yes" : "No"}
//         </p>
//         <p>
//           <strong>Is Canceled:</strong> {salesData.isCanceled ? "Yes" : "No"}
//         </p>
//         <p>
//           <strong>Is Posted:</strong> {salesData.isPosted ? "Yes" : "No"}
//         </p>
//       </div>

//       {/* Display Delivery Details (if any) */}
//       <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
//         Delivery Line Items
//       </h3>
//       {salesData.salesDetails && salesData.salesDetails.length > 0 ? (
//         <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
//           <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
//             <thead className="bg-gray-50 dark:bg-gray-700">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Line No.
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Product ID
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Product Description
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Quantity
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   UOM
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Lot Number
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
//                   Order Number
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
//               {salesData.salesDetails.map((detail, index) => (
//                 <tr 
//                   key={detail.lineNo || index} // Use lineNo or index as key
//                   className="hover:bg-gray-50 dark:hover:bg-gray-700" 
//                 >
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.lineNo}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.productID || "N/A"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.productDescription || "N/A"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.totalQuantity?.toFixed(2) || "0.00"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.uom || "N/A"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.lotNumber === 'NULL' ? 'N/A' : detail.lotNumber || "N/A"}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
//                     {detail.orderNumber === 'NULL' ? 'N/A' : detail.orderNumber || "N/A"}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       ) : (
//         <p className="text-gray-600 dark:text-gray-400 text-sm">
//           No line items found for this sales record.
//         </p>
//       )}
//     </div>
//   );
// };

// export default SalesInfoPage;




const formatDateOnly = (dateString: string | null) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch (e) {
    return "Invalid Date";
  }
};

const SalesInfoPage: React.FC = () => {
  const { deliveryNoteNumber } = useParams<{ deliveryNoteNumber: string }>();
  const navigate = useNavigate();
  const { token } = useUserAuth();

  const [salesData, setSalesData] = useState<SalesHeaderResponseCamelCase | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState<boolean>(false);
  const [showPostButton, setShowPostButton] = useState<boolean>(true);

  const authHeader = useMemo(
    () => ({ Authorization: token ? `Bearer ${token}` : "" }),
    [token]
  );

  const handlePostSales = useCallback(async () => {
    setIsPosting(true);
    try {
      if (!salesData?.salesHeaderID) {
        throw new Error("Cannot post delivery.");
      }
      const response = await postSales([salesData.salesHeaderID], authHeader);
      if (response.status) {
        toast.success(response.message || "Delivery posted to SAP successfully!");
        setShowPostButton(false);
        // Trigger a parent update or refresh if required
      } else {
        const errMsg = response.message || "Failed to post delivery to SAP BYD.";
        toast.error(errMsg);
      }
    } catch (err: any) {
      const errMsg =
        err.message || "An unexpected error occurred during posting.";
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error("Error posting delivery:", err);
    } finally {
      setIsPosting(false);
    }
  }, [salesData?.salesHeaderID, authHeader]);

  useEffect(() => {
    const fetchSalesDetails = async () => {
      if (!deliveryNoteNumber) {
        setError("Delivery Note Number is missing.");
        setIsLoading(false);
        return;
      }
      if (!token) {
        setError("Authentication token is missing.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const response = await getSalesByID(deliveryNoteNumber, authHeader);
        if (response && response.length > 0) {
          setSalesData(response[0]);
        } else {
          setError(
            `Delivery record with Delivery Note Number ${deliveryNoteNumber} not found.`
          );
          toast.error(
            `Delivery record ${deliveryNoteNumber} not found.`,
            { duration: 5000 }
          );
        }
      } catch (err: any) {
        const errMsg =
          err.response?.data?.message || err.message || "An unexpected error occurred.";
        setError(`Error fetching sales details: ${errMsg}`);
        toast.error(`Error fetching sales details: ${errMsg}`, {
          duration: 5000,
        });
        console.error("Error fetching sales details:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSalesDetails();
  }, [deliveryNoteNumber, token, authHeader]);

  if (isLoading) {
    return <Loader message="Loading sales details..." />;
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
        <Button
          onClick={() => navigate("/sales-delivery")}
          variant="outline"
          className="mb-4"
          icon={<FaArrowLeft className="mr-2" />}
        >
          Go Back to Delivery
        </Button>
        <div className="text-center p-8 bg-red-100 dark:bg-red-900 rounded-xl shadow-lg border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200">
          <h2 className="text-2xl font-bold mb-4">Error Loading Delivery Details</h2>
          <p className="mb-4">{error}</p>
          <p>Please check the Delivery Note Number or try again later.</p>
        </div>
      </div>
    );
  }

  if (!salesData) {
    return (
      <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
        <Button
          onClick={() => navigate("/sales-delivery")}
          variant="outline"
          className="mb-4"
          icon={<FaArrowLeft className="mr-2" />}
        >
          Go Back to Delivery
        </Button>
        <div className="text-center p-8 bg-yellow-100 dark:bg-yellow-900 rounded-xl shadow-lg border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200">
          <h2 className="text-2xl font-bold mb-4">Delivery Record Not Found</h2>
          <p>
            The delivery record for Delivery Note Number {deliveryNoteNumber} could not be
            loaded.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 bg-white shadow-lg rounded-lg dark:bg-gray-800">
      {/* Header Row with Back Button and Post Button on the Right */}
      <div className="flex justify-between items-center mb-6">
        <Button
          onClick={() => navigate("/sales-delivery")}
          variant="outline"
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-800 rounded-lg hover:bg-blue-700 transition"
          icon={<FaArrowLeft className="mr-2" />}
        >
          Go Back
        </Button>

        {showPostButton && (
          <Button
            onClick={handlePostSales}
            disabled={isPosting}
            variant="primary"
            icon={
              isPosting ? (
                <FaSpinner className="animate-spin" />
              ) : (
                <FaPaperPlane />
              )
            }
            aria-label="Post Delivery to SAP BYD"
            className="rounded-lg px-6 py-3 shadow-sm"
          >
            {isPosting ? "Posting..." : "Post to SAP"}
          </Button>
        )}
      </div>

      <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">
        Delivery Details: {salesData.deliveryNoteNumber}
      </h1>

      {/* Delivery Header Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300 mb-8">
        <p>
          <strong>Delivery Note Number:</strong> {salesData.deliveryNoteNumber}
        </p>
        <p>
          <strong>Contract ID:</strong> {salesData.sapContractID || "N/A"}
        </p>
        <p>
          <strong>Customer ID:</strong> {salesData.customerID || "N/A"}
        </p>
        <p>
          <strong>Delivery Date:</strong> {formatDateOnly(salesData.salesDate)}
        </p>
        <p>
          <strong>Promised Delivery Date:</strong>{" "}
          {formatDateOnly(salesData.promisedDeliveryDate)}
        </p>
        <p>
          <strong>Carrier:</strong> {salesData.carrier || "N/A"}
        </p>
        <p>
          <strong>Vehicle Reg No:</strong> {salesData.vehicleReg || "N/A"}
        </p>
        <p>
          <strong>Ship Date:</strong> {formatDateOnly(salesData.shipdate)}
        </p>
        <p>
          <strong>Load Number:</strong> {salesData.loadNumber || "N/A"}
        </p>
        <p>
          <strong>Total Amount:</strong> {salesData.totalAmount?.toFixed(2) || "0.00"}
        </p>
        <p>
          <strong>SAP Quantity:</strong> {salesData.sapQuantity?.toFixed(2) || "0.00"}
        </p>
        <p>
          <strong>Special Delivery Instructions:</strong>{" "}
          {salesData.specialDeliveryInstruction === "NULL"
            ? "N/A"
            : salesData.specialDeliveryInstruction || "N/A"}
        </p>
        <p>
          <strong>Is Finished:</strong> {salesData.isFinished ? "Yes" : "No"}
        </p>
        <p>
          <strong>Is Approved:</strong> {salesData.isApproved ? "Yes" : "No"}
        </p>
        <p>
          <strong>Is Canceled:</strong> {salesData.isCanceled ? "Yes" : "No"}
        </p>
        <p>
          <strong>Is Posted:</strong> {salesData.isPosted ? "Yes" : "No"}
        </p>
      </div>

      {/* Delivery Line Items */}
      <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
        Delivery Line Items
      </h3>
      {salesData.salesDetails && salesData.salesDetails.length > 0 ? (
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
                  Product Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                  UOM
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                  Lot Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                  Order Number
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
              {salesData.salesDetails.map((detail, index) => (
                <tr
                  key={detail.lineNo || index}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.lineNo}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.productID || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.productDescription || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.totalQuantity?.toFixed(2) || "0.00"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.uom || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.lotNumber === "NULL" ? "N/A" : detail.lotNumber || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                    {detail.orderNumber === "NULL" ? "N/A" : detail.orderNumber || "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          No line items found for this sales record.
        </p>
      )}
    </div>
  );
};

export default SalesInfoPage;
