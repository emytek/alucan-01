// src/api/sales/salesHeader.ts
import axios from 'axios';

// Assuming API_BASE_URL is defined globally or imported
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Replace with your actual base URL

// Define the expected payload structure for creating a Sales Header
export interface SalesHeaderCreatePayloadItem {
  pickslipHeaderID: string;
  sapContractID: string; // "NULL"
  sapSalesOrderID: string; // "NULL"
  sapSalesOrderObjectID: string; // "NULL"
  sapDeliveryProposalID: string; // "NULL"
  sapOutboundDeliveryID: string; // "NULL"
  sapInvoiceRequestID: string; // "NULL"
  sapInvoiceID: string; // "NULL"
  salesDate: string; // ISO 8601 string (e.g., "2025-07-22T01:30:03.646Z")
  customerID: string;
  totalAmount: number;
  sapQuantity: number;
  promisedDeliveryDate: string; // ISO 8601 string
  carrier: string;
  vehicleReg: string;
  specialDeliveryInstruction: string;
  shipdate: string; // ISO 8601 string
  loadNumber: string;
  statusCode: number; // 0
}

// The API expects an array containing one of these objects
export type SalesHeaderCreatePayload = SalesHeaderCreatePayloadItem[];

// Define the expected response structure for creating a Sales Header
export interface SalesHeaderCreateResponseItem {
  isSuccess: boolean;
  message: string;
  id?: string; // The ID of the newly created Sales Header
  messageList?: string[] | null;
  jObject?: any | null;
  errorMessage?: string[];
  jToken?: any | null;
  periodOpen?: boolean;
  data?: any | null;
}

// The API returns an array containing one of these response items
export type SalesHeaderCreateResponse = SalesHeaderCreateResponseItem[];

/**
 * Calls the API to create a new Sales Header.
 * @param payload The sales header data, wrapped in an array.
 * @param authHeader Authorization header.
 * @returns A promise that resolves to the API response.
 */
export const createSalesHeader = async (
  payload: SalesHeaderCreatePayload,
  authHeader: { Authorization: string }
): Promise<SalesHeaderCreateResponse> => {
  try {
    const response = await axios.post<SalesHeaderCreateResponse>(
      `${API_BASE_URL}/api/v1/sales/add-sales-header`, // Adjust this endpoint if different
      payload,
      { headers: authHeader }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error creating sales header:', error.response?.data || error.message);
    throw error;
  }
};