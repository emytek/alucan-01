
// import axiosInstance from "../axiosInstance";

import axiosInstance from "../axiosInstance";

// // Keep ApiResponse for other endpoints that use this wrapper structure
// interface ApiResponse<T> {
//     isSuccess: boolean;
//     message: string;
//     id: string | null;
//     messageList: string[] | null;
//     jObject: T | null; 
//     jToken: T | null; 
//     errorMessage: string[];
//     periodOpen: boolean;
//     data: T | null; 
//   }
  
//   // NEW INTERFACE: For responses from /api/pickslip/get-all-pickslip (PascalCase headers)
//   export interface PickslipHeaderPascalCase {
//       PickslipHeaderID: string;
//       CustomerNumber: number | null; 
//       PickslipNumber: number;
//       PickslipDate: string;
//       PickslipTime: string;
//       ShipmentNumber: string;
//       LoadNumber: string;
//       OrderNumber: string;
//       Carrier: string;
//       VehicleRegNo: string;
//       SpecialDeliveryInstructions: string | null; 
//       PromisedDeliveryDate: string;
//       Location: string;
//       PickedFromLocation: string | null; 
//       LotNumber: string | null; 
//       PickedLotNumber: string | null; 
//       Quantity: number | null; 
//       UOM: string;
//       QuantityPerPallet: number | null; 
//       PickQuantityPerPack: number | null; 
//       NumberOfPacks: number | null; 
//       NumberOfPacksPicked: number | null; 
//       TotalQuantityPicked: number | null; 
//       ProductID: string | null; 
//       ProductDescription: string | null; 
//       // Assuming pickslipDetails array itself remains camelCase keys even if parent is Pascal,
//       // based on common API patterns and your previous JSON snippets.
//       pickslipDetails: Array<{
//         pickslipDetailID: string; 
//         pickslipHeaderID: string; 
//         lineNo: number; 
//         productID: string; 
//         identifiedStockID: string; 
//         quantity: number | null; 
//         uom: string; 
//       }>;
//   }
  
//   // RENAMED INTERFACE: Formerly PickslipLookupResponseJToken, now for /api/pickslip/get-pickslip-by-ID (camelCase headers)
//   export interface PickslipHeaderCamelCase {
//       pickslipHeaderID: string;
//       customerNumber: number | null; 
//       pickslipNumber: number;
//       pickslipDate: string;
//       pickslipTime: string;
//       shipmentNumber: string;
//       loadNumber: string;
//       orderNumber: string;
//       carrier: string;
//       vehicleRegNo: string;
//       specialDeliveryInstructions: string | null; 
//       promisedDeliveryDate: string;
//       location: string;
//       pickedFromLocation: string | null; 
//       lotNumber: string | null; 
//       pickedLotNumber: string | null; 
//       quantity: number | null; 
//       uom: string;
//       quantityPerPallet: number | null; 
//       pickQuantityPerPack: number | null; 
//       numberOfPacks: number | null; 
//       numberOfPacksPicked: number | null; 
//       totalQuantityPicked: number | null; 
//       productID: string | null; 
//       productDescription: string | null; 
//       pickslipDetails: Array<{
//         pickslipDetailID: string; 
//         pickslipHeaderID: string; 
//         lineNo: number; 
//         productID: string; 
//         identifiedStockID: string; 
//         quantity: number | null; 
//         uom: string; 
//       }>;
//   }
  
  
//   // Type for the response when getting ALL pickslips
//   // This endpoint is assumed to return ApiResponse with jToken holding an array of PickslipHeaderPascalCase
//   export type AllPickslipsResponseJToken = PickslipHeaderPascalCase[];
  
//   // Type for additional items API response (unchanged)
//   export interface AdditionalItem {
//     ProductId: string;
//     ProductNumber: string;
//     ProductDescription: string;
//     ProductQuanitiy: number; 
//     UOM: string;
//   }
  
//   // Type for Sales Details Payload (unchanged)
//   export interface SalesDetailPayload {
//     lineNo: number;
//     salesHeaderID: string;
//     productID: string;
//     productDescription: string;
//     lotNumber: string | 'NULL';
//     orderNumber: string | 'NULL';
//     customerOrderNumber: string | 'NULL';
//     uom: string;
//     quantityPerPallet: number;
//     numberOfPacks: number;
//     totalQuantity: number;
//   }
  
//   export interface SalesDetailsCreatePayload {
//       salesHeaderID: string;
//       saleDetails: SalesDetailPayload[];
//   }
  
//   // Fetch all pickslip headers: returns ApiResponse where jToken contains PickslipHeaderPascalCase[]
//   export const getAllPickslips = async (authHeader: { Authorization: string }) => {
//       try {
//         const response = await axiosInstance.get<ApiResponse<AllPickslipsResponseJToken>>(
//           '/api/pickslip/get-all-pickslip',
//           { headers: authHeader }
//         );
//         // Assuming the actual array data is inside response.data.jToken as per previous AllPickslips response
//         // If your backend returns the array directly, remove .jToken
//         return response.data; 
//       } catch (error) {
//         console.error('Error fetching all pickslips:', error);
//         throw error;
//       }
//   };
  
//   // getPickslipByID now expects and returns PickslipHeaderCamelCase[] directly (as previously determined)
//   export const getPickslipByID = async (pickslipNumber: string, authHeader: { Authorization: string }): Promise<PickslipHeaderCamelCase[]> => {
//       try {
//         const response = await axiosInstance.get<PickslipHeaderCamelCase[]>( // Direct array of camelCase objects
//           `/api/pickslip/get-pickslip-by-ID?pickslipNumber=${pickslipNumber}`,
//           { headers: authHeader }
//         );
//         return response.data; 
//       } catch (error) {
//         console.error('Error fetching pickslip by ID:', error);
//         throw error;
//       }
//     };
  
//   // Other sales-related API functions (unchanged for brevity)
//   export const getAdditionalItems = async (authHeader: { Authorization: string }) => {
//     try {
//       const response = await axiosInstance.get<ApiResponse<{Data: AdditionalItem[]}>>(
//         '/api/v1/sales/get-additional-items',
//         { headers: authHeader }
//       );
//       return response.data;
//     } catch (error) {
//       console.error('Error fetching additional items:', error);
//       throw error;
//     }
//   };
  
//   export const addSalesDetails = async (payload: SalesDetailsCreatePayload[], authHeader: { Authorization: string }) => {
//     try {
//       const response = await axiosInstance.post<ApiResponse<any>[]>(
//         '/api/v1/sales/add-sales-details',
//         payload,
//         { headers: authHeader }
//       );
//       return response.data;
//     } catch (error) {
//       console.error('Error adding sales details:', error);
//       throw error;
//     }
//   };
  

// Keep ApiResponse for other endpoints that use this wrapper structure
interface ApiResponse<T> {
    isSuccess: boolean;
    message: string;
    id: string | null;
    messageList: string[] | null;
    jObject: T | null; 
    jToken: T | null; 
    errorMessage: string[];
    periodOpen: boolean;
    data: T | null; 
  }
  
// NEW INTERFACE: For responses from /api/pickslip/get-all-pickslip (PascalCase headers)
export interface PickslipHeaderPascalCase {
    PickslipHeaderID: string;
    CustomerNumber: number | null; 
    PickslipNumber: number;
    PickslipDate: string;
    PickslipTime: string;
    ShipmentNumber: string;
    LoadNumber: string;
    OrderNumber: string;
    Carrier: string;
    VehicleRegNo: string;
    SpecialDeliveryInstructions: string | null; 
    PromisedDeliveryDate: string;
    Location: string;
    PickedFromLocation: string | null; 
    LotNumber: string | null; 
    PickedLotNumber: string | null; 
    Quantity: number | null; 
    UOM: string;
    QuantityPerPallet: number | null; 
    PickQuantityPerPack: number | null; 
    NumberOfPacks: number | null; 
    NumberOfPacksPicked: number | null; 
    TotalQuantityPicked: number | null; 
    ProductID: string | null; 
    ProductDescription: string | null; 
    pickslipDetails: Array<{
      pickslipDetailID: string; 
      pickslipHeaderID: string; 
      lineNo: number; 
      productID: string; 
      identifiedStockID: string; 
      quantity: number | null; 
      uom: string; 
    }>;
}

// RENAMED INTERFACE: Formerly PickslipLookupResponseJToken, now for /api/pickslip/get-pickslip-by-ID (camelCase headers)
export interface PickslipHeaderCamelCase {
    pickslipHeaderID: string;
    customerNumber: number | null; 
    customerName: string | null; 
    pickslipNumber: number;
    pickslipDate: string;
    pickslipTime: string;
    shipmentNumber: string;
    loadNumber: string;
    orderNumber: string;
    carrier: string;
    vehicleRegNo: string;
    specialDeliveryInstructions: string | null; 
    promisedDeliveryDate: string;
    location: string;
    pickedFromLocation: string | null; 
    lotNumber: string | null; 
    pickedLotNumber: string | null; 
    quantity: number | null; 
    uom: string;
    quantityPerPallet: number | null; 
    pickQuantityPerPack: number | null; 
    numberOfPacks: number | null; 
    numberOfPacksPicked: number | null; 
    totalQuantityPicked: number | null; 
    productID: string | null; 
    productDescription: string | null; 
    pickslipDetails: Array<{
      pickslipDetailID: string; 
      pickslipHeaderID: string; 
      lineNo: number; 
      productID: string; 
      identifiedStockID: string; 
      quantity: number | null; 
      uom: string; 
    }>;
}
   
  // Type for the response when getting ALL pickslips
  export type AllPickslipsResponseJToken = PickslipHeaderPascalCase[];
  
  // Type for additional items API response (unchanged)
  export interface AdditionalItem {
    ProductId: string;
    ProductNumber: string;
    ProductDescription: string;
    ProductQuanitiy: number; 
    UOM: string;
  }
  
  // KEY FIX: Updated SalesDetailPayload to allow null for relevant fields
  export interface SalesDetailPayload {
    lineNo: number;
    salesHeaderID: string;
    productID: string | null; // Can be null
    productDescription: string | null; // Can be null
    lotNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
    orderNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
    customerOrderNumber: string | 'NULL' | null; // Can be 'NULL' string or actual null
    uom: string | null; // Can be null
    quantityPerPallet: number;
    numberOfPacks: number;
    totalQuantity: number;
  }
  
  export interface SalesDetailsCreatePayload {
      salesHeaderID: string;
      saleDetails: SalesDetailPayload[];
  }

export interface SalesHeaderResponseCamelCase {
    salesHeaderID: string;
    pickslipHeaderID: string | null;
    sapContractID: string | null;
    sapSalesOrderID: string | null;
    sapSalesOrderObjectID: string | null;
    sapDeliveryProposalID: string | null;
    sapOutboundDeliveryID: string | null;
    sapInvoiceRequestID: string | null;
    sapInvoiceID: string | null;
    salesDate: string;
    customerID: string;
    customerName: string;
    totalAmount: number;
    sapQuantity: number;
    promisedDeliveryDate: string | null;
    carrier: string | null;
    vehicleReg: string | null;
    specialDeliveryInstruction: string | null;
    deliveryNoteNumber: number;
    shipdate: string;
    loadNumber: string | null;
    statusCode: number;
    failed: boolean;
    isFinished: boolean;
    finishedBy: string | null;
    isApproved: boolean;
    approvedBy: string | null;
    isCanceled: boolean;
    canceledBy: string | null;
    isPosted: boolean;
    salesDetails: SalesDetailPayload[]; // Assuming this is the same as the payload type
}

export interface OptionalAdditionalItem {
    ProductId: string;
    ProductNumber: string;
    ProductDescription: string;
    ProductQuanitiy: number;
    UOM: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Fetch all pickslip headers: returns ApiResponse where jToken contains PickslipHeaderPascalCase[]
  export const getAllPickslips = async (authHeader: { Authorization: string }) => {
      try {
        const response = await axiosInstance.get<ApiResponse<AllPickslipsResponseJToken>>(
          '/api/pickslip/get-all-pickslip',
          { headers: authHeader }
        );
        return response.data; 
      } catch (error) {
        console.error('Error fetching all pickslips:', error);
        throw error;
      }
  };
  
  // getPickslipByID now expects and returns PickslipHeaderCamelCase[] directly
  export const getPickslipByID = async (pickslipNumber: string, authHeader: { Authorization: string }): Promise<PickslipHeaderCamelCase[]> => {
      try {
        const response = await axiosInstance.get<PickslipHeaderCamelCase[]>( 
          `/api/pickslip/get-pickslip-by-ID?pickslipNumber=${pickslipNumber}`,
          { headers: authHeader }
        );
        return response.data; 
      } catch (error) {
        console.error('Error fetching pickslip by ID:', error);
        throw error;
      }
    };
  
  // Other sales-related API functions (unchanged for brevity)
  export const getAdditionalItems = async (authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.get<ApiResponse<{Data: AdditionalItem[]}>>(
        '/api/v1/sales/get-additional-items',
        { headers: authHeader }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching additional items:', error);
      throw error;
    }
  };
  
  export const addSalesDetails = async (payload: SalesDetailsCreatePayload[], authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.post<ApiResponse<any>[]>(
        '/api/v1/sales/add-sales-details',
        payload,
        { headers: authHeader }
      );
      return response.data;
    } catch (error) {
      console.error('Error adding sales details:', error);
      throw error;
    }
  };
  
  // Assuming createSalesHeader exists and takes SalesHeaderCreatePayload[]
  export interface SalesHeaderCreatePayload {
    pickslipHeaderID: string;
    sapContractID: string;
    sapSalesOrderID: string;
    sapSalesOrderObjectID: string;
    sapDeliveryProposalID: string;
    sapOutboundDeliveryID: string;
    sapInvoiceRequestID: string;
    sapInvoiceID: string;
    salesDate: string;
    customerID: string;
    totalAmount: number;
    sapQuantity: number;
    promisedDeliveryDate: string;
    carrier: string;
    vehicleReg: string;
    specialDeliveryInstruction: string;
    shipdate: string;
    loadNumber: string;
    statusCode: number;
  }

  export interface ProductResponse {
    productMappingID: string;
    materialID: string;
    materialDescription: string;
    unitCode: string; // "MIL" or "EA"
    quantityPerPallet: number;
  }

  // NEW INTERFACE: For product data from /api/v1/product/get-product-by-name-or-id
export interface ProductResponse {
    productMappingID: string;
    materialID: string;
    materialDescription: string;
    unitCode: string; // "MIL" or "EA"
    quantityPerPallet: number;
  }
  
  // NEW INTERFACE: For customer data from /api/v1/customer/get-customer-by-name-or-id
  export interface CustomerResponse {
    customerMappingID: string;
    sapCode: string; // This will be the customerNumber (converted to number)
    sapName: string;
    sgCode: string;
    shipTo: string;
    shipTo_Line2: string;
    shipTo_Line3: string;
    shipTo_Line4: string;
    billTo: string;
    billTo_Line2: string;
    billTo_Line3: string;
    billTo_Line4: string;
  }
  
  // Adjust this to match your backend's exact response structure
interface ApiPostResponse<T> {
    isSuccess: boolean;
    message?: string;
    errorMessage?: string[];
    jToken?: {
      Data: T;
    };
    status?: boolean;
  }
  
  
  export const createSalesHeader = async (payload: SalesHeaderCreatePayload[], authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.post<ApiResponse<any>[]>(
        '/api/v1/sales/create-sales-header', // Adjust endpoint if different
        payload,
        { headers: authHeader }
      );
      return response.data;
    } catch (error) {
      console.error('Error creating sales header:', error);
      throw error;
    }
  };

  // NEW API CALL: Fetch all sales headers
export const getAllSales = async (authHeader: { Authorization: string }): Promise<SalesHeaderResponseCamelCase[]> => {
    try {
        const response = await axiosInstance.get<SalesHeaderResponseCamelCase[]>(
            '/api/v1/sales/get-all-sales',
            { headers: authHeader }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching all sales:', error);
        throw error;
    }
};

export const getSalesByID = async (deliveryNoteNumber: string, authHeader: { Authorization: string }): Promise<SalesHeaderResponseCamelCase[]> => {
    try {
        const response = await axiosInstance.get<SalesHeaderResponseCamelCase[]>(
            `/api/v1/sales/get-sales-by-deliveryNote?deliveryNoteNUmber=${deliveryNoteNumber}`,
            { headers: authHeader }
        );
        return response.data;
    } catch (error) {
        console.error(`Error fetching sales by Delivery Note Number ${deliveryNoteNumber}:`, error);
        throw error;
    }
};

// NEW: Get product by name or ID
export const getProductByNameOrId = async (search: string, authHeader: { Authorization: string }): Promise<ProductResponse[]> => {
    try {
      // If search is empty, the API might return all products or a default set.
      // Adjust the URL if a different endpoint is needed for "get all".
      const url = `/api/v1/product/get-product-by-name-or-id?search=${encodeURIComponent(search)}`;
      const response = await axiosInstance.get<ProductResponse[]>(url, { headers: authHeader });
      return response.data;
    } catch (error) {
      console.error('Error fetching product by name or ID:', error);
      throw error;
    }
  };

  // NEW: Get customer by name or ID
export const getCustomerByNameOrId = async (search: string, authHeader: { Authorization: string }): Promise<CustomerResponse[]> => {
    try {
      const url = `/api/v1/customer/get-customer-by-name-or-id?search=${encodeURIComponent(search)}`;
      const response = await axiosInstance.get<CustomerResponse[]>(url, { headers: authHeader });
      return response.data;
    } catch (error) {
      console.error('Error fetching customer by name or ID:', error);
      throw error;
    }
  };

  export const finishSales = async (salesHeaderID: string, userID: string, authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.post<ApiPostResponse<any>>(
        '/api/v1/sales/finish-sales',
        null, // No request body for this endpoint
        {
          headers: authHeader,
          params: { salesHeaderID, userID } // URL parameters are now correctly passed here
        }
      );
      // The API might return different keys, but we map it to the desired structure.
      return {
        status: response.data.isSuccess || false,
        message: response.data.message || 'Sales status updated to Finished.',
      };
    } catch (error) {
      console.error('Error finishing sales:', error);
      // Return a consistent error structure
      return { status: false, message: 'Failed to finish sales due to an error.' };
    }
  };
  
  /**
   * Approves the sales using URL parameters.
   * @param salesHeaderID - The ID of the sales header.
   * @param userID - The ID of the user performing the action.
   * @param authHeader - The authorization header.
   */
  export const approveSales = async (salesHeaderID: string, userID: string, authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.post<ApiPostResponse<any>>(
        '/api/v1/sales/approve-sales',
        null, // No request body for this endpoint
        {
          headers: authHeader,
          params: { salesHeaderID, userID } // URL parameters are now correctly passed here
        }
      );
      return {
        status: response.data.isSuccess || false,
        message: response.data.message || 'Sales approved successfully.',
      };
    } catch (error) {
      console.error('Error approving sales:', error);
      return { status: false, message: 'Failed to approve sales due to an error.' };
    }
  };
  
  /**
   * Posts the sales using a list of salesHeaderIDs in the request body.
   * @param salesHeaderIDs - An array of sales header IDs to post.
   * @param authHeader - The authorization header.
   */
  export const postSales = async (salesHeaderIDs: string[], authHeader: { Authorization: string }) => {
    try {
      const response = await axiosInstance.post<ApiPostResponse<any>>(
        '/api/v1/sales/post-sales',
        salesHeaderIDs, // Correctly sending the array of IDs in the body
        { headers: authHeader }
      );
      return {
        status: response.data.isSuccess || false,
        message: response.data.message || 'Sales posted successfully.',
      };
    } catch (error) {
      console.error('Error posting sales:', error);
      return { status: false, message: 'Failed to post sales due to an error.' };
    }
  };
  
  export const getOptionalAdditionalItems = async (authHeader: { Authorization: string }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/sales/get-optional-additional-items`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
        },
      });
  
      // Check if the response was successful
      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage =
          errorData.message || `Failed to fetch optional additional items with status: ${response.status}`;
        throw new Error(errorMessage);
      }
  
      // Parse and return the JSON response
      return await response.json();
    } catch (error) {
      console.error('Error in getOptionalAdditionalItems:', error);
      // Re-throw the error for the calling component to handle (e.g., show a toast message)
      throw error;
    }
  };
  
  
  
  

  