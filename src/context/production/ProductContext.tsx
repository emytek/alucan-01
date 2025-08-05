// import React, { createContext, useState, useContext, useCallback, ReactNode, useMemo } from 'react';
// import { toast } from 'sonner';

// interface ProductContextType {
//   selectedProductId: string | null;
//   setSelectedProductId: (productId: string | null) => void;
//   clearSelectedProductId: () => void;
  
//   numberOfPacks: number | null; // New: to store number of packs
//   setNumberOfPacks: (packs: number | null) => void; // New: setter for number of packs
//   clearNumberOfPacks: () => void; // New: clearer for number of packs
// }

// const ProductContext = createContext<ProductContextType | undefined>(undefined);

// export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [selectedProductId, setSelectedProductIdState] = useState<string | null>(null);
//   const [numberOfPacks, setNumberOfPacksState] = useState<number | null>(null);

//   const setSelectedProductId = useCallback((productId: string | null) => {
//     setSelectedProductIdState(productId);
//     if (productId) {
//       toast.info(`Product ID selected globally: ${productId}`, { duration: 2000 });
//     } else {
//       toast.info('Product ID cleared globally.', { duration: 2000 });
//     }
//   }, []);

//   const clearSelectedProductId = useCallback(() => {
//     setSelectedProductIdState(null);
//     toast.info('Product ID cleared globally.', { duration: 2000 });
//   }, []);

//   const setNumberOfPacks = useCallback((packs: number | null) => {
//     setNumberOfPacksState(packs);
//     if (packs !== null) {
//       toast.info(`Number of Packs set globally: ${packs}`, { duration: 2000 });
//     } else {
//       toast.info('Number of Packs cleared globally.', { duration: 2000 });
//     }
//   }, []);

//   const clearNumberOfPacks = useCallback(() => {
//     setNumberOfPacksState(null);
//     toast.info('Number of Packs cleared globally.', { duration: 2000 });
//   }, []);

//   const contextValue = useMemo(() => ({
//     selectedProductId,
//     setSelectedProductId,
//     clearSelectedProductId,
//     numberOfPacks,
//     setNumberOfPacks,
//     clearNumberOfPacks,
//   }), [
//     selectedProductId,
//     setSelectedProductId,
//     clearSelectedProductId,
//     numberOfPacks,
//     setNumberOfPacks,
//     clearNumberOfPacks,
//   ]);

//   return (
//     <ProductContext.Provider value={contextValue}>
//       {children}
//     </ProductContext.Provider>
//   );
// };

// export const useProductContext = () => {
//   const context = useContext(ProductContext);
//   if (context === undefined) {
//     throw new Error('useProductContext must be used within a ProductProvider');
//   }
//   return context;
// };


// ProductContext.ts
import React, { createContext, useState, useContext, useCallback, ReactNode, useMemo } from 'react';

interface ProductDetails {
  productID: string;
  productDescription: string;
  uom: string;
  quantityPerPallet: number;
}

interface ProductContextType {
  selectedProductDetails: ProductDetails | null;
  setSelectedProductDetails: (details: ProductDetails | null) => void;
  clearSelectedProductDetails: () => void;

  numberOfPacks: number | null;
  setNumberOfPacks: (packs: number | null) => void;
  clearNumberOfPacks: () => void;

  // NEW: Add the reset function to the interface
  resetProductContext: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedProductDetails, setSelectedProductDetailsState] = useState<ProductDetails | null>(null);
  const [numberOfPacks, setNumberOfPacksState] = useState<number | null>(null);

  const setSelectedProductDetails = useCallback((details: ProductDetails | null) => {
    setSelectedProductDetailsState(details);
    // if (details) {
    //   toast.info(`Product selected: ${details.productID} - ${details.productDescription}`, { duration: 2000 });
    // } else {
    //   toast.info('Product details cleared globally.', { duration: 2000 });
    // }
  }, []);

  const clearSelectedProductDetails = useCallback(() => {
    setSelectedProductDetailsState(null);
    // toast.info('Product details cleared globally.', { duration: 2000 });
  }, []);

  const setNumberOfPacks = useCallback((packs: number | null) => {
    setNumberOfPacksState(packs);
    // if (packs !== null) {
    //   toast.info(`Number of Packs set globally: ${packs}`, { duration: 2000 });
    // } else {
    //   toast.info('Number of Packs cleared globally.', { duration: 2000 });
    // }
  }, []);

  const clearNumberOfPacks = useCallback(() => {
    setNumberOfPacksState(null);
    //toast.info('Number of Packs cleared globally.', { duration: 2000 });
  }, []);

  // NEW: Implement the reset function
  const resetProductContext = useCallback(() => {
    clearSelectedProductDetails(); // Calls the individual clear function
    clearNumberOfPacks();         // Calls the individual clear function
    //toast.info('Product context fully reset.', { duration: 2000 });
  }, [clearSelectedProductDetails, clearNumberOfPacks]); // Dependencies for useCallback

  const contextValue = useMemo(() => ({
    selectedProductDetails,
    setSelectedProductDetails,
    clearSelectedProductDetails,
    numberOfPacks,
    setNumberOfPacks,
    clearNumberOfPacks,
    resetProductContext, // NEW: Include in the context value
  }), [
    selectedProductDetails,
    setSelectedProductDetails,
    clearSelectedProductDetails,
    numberOfPacks,
    setNumberOfPacks,
    clearNumberOfPacks,
    resetProductContext, // NEW: Add to dependencies
  ]);

  return (
    <ProductContext.Provider value={contextValue}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProductContext = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProductContext must be used within a ProductProvider');
  }
  return context;
};