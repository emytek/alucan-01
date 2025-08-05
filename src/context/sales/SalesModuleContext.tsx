import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define the shape of the pickslip data to be stored in context (PascalCase as per context convention)
// export interface PickslipData {
//   PickslipHeaderID: string;
//   CustomerNumber: number | null; // Added and marked as nullable
//   CustomerName: string | null; 
//   PickslipNumber: number;
//   PickslipDate: string;
//   PickslipTime: string;
//   ShipmentNumber: string | null; // Marked as nullable
//   LoadNumber: string | null;     // Marked as nullable
//   OrderNumber: string | null;    // Marked as nullable
//   Carrier: string | null;        // Marked as nullable
//   VehicleRegNo: string | null;   // Marked as nullable
//   SpecialDeliveryInstructions: string | null;
//   PromisedDeliveryDate: string;
//   Location: string | null;       // Marked as nullable
//   PickedFromLocation: string | null;
//   LotNumber: string | null;
//   PickedLotNumber: string | null;
//   Quantity: number | null;
//   UOM: string | null;           // Marked as nullable
//   QuantityPerPallet: number | null;
//   PickQuantityPerPack: number | null;
//   NumberOfPacks: number | null; // Marked as nullable
//   NumberOfPacksPicked: number | null;
//   TotalQuantityPicked: number | null;
//   ProductID: string | null;
//   ProductDescription: string | null;
//   // Note: pickslipDetails from API response are usually not stored directly in this top-level context data,
//   // but fetched separately by subsequent components if needed (like CreateSalesDetailsForm)
//   // If you *do* need to store them here, they would also need their keys in PascalCase.
//   // Example: pickslipDetails?: Array<{ /* PascalCase properties here */ }>;
// }

// interface SalesModuleContextType {
//   pickslipCreationStage: 'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null;
//   setPickslipCreationStage: (stage: 'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null) => void;
//   createdPickslipId: string | null;
//   setCreatedPickslipId: (id: string | null) => void;
//   showLoaderAfterHeader: boolean;
//   setShowLoaderAfterHeader: (show: boolean) => void;
//   resetPickslipFlow: () => void;
//   createdSalesHeaderId: string | null;
//   setCreatedSalesHeaderId: (id: string | null) => void;
  
//   selectedPickslipData: PickslipData | null;
//   setSelectedPickslipData: (data: PickslipData | null) => void;
// }

// const SalesModuleContext = createContext<SalesModuleContextType | undefined>(undefined);

// export const SalesModuleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [pickslipCreationStage, setPickslipCreationStage] = useState<'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null>(null);
//   const [createdPickslipId, setCreatedPickslipId] = useState<string | null>(null);
//   const [showLoaderAfterHeader, setShowLoaderAfterHeader] = useState<boolean>(false);
//   const [createdSalesHeaderId, setCreatedSalesHeaderId] = useState<string | null>(null);
//   const [selectedPickslipData, setSelectedPickslipData] = useState<PickslipData | null>(null);

//   const resetPickslipFlow = () => {
//     setPickslipCreationStage(null);
//     setCreatedPickslipId(null);
//     setCreatedSalesHeaderId(null);
//     setSelectedPickslipData(null); // Reset pickslip data as well
//   };

//   const value = {
//     pickslipCreationStage,
//     setPickslipCreationStage,
//     createdPickslipId,
//     setCreatedPickslipId,
//     showLoaderAfterHeader,
//     setShowLoaderAfterHeader,
//     resetPickslipFlow,
//     createdSalesHeaderId,
//     setCreatedSalesHeaderId,
//     selectedPickslipData,
//     setSelectedPickslipData,
//   };

//   return <SalesModuleContext.Provider value={value}>{children}</SalesModuleContext.Provider>;
// };

// export const useSalesModuleContext = () => {
//   const context = useContext(SalesModuleContext);
//   if (context === undefined) {
//     throw new Error('useSalesModuleContext must be used within a SalesModuleProvider');
//   }
//   return context;
// };


// Define the shape of the pickslip data to be stored in context (PascalCase as per context convention)
export interface PickslipData {
  PickslipHeaderID: string;
  CustomerNumber: number | null; // Added and marked as nullable
  CustomerName: string | null; // ADDED: Customer Name field
  PickslipNumber: number;
  PickslipDate: string;
  PickslipTime: string;
  ShipmentNumber: string | null; // Marked as nullable
  LoadNumber: string | null;      // Marked as nullable
  OrderNumber: string | null;    // Marked as nullable
  Carrier: string | null;        // Marked as nullable
  VehicleRegNo: string | null;   // Marked as nullable
  SpecialDeliveryInstructions: string | null;
  PromisedDeliveryDate: string;
  Location: string | null;       // Marked as nullable
  PickedFromLocation: string | null;
  LotNumber: string | null;
  PickedLotNumber: string | null;
  Quantity: number | null;
  UOM: string | null;          // Marked as nullable
  QuantityPerPallet: number | null;
  PickQuantityPerPack: number | null;
  NumberOfPacks: number | null; // Marked as nullable
  NumberOfPacksPicked: number | null;
  TotalQuantityPicked: number | null;
  ProductID: string | null;
  ProductDescription: string | null;
}

interface SalesModuleContextType {
  pickslipCreationStage: 'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null;
  setPickslipCreationStage: (stage: 'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null) => void;
  createdPickslipId: string | null;
  setCreatedPickslipId: (id: string | null) => void;
  showLoaderAfterHeader: boolean;
  setShowLoaderAfterHeader: (show: boolean) => void;
  resetPickslipFlow: () => void;
  createdSalesHeaderId: string | null;
  setCreatedSalesHeaderId: (id: string | null) => void;
  
  selectedPickslipData: PickslipData | null;
  setSelectedPickslipData: (data: PickslipData | null) => void;
}

const SalesModuleContext = createContext<SalesModuleContextType | undefined>(undefined);

export const SalesModuleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [pickslipCreationStage, setPickslipCreationStage] = useState<'header' | 'scanning' | 'sales_header' | 'sales_details' | 'completed_flow' | null>(null);
  const [createdPickslipId, setCreatedPickslipId] = useState<string | null>(null);
  const [showLoaderAfterHeader, setShowLoaderAfterHeader] = useState<boolean>(false);
  const [createdSalesHeaderId, setCreatedSalesHeaderId] = useState<string | null>(null);
  const [selectedPickslipData, setSelectedPickslipData] = useState<PickslipData | null>(null);

  const resetPickslipFlow = () => {
    setPickslipCreationStage(null);
    setCreatedPickslipId(null);
    setCreatedSalesHeaderId(null);
    setSelectedPickslipData(null); // Reset pickslip data as well
  };

  const value = {
    pickslipCreationStage,
    setPickslipCreationStage,
    createdPickslipId,
    setCreatedPickslipId,
    showLoaderAfterHeader,
    setShowLoaderAfterHeader,
    resetPickslipFlow,
    createdSalesHeaderId,
    setCreatedSalesHeaderId,
    selectedPickslipData,
    setSelectedPickslipData,
  };

  return <SalesModuleContext.Provider value={value}>{children}</SalesModuleContext.Provider>;
};

export const useSalesModuleContext = () => {
  const context = useContext(SalesModuleContext);
  if (context === undefined) {
    throw new Error('useSalesModuleContext must be used within a SalesModuleProvider');
  }
  return context;
};
