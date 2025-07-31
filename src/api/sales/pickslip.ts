// src/api/pickslip.ts
import axios from 'axios';
import {
  PickslipHeaderPayload,
  PickslipHeaderResponse,
  PickslipDetailsPayload, // <-- Import new type
  PickslipDetailsResponse,
  ProductSearchResult,
  CustomerSearchResult, // <-- Import new type
} from '../../types/sales/pickslip';
import axiosInstance from '../axiosInstance';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Adds a new pickslip header to the backend.
 * @param payload The pickslip header data.
 * @param authHeader Authorization header with Bearer token.
 * @returns A promise that resolves to the PickslipHeaderResponse.
 */
export const addPickslipHeader = async (
  payload: PickslipHeaderPayload,
  authHeader: { Authorization: string }
): Promise<PickslipHeaderResponse> => {
  try {
    const response = await axios.post<PickslipHeaderResponse>(
      `${API_BASE_URL}/api/pickslip/add-pickslip-header`,
      payload,
      { headers: authHeader }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding pickslip header:', error.response?.data || error.message);
    throw error;
  }
};

// NEW: API call for searching customers
export const searchCustomers = async (searchTerm: string, authHeader: { Authorization: string }): Promise<CustomerSearchResult[]> => {
  try {
    // Assuming an endpoint like /api/customers/search?query=...
    // Adjust endpoint and parameter names as per your actual backend API
    const response = await axiosInstance.get<CustomerSearchResult[]>(
      `/api/v1/customer/get-customer-by-name-or-id?search=${searchTerm}`, // Placeholder API endpoint
      { headers: authHeader }
    );
    return response.data;
  } catch (error) {
    console.error('Error searching customers:', error);
    return []; // Return empty array on error
  }
};

// NEW: API call for searching products
export const searchProducts = async (searchTerm: string, authHeader: { Authorization: string }): Promise<ProductSearchResult[]> => {
  try {
    // Assuming an endpoint like /api/products/search?query=...
    // Adjust endpoint and parameter names as per your actual backend API
    const response = await axiosInstance.get<ProductSearchResult[]>(
      `/api/v1/product/get-product-by-name-or-id?search=${searchTerm}`, // Placeholder API endpoint
      { headers: authHeader }
    );
    return response.data;
  } catch (error) {
    console.error('Error searching products:', error);
    return []; // Return empty array on error
  }
};

// Add pickslip header
// export const addPickslipHeader = async (
//   payload: PickslipHeaderPayload,
//   authHeader: { Authorization: string }
// ): Promise<ApiResponse<any>[]> => { 
//   try {
//     const response = await axiosInstance.post<ApiResponse<any>[]>( 
//       `/api/pickslip/add-pickslip-header`,
//       payload,
//       { headers: authHeader }
//     );
//     return response.data;
//   } catch (error: any) {
//     console.error('Error adding pickslip header:', error.response?.data || error.message);
//     throw error;
//   }
// };

/**
 * Adds pickslip details for a given pickslip header.
 * @param payload The pickslip details data.
 * @param authHeader Authorization header with Bearer token.
 * @returns A promise that resolves to the PickslipDetailsResponse.
 */
// export const addPickslipDetails = async ( // <-- New API function
//   payload: PickslipDetailsPayload,
//   authHeader: { Authorization: string }
// ): Promise<PickslipDetailsResponse> => {
//   try {
//     const response = await axios.post<PickslipDetailsResponse>(
//       `${API_BASE_URL}/api/pickslip/add-pickslip-details`,
//       payload,
//       { headers: authHeader }
//     );
//     return response.data;
//   } catch (error: any) {
//     console.error('Error adding pickslip details:', error.response?.data || error.message);
//     throw error;
//   }
// };

export const addPickslipDetails = async (
  payload: PickslipDetailsPayload, // This type now correctly expects an array
  authHeader: { Authorization: string }
): Promise<PickslipDetailsResponse> => {
  try {
    const response = await axios.post<PickslipDetailsResponse>(
      `${API_BASE_URL}/api/pickslip/add-pickslip-details`,
      payload, // The payload is now correctly typed as an array
      { headers: authHeader }
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding pickslip details:', error.response?.data || error.message);
    throw error;
  }
};