// src/types/orders.d.ts

export interface ProductionDetail {
    ProductionDetailID: string;
    ProductionDate: string; // This is a date-time string for individual entries
    Shift: string;
    CompletedQuantity: number;
    Batch: string | null;
    Quantity: number; // For overall detail quantity
    UoM: string;
    ExpiryDate: string;
    isRestricted: 'Yes' | 'No';
    StorageLocation: string | null;
    ManufacturingDate: string;
    IdentifiedStockID: string; // Assuming this is the stock ID
    // Add other fields from your API response
}

export interface ProductionOrderHeader {
    ProductionHeaderID: string;
  SAPProductionOrderID: string;
  SAPProductionOrderObjectID: string;
  SAPProductionProposalID: string;
  SAPProductionProposalObjectID: string;
  SAPSupplyTaskID: string | null;
  SAPMakeTaskID: string | null;
  SAPProductID: string;
  SAPProductDescription: string;
  SAPPlannedQuantity: number;
  CompletedQuantity: number;
  StatusCode: number; // Assuming 0 for pending, 1 for approved etc.
  Failed: boolean;
  Machine: string | null;
  isFinished: boolean;
  isApproved: boolean;
  IsPosted: boolean;
  isCanceled: boolean;
  ProductionDate: string | null;
  UoMQuantityPallet: number;
  ProductionDetails: ProductionDetail[];
}

export interface OrdersFilterState {
    orderStatuses: string[];
    sapProductId: string | null;
    isRestricted: 'All' | 'Yes' | 'No';
}

export type ExportType = 'all' | 'filtered' | 'selected';
export type ExportFormat = 'csv' | 'xlsx';