// src/api/sales/salesDetails.ts
import axios from 'axios';

// Assuming API_BASE_URL is defined globally or imported
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Replace with your actual base URL

// Define the structure of a single sales detail item within the payload
export interface SalesDetailItemPayload {
  lineNo: number;
  salesHeaderID: string;
  productID: string;
  productDescription: string;
  location: string;
  pickedFromLocation: string;
  lotNumber: string;
  quantity: number;
  uom: string;
  quantityPerPallet: number;
  pickQuantityPerPack: number;
  numberOfPacks: number;
  numberOfPacksPicked: number;
  totalQuantityPicked: number;
}

// The API expects an array containing a single object with salesHeaderID and an array of saleDetails
export interface SalesDetailsAddPayloadItem {
  salesHeaderID: string;
  saleDetails: SalesDetailItemPayload[];
}

export type SalesDetailsAddPayload = SalesDetailsAddPayloadItem[];

// Define the expected response structure for adding Sales Details
export interface SalesDetailsAddResponseItem {
  isSuccess: boolean;
  message: string;
  id?: string; // ID of the created sales detail (if applicable, though often just a success message)
  messageList?: string[] | null;
  jObject?: any | null;
  errorMessage?: string[];
  jToken?: any | null;
  periodOpen?: boolean;
  data?: any | null;
}

// The API returns an array containing one of these response items
export type SalesDetailsAddResponse = SalesDetailsAddResponseItem[];

/**
 * Calls the API to add sales details for a given sales header.
 * @param payload The sales details data, wrapped in an array.
 * @param authHeader Authorization header.
 * @returns A promise that resolves to the API response.
 */
export const addSalesDetails = async (
  payload: SalesDetailsAddPayload,
  authHeader: { Authorization: string }
): Promise<SalesDetailsAddResponse> => {
  try {
    const response = await axios.post<SalesDetailsAddResponse>(
      `${API_BASE_URL}/api/v1/sales/add-sales-details`, // Your specified endpoint
      payload,
      { headers: authHeader }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding sales details:', error.response?.data || error.message);
    throw error;
  }
};
