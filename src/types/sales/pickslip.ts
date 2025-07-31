
export interface PickslipHeaderPayloadItem {
  customerNumber: number;
  pickslipDate: string; // ISO string for date-time
  pickslipTime: string; // HH:MM:SS string
  shipmentNumber: string;
  loadNumber: string;
  // orderNumber: string;
  carrier: string;
  vehicleRegNo: string;
  specialDeliveryInstructions?: string | null; // Optional, allow null
  promisedDeliveryDate: string; // ISO string for date-time
  location: string;
  pickedFromLocation?: string | null; // Optional, allow null
  lotNumber?: string | null; // Optional, allow null
  pickedLotNumber?: string | null; // Optional, allow null
  quantity: number; // Dynamically calculated
  uom: string; // KEY FIX: Changed from 'EA' | 'TH' to string
  quantityPerPallet: number;
  pickQuantityPerPack?: number; // Optional
  numberOfPacks: number;
  numberOfPacksPicked?: number; // Optional
  totalQuantityPicked?: number; // Optional
  productID: string;
  productDescription: string;
}

// Existing Pickslip Interfaces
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

export interface PickslipHeaderCamelCase {
  pickslipHeaderID: string;
  customerNumber: number | null; 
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

export type AllPickslipsResponseJToken = PickslipHeaderPascalCase[];

// Pickslip Header Create Payload - OrderNumber commented out
export interface PickslipHeaderCreatePayload {
customerNumber: number;
pickslipNumber: number;
pickslipDate: string;
pickslipTime: string;
shipmentNumber: string;
loadNumber: string;
// orderNumber: string; // Commented out as per request
carrier: string;
vehicleRegNo: string;
specialDeliveryInstructions: string;
promisedDeliveryDate: string;
location: string;
pickedFromLocation: string;
lotNumber: string;
pickedLotNumber: string;
quantity: number;
uom: string;
quantityPerPallet: number;
pickQuantityPerPack: number;
numberOfPacks: number;
numberOfPacksPicked: number;
totalQuantityPicked: number;
productID: string;
productDescription: string;
}

// NEW: Interfaces for Customer and Product search results
export interface CustomerSearchResult {
customerID: string; // Assuming this is the unique identifier to be parsed
customerName: string;
customerNumber: number; // The actual number to display/use
// Add other relevant customer fields if available from API
}

export interface ProductSearchResult {
productID: string; // Assuming this is the unique identifier to be parsed
productName: string;
productDescription: string;
// Add other relevant product fields if available from API
}
  
  // Define the full payload structure (an array of items)
  export type PickslipHeaderPayload = PickslipHeaderPayloadItem[];
  
  // Define the structure for the API response after creating a pickslip header
  export interface PickslipHeaderResponseItem {
    isSuccess: boolean;
    message: string;
    id: string; // The ID of the created pickslip
    messageList: string[] | null;
    jObject: any | null;
    errorMessage: string[];
    jToken: any | null;
    periodOpen: boolean;
    data: any | null;
  }
  
  // Define the full response structure (an array of items)
  export type PickslipHeaderResponse = PickslipHeaderResponseItem[];

// For pickslip details payload
// Define the structure of a single pickslip detail item within the payload
export interface PickslipDetailItemPayload {
  pickslipHeaderID: string;
  lineNo: number;
  productID: string;
  identifiedStockID: string;
  quantity: number;
  uom: 'EA' | 'TH'; // Or whatever your UOM types are
}

// Define the structure of the main pickslip object within the payload array
export interface PickslipPayloadObject {
  pickslipHeaderID: string;
  pickslipDetails: PickslipDetailItemPayload[];
}

// FIX: Update PickslipDetailsPayload to be an array of PickslipPayloadObject
export type PickslipDetailsPayload = PickslipPayloadObject[]; // This is the crucial change

// Assuming PickslipDetailsResponse is an array of objects with isSuccess and message
export interface PickslipDetailsResponseItem {
  isSuccess: boolean;
  message: string;
  errorMessage?: string[]; // Optional array for multiple error messages
}

export type PickslipDetailsResponse = PickslipDetailsResponseItem[]; // Assuming the API returns an array of responses


