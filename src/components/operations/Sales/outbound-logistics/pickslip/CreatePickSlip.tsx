// import React, { useEffect } from "react";
// import { useForm, SubmitHandler, Controller } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import * as z from "zod";
// import { toast } from "sonner";
// import { FaSave, FaSpinner } from "react-icons/fa";
// import { addPickslipHeader } from "../../../../../api/sales/pickslip";
// import Card from "../../../../common/Card";
// import SubInput from "../../../../form/input/SubInput";
// import DateTimeLocalInput from "../../../../ui/DatePicker";
// import SubSelect from "../../../../form/SubSelect";
// import Button from "../../../../ui/button/SalesBtn";
// import { useUserAuth } from "../../../../../context/auth/AuthContext";
// import { useProductContext } from "../../../../../context/production/ProductContext";
// import { usePickslipContext } from "../../../../../context/sales/PickSlipContext";

// interface CreatePickslipHeaderFormProps {
//   onPickslipHeaderCreated: (pickslipId: string) => void;
// }

// // Helper functions (unchanged)
// const formatDateToDateTimeLocal = (date: Date | null) => {
//   if (!date) return "";
//   const year = date.getFullYear();
//   const month = (date.getMonth() + 1).toString().padStart(2, "0");
//   const day = date.getDate().toString().padStart(2, "0");
//   const hours = date.getHours().toString().padStart(2, "0");
//   const minutes = date.getMinutes().toString().padStart(2, "0");
//   return `${year}-${month}-${day}T${hours}:${minutes}`;
// };

// // const formatApiDateTime = (date: Date) => {
// //   const year = date.getFullYear();
// //   const month = (date.getMonth() + 1).toString().padStart(2, '0');
// //   const day = date.getDate().toString().padStart(2, '0');
// //   const hours = date.getHours().toString().padStart(2, '0');
// //   const minutes = date.getMinutes().toString().padStart(2, '0');
// //   const seconds = date.getSeconds().toString().padStart(2, '0');
// //   const milliseconds = date.getMilliseconds().toString().padStart(3, '0');
// //   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
// // };

// const formatApiTime = (date: Date) => {
//   const hours = date.getHours().toString().padStart(2, "0");
//   const minutes = date.getMinutes().toString().padStart(2, "0");
//   const seconds = date.getSeconds().toString().padStart(2, "0");
//   return `${hours}:${minutes}:${seconds}`;
// };

// // Define the allowed Product ID options for this form
// const ProductIdOptions = ["10375258Z", "AMST_33CL"] as const;
// const UOMOptions = ["EA", "TH"] as const;

// // Zod Schema (unchanged)
// const pickslipHeaderSchema = z.object({
//   pickslipDate: z
//     .string()
//     .min(1, "Pickslip Date is required")
//     .refine(
//       (val) => {
//         return !isNaN(new Date(val).getTime());
//       },
//       { message: "Invalid Date format" }
//     ),
//   pickslipTime: z
//     .string()
//     .min(1, "Pickslip Time is required")
//     .regex(
//       /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/,
//       "Invalid Time format (HH:MM:SS)"
//     ),
//   shipmentNumber: z.string().min(1, "Shipment Number is required"),
//   loadNumber: z.string().min(1, "Load Number is required"),
//   orderNumber: z.string().min(1, "Order Number is required"),
//   carrier: z.string().min(1, "Carrier is required"),
//   vehicleRegNo: z.string().min(1, "Vehicle Reg. No. is required"),
//   specialDeliveryInstructions: z.string().optional(),
//   promisedDeliveryDate: z
//     .string()
//     .min(1, "Promised Delivery Date is required")
//     .refine(
//       (val) => {
//         return !isNaN(new Date(val).getTime());
//       },
//       { message: "Invalid Date format" }
//     ),
//   location: z.string().min(1, "Location is required"),
//   pickedFromLocation: z.string().optional(),
//   lotNumber: z.string().optional(),
//   pickedLotNumber: z.string().optional(),
//   quantity: z.preprocess(
//     (val) => Number(val),
//     z.number().min(0.01, "Quantity must be greater than 0")
//   ),
//   uom: z
//     .enum(UOMOptions, {
//       required_error: "UOM is required",
//       invalid_type_error: "Invalid UOM selected",
//     })
//     .default("TH"),
//   quantityPerPallet: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Quantity Per Pallet cannot be negative")
//     )
//     .default(8.169),
//   pickQuantityPerPack: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Pick Quantity Per Pack cannot be negative")
//     )
//     .optional()
//     .default(0),
//   numberOfPacks: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Number of Packs cannot be negative")
//     )
//     .default(22),
//   numberOfPacksPicked: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Number of Packs Picked cannot be negative")
//     )
//     .optional()
//     .default(0),
//   totalQuantityPicked: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Total Quantity Picked cannot be negative")
//     )
//     .optional()
//     .default(0),
//   productID: z.enum(ProductIdOptions, {
//     required_error: "Product ID is required",
//     invalid_type_error: "Please select a valid Product ID",
//   }),
//   productDescription: z.string().min(1, "Product Description is required"),
// });

// type PickslipHeaderFormInputs = z.infer<typeof pickslipHeaderSchema>;

// const CreatePickslipHeaderForm: React.FC<CreatePickslipHeaderFormProps> = ({
//   onPickslipHeaderCreated,
// }) => {
//   const { token } = useUserAuth();
//   const { setSelectedProductId, setNumberOfPacks } = useProductContext(); // <-- Destructure setNumberOfPacks
//   const { setSelectedPickslipId } = usePickslipContext();

//   const authHeader: { Authorization: string } = {
//     Authorization: token ? `Bearer ${token}` : "",
//   };

//   const {
//     handleSubmit,
//     control,
//     register,
//     formState: { errors, isSubmitting },
//     reset,
//     watch,
//     setValue,
//   } = useForm<PickslipHeaderFormInputs>({
//     resolver: zodResolver(pickslipHeaderSchema),
//     defaultValues: {
//       pickslipDate: formatDateToDateTimeLocal(new Date()),
//       pickslipTime: formatApiTime(new Date()),
//       shipmentNumber: "",
//       loadNumber: "",
//       orderNumber: "",
//       carrier: "",
//       vehicleRegNo: "",
//       specialDeliveryInstructions: "",
//       promisedDeliveryDate: formatDateToDateTimeLocal(
//         new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
//       ),
//       location: "",
//       pickedFromLocation: "",
//       lotNumber: "",
//       pickedLotNumber: "",
//       uom: "TH",
//       quantityPerPallet: 8.169,
//       numberOfPacks: 22,
//       pickQuantityPerPack: 0,
//       numberOfPacksPicked: 0,
//       totalQuantityPicked: 0,
//       productID: ProductIdOptions[0],
//       productDescription: "",
//       quantity: 22 * 8.169,
//     },
//   });

//   const numberOfPacksWatch = watch("numberOfPacks"); // Renamed to avoid conflict with context variable
//   const quantityPerPallet = watch("quantityPerPallet");

//   useEffect(() => {
//     const calculatedQuantity =
//       (numberOfPacksWatch || 0) * (quantityPerPallet || 0);
//     setValue("quantity", parseFloat(calculatedQuantity.toFixed(3)));
//   }, [numberOfPacksWatch, quantityPerPallet, setValue]);

//   const onSubmit: SubmitHandler<PickslipHeaderFormInputs> = async (data) => {
//     console.log("Pickslip Header Form Data before submission:", data);

//     if (!token) {
//       toast.error("Authentication token is missing. Please log in again.");
//       return;
//     }

//     try {
//       const pickslipDateFormatted = new Date(data.pickslipDate).toISOString();
//       const promisedDeliveryDateFormatted = new Date(
//         data.promisedDeliveryDate
//       ).toISOString();

//       const payload = [
//         {
//           pickslipDate: pickslipDateFormatted,
//           pickslipTime: data.pickslipTime,
//           shipmentNumber: data.shipmentNumber,
//           loadNumber: data.loadNumber,
//           orderNumber: data.orderNumber,
//           carrier: data.carrier,
//           vehicleRegNo: data.vehicleRegNo,
//           specialDeliveryInstructions:
//             data.specialDeliveryInstructions || "NULL",
//           promisedDeliveryDate: promisedDeliveryDateFormatted,
//           location: data.location,
//           pickedFromLocation: data.pickedFromLocation || "",
//           lotNumber: data.lotNumber || "",
//           pickedLotNumber: data.pickedLotNumber || "",
//           quantity: data.quantity,
//           uom: data.uom,
//           quantityPerPallet: data.quantityPerPallet,
//           pickQuantityPerPack: data.pickQuantityPerPack || 0,
//           numberOfPacks: data.numberOfPacks,
//           numberOfPacksPicked: data.numberOfPacksPicked || 0,
//           totalQuantityPicked: data.totalQuantityPicked || 0,
//           productID: data.productID,
//           productDescription: data.productDescription,
//         },
//       ];

//       console.log("Pickslip Header API Payload being sent:", payload);

//       const response = await addPickslipHeader(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(
//           response[0].message || "Pickslip header created successfully!",
//           { duration: 3000 }
//         );

//         // Store the selected productID globally
//         setSelectedProductId(data.productID);
//         // Store the pickslip ID from the response globally
//         setSelectedPickslipId(response[0].id);
//         // Store the numberOfPacks globally
//         setNumberOfPacks(data.numberOfPacks); // <-- Store numberOfPacks here

//         reset({
//           pickslipDate: formatDateToDateTimeLocal(new Date()),
//           pickslipTime: formatApiTime(new Date()),
//           shipmentNumber: "",
//           loadNumber: "",
//           orderNumber: "",
//           carrier: "",
//           vehicleRegNo: "",
//           specialDeliveryInstructions: "",
//           promisedDeliveryDate: formatDateToDateTimeLocal(
//             new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
//           ),
//           location: "",
//           pickedFromLocation: "",
//           lotNumber: "",
//           pickedLotNumber: "",
//           uom: "TH",
//           quantityPerPallet: 8.169,
//           numberOfPacks: 22,
//           pickQuantityPerPack: 0,
//           numberOfPacksPicked: 0,
//           totalQuantityPicked: 0,
//           productID: ProductIdOptions[0],
//           productDescription: "",
//           quantity: 22 * 8.169,
//         });

//         onPickslipHeaderCreated(response[0].id);
//       } else {
//         const errorMessage =
//           (response && response[0]?.errorMessage?.join(", ")) ||
//           response[0]?.message ||
//           "Failed to create pickslip header.";
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (error: any) {
//       const errMsg =
//         error.response?.data?.message ||
//         error.message ||
//         "An unexpected error occurred.";
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error("Error creating pickslip header:", error);
//     }
//   };

//   const productIDSelectOptions = ProductIdOptions.map((id) => ({
//     value: id,
//     label: id,
//   }));
//   const uomOptions = UOMOptions.map((uom) => ({
//     value: uom,
//     label: uom === "EA" ? "Each (Ea)" : "Thousands (Th)",
//   }));

//   return (
//     <Card className="max-w-6xl mx-auto p-6">
//       <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
//         Create New Pickslip
//       </h2>
//       <form onSubmit={handleSubmit(onSubmit)}>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           <SubSelect
//             label="Product ID"
//             options={productIDSelectOptions}
//             {...register("productID")}
//             error={errors.productID?.message}
//             required={true}
//           />
//           <SubInput
//             label="Product Description"
//             type="text"
//             {...register("productDescription")}
//             error={errors.productDescription?.message}
//             required={true}
//           />
//           <SubInput
//             label="Shipment Number"
//             type="text"
//             {...register("shipmentNumber")}
//             error={errors.shipmentNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Load Number"
//             type="text"
//             {...register("loadNumber")}
//             error={errors.loadNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Order Number"
//             type="text"
//             {...register("orderNumber")}
//             error={errors.orderNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Carrier"
//             type="text"
//             {...register("carrier")}
//             error={errors.carrier?.message}
//             required={true}
//           />
//           <SubInput
//             label="Vehicle Reg. No."
//             type="text"
//             {...register("vehicleRegNo")}
//             error={errors.vehicleRegNo?.message}
//             required={true}
//           />
//           <SubInput
//             label="Special Delivery Instructions"
//             type="text"
//             {...register("specialDeliveryInstructions")}
//             error={errors.specialDeliveryInstructions?.message}
//             required={false}
//           />

//           <Controller
//             name="promisedDeliveryDate"
//             control={control}
//             render={({ field }) => (
//               <DateTimeLocalInput
//                 label="Promised Delivery Date"
//                 {...field}
//                 error={errors.promisedDeliveryDate?.message}
//                 required={true}
//               />
//             )}
//           />
//           <SubInput
//             label="Location"
//             type="text"
//             {...register("location")}
//             error={errors.location?.message}
//             required={true}
//           />
//           <SubInput
//             label="Picked From Location"
//             type="text"
//             {...register("pickedFromLocation")}
//             error={errors.pickedFromLocation?.message}
//             required={false}
//           />
//           <SubInput
//             label="Lot Number"
//             type="text"
//             {...register("lotNumber")}
//             error={errors.lotNumber?.message}
//             required={false}
//           />
//           <SubInput
//             label="Picked Lot Number"
//             type="text"
//             {...register("pickedLotNumber")}
//             error={errors.pickedLotNumber?.message}
//             required={false}
//           />

//           <SubInput
//             label="Quantity"
//             type="number"
//             step="0.001"
//             {...register("quantity")}
//             error={errors.quantity?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubSelect
//             label="UOM"
//             options={uomOptions}
//             {...register("uom")}
//             error={errors.uom?.message}
//             required={true}
//           />
//           <SubInput
//             label="Quantity Per Pallet"
//             type="number"
//             step="0.001"
//             {...register("quantityPerPallet")}
//             error={errors.quantityPerPallet?.message}
//             required={true}
//           />
//           <SubInput
//             label="Pick Quantity Per Pack"
//             type="number"
//             step="0.001"
//             {...register("pickQuantityPerPack")}
//             error={errors.pickQuantityPerPack?.message}
//             required={false}
//           />
//           <SubInput
//             label="Number of Packs"
//             type="number"
//             step="1"
//             {...register("numberOfPacks")}
//             error={errors.numberOfPacks?.message}
//             required={true}
//           />
//           <SubInput
//             label="Number of Packs Picked"
//             type="number"
//             step="1"
//             {...register("numberOfPacksPicked")}
//             error={errors.numberOfPacksPicked?.message}
//             required={false}
//           />
//           <SubInput
//             label="Total Quantity Picked"
//             type="number"
//             step="0.01"
//             {...register("totalQuantityPicked")}
//             error={errors.totalQuantityPicked?.message}
//             required={false}
//           />
//           <Controller
//             name="pickslipDate"
//             control={control}
//             render={({ field }) => (
//               <DateTimeLocalInput
//                 label="Pickslip Date"
//                 type="date"
//                 {...field}
//                 error={errors.pickslipDate?.message}
//                 required={true}
//               />
//             )}
//           />
//           <Controller
//             name="pickslipTime"
//             control={control}
//             render={({ field }) => (
//               <SubInput
//                 label="Pickslip Time"
//                 type="time"
//                 step="1"
//                 {...field}
//                 error={errors.pickslipTime?.message}
//                 required={true}
//               />
//             )}
//           />
//         </div>

//         <Button
//           type="submit"
//           disabled={isSubmitting}
//           className="w-full mt-8 py-3 text-xl"
//           icon={
//             isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />
//           }
//         >
//           {isSubmitting ? "Creating Pickslip..." : "Create Pickslip"}
//         </Button>
//       </form>
//     </Card>
//   );
// };

// export default CreatePickslipHeaderForm;

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  FaSpinner,
  FaSave,
  FaCalendarAlt,
  FaUser,
  FaTruck,
  FaShippingFast,
  FaClipboard,
  FaTag,
  FaBoxes,
  FaWeight,
  FaBarcode,
  FaCubes,
  FaRulerCombined,
  FaMapMarkerAlt,
  FaWarehouse,
  FaBoxOpen,
} from "react-icons/fa"; // Added FaBoxes, FaPlusCircle for consistency
import { motion } from 'framer-motion';
import { useUserAuth } from "../../../../../context/auth/AuthContext";
import { addPickslipHeader, searchCustomers, searchProducts } from "../../../../../api/sales/pickslip";
import SubInput from "../../../../form/input/SubInput";
import Button from "../../../../ui/button/Button";
import { CustomerSearchResult, PickslipHeaderCreatePayload, ProductSearchResult } from "../../../../../types/sales/pickslip";
import SearchSelectInput from "../../../../ui/search/SearchSelectInput";

// interface CreatePickslipHeaderFormProps {
//   onPickslipHeaderCreated: (pickslipId: string) => void;
// }

// const formatDateToDateTimeLocal = (date: Date | null) => {
//   if (!date) return "";
//   const year = date.getFullYear();
//   const month = (date.getMonth() + 1).toString().padStart(2, "0");
//   const day = date.getDate().toString().padStart(2, "0");
//   const hours = date.getHours().toString().padStart(2, "0");
//   const minutes = date.getMinutes().toString().padStart(2, "0");
//   return `${year}-${month}-${day}T${hours}:${minutes}`;
// };

// const formatApiTime = (date: Date) => {
//   const hours = date.getHours().toString().padStart(2, "0");
//   const minutes = date.getMinutes().toString().padStart(2, "0");
//   const seconds = date.getSeconds().toString().padStart(2, "0");
//   return `${hours}:${minutes}:${seconds}`;
// };

// // Define minimum search length for performance
// const MIN_SEARCH_LENGTH = 3;

// const pickslipHeaderSchema = z.object({
//   customerNumber: z.preprocess(
//     (val) => Number(val),
//     z.number().min(1, "Customer is required")
//   ),
//   pickslipDate: z
//     .string()
//     .min(1, "Pickslip Date is required")
//     .refine(
//       (val) => {
//         return !isNaN(new Date(val).getTime());
//       },
//       { message: "Invalid Date format" }
//     ),
//   pickslipTime: z
//     .string()
//     .min(1, "Pickslip Time is required")
//     .regex(
//       /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/,
//       "Invalid Time format (HH:MM:SS)"
//     ),
//   shipmentNumber: z.string().min(1, "Shipment Number is required"),
//   loadNumber: z.string().min(1, "Load Number is required"),
//   orderNumber: z.string().min(1, "Order Number is required"),
//   carrier: z.string().min(1, "Carrier is required"),
//   vehicleRegNo: z.string().min(1, "Vehicle Reg. No. is required"),
//   specialDeliveryInstructions: z.string().optional().nullable(),
//   promisedDeliveryDate: z
//     .string()
//     .min(1, "Promised Delivery Date is required")
//     .refine(
//       (val) => {
//         return !isNaN(new Date(val).getTime());
//       },
//       { message: "Invalid Date format" }
//     ),
//   location: z.string().min(1, "Location is required"),
//   pickedFromLocation: z.string().optional().nullable(),
//   lotNumber: z.string().optional().nullable(),
//   pickedLotNumber: z.string().optional().nullable(),
//   quantity: z.preprocess(
//     (val) => Number(val),
//     z.number().min(0.01, "Quantity must be greater than 0")
//   ),
//   uom: z.string().min(1, "UOM is required"),
//   quantityPerPallet: z.preprocess(
//     (val) => Number(val),
//     z.number().min(0, "Quantity Per Pallet cannot be negative")
//   ),
//   pickQuantityPerPack: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Pick Quantity Per Pack cannot be negative")
//     )
//     .optional()
//     .default(0),
//   numberOfPacks: z.preprocess(
//     (val) => Number(val),
//     z.number().min(0, "Number of Packs cannot be negative")
//   ),
//   numberOfPacksPicked: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Number of Packs Picked cannot be negative")
//     )
//     .optional()
//     .default(0),
//   totalQuantityPicked: z
//     .preprocess(
//       (val) => Number(val),
//       z.number().min(0, "Total Quantity Picked cannot be negative")
//     )
//     .optional()
//     .default(0),
//   productID: z.string().min(1, "Product ID is required"),
//   productDescription: z.string().min(1, "Product Description is required"),
// });

// type PickslipHeaderFormInputs = z.infer<typeof pickslipHeaderSchema>;

// const CreatePickslipHeaderForm: React.FC<CreatePickslipHeaderFormProps> = ({
//   onPickslipHeaderCreated,
// }) => {
//   const { token } = useUserAuth();
//   const { setSelectedProductId, setNumberOfPacks } = useProductContext();
//   const { setSelectedPickslipId } = usePickslipContext();

//   const authHeader: { Authorization: string } = useMemo(
//     () => ({
//       Authorization: token ? `Bearer ${token}` : "",
//     }),
//     [token]
//   );

//   // States for product search and results
//   const [productSearchTerm, setProductSearchTerm] = useState<string>("");
//   const [searchedProducts, setSearchedProducts] = useState<ProductResponse[]>(
//     []
//   );
//   const [isLoadingProductSearch, setIsLoadingProductSearch] =
//     useState<boolean>(false);
//   const [errorProductSearch, setErrorProductSearch] = useState<string | null>(
//     null
//   );

//   // States for customer search and results
//   const [customerSearchTerm, setCustomerSearchTerm] = useState<string>("");
//   const [searchedCustomers, setSearchedCustomers] = useState<
//     CustomerResponse[]
//   >([]);
//   const [isLoadingCustomerSearch, setIsLoadingCustomerSearch] =
//     useState<boolean>(false);
//   const [errorCustomerSearch, setErrorCustomerSearch] = useState<string | null>(
//     null
//   );

//   const {
//     handleSubmit,
//     control,
//     register,
//     formState: { errors, isSubmitting },
//     reset,
//     watch,
//     setValue,
//   } = useForm<PickslipHeaderFormInputs>({
//     resolver: zodResolver(pickslipHeaderSchema),
//     defaultValues: {
//       customerNumber: 0,
//       pickslipDate: formatDateToDateTimeLocal(new Date()),
//       pickslipTime: formatApiTime(new Date()),
//       shipmentNumber: "",
//       loadNumber: "",
//       orderNumber: "",
//       carrier: "",
//       vehicleRegNo: "",
//       specialDeliveryInstructions: null,
//       promisedDeliveryDate: formatDateToDateTimeLocal(
//         new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
//       ),
//       location: "",
//       pickedFromLocation: null,
//       lotNumber: null,
//       pickedLotNumber: null,
//       uom: "",
//       quantityPerPallet: 0,
//       numberOfPacks: 22,
//       pickQuantityPerPack: 0,
//       numberOfPacksPicked: 0,
//       totalQuantityPicked: 0,
//       productID: "",
//       productDescription: "",
//       quantity: 0,
//     },
//   });

//   const numberOfPacksWatch = watch("numberOfPacks");
//   const quantityPerPalletWatch = watch("quantityPerPallet");
//   const selectedProductID = watch("productID");
//   const selectedCustomerNumber = watch("customerNumber");

//   // Effect for debounced product search
//   useEffect(() => {
//     const handler = setTimeout(async () => {
//       if (productSearchTerm.trim().length >= MIN_SEARCH_LENGTH) {
//         setIsLoadingProductSearch(true);
//         setErrorProductSearch(null);
//         if (!token) {
//           setErrorProductSearch("Authentication token is missing.");
//           setIsLoadingProductSearch(false);
//           return;
//         }
//         try {
//           const response = await getProductByNameOrId(
//             productSearchTerm.trim(),
//             authHeader
//           );
//           if (Array.isArray(response)) {
//             setSearchedProducts(response);
//             if (
//               selectedProductID &&
//               !response.some((p) => p.materialID === selectedProductID)
//             ) {
//               setValue("productID", "");
//               setValue("productDescription", "");
//               setValue("uom", "");
//               setValue("quantityPerPallet", 0);
//               setValue("quantity", 0);
//             }
//           } else {
//             setErrorProductSearch(
//               "Failed to search products: Unexpected response format."
//             );
//             toast.error(
//               "Error searching products: Unexpected response format.",
//               { duration: 5000 }
//             );
//           }
//         } catch (err: any) {
//           const errMsg =
//             err.response?.data?.message ||
//             err.message ||
//             "An unexpected error occurred during product search.";
//           setErrorProductSearch(`Error searching products: ${errMsg}`);
//           toast.error(`Error searching products: ${errMsg}`, {
//             duration: 5000,
//           });
//           console.error("Error searching products:", err);
//         } finally {
//           setIsLoadingProductSearch(false);
//         }
//       } else {
//         setSearchedProducts([]);
//         setErrorProductSearch(null);
//         if (selectedProductID) {
//           setValue("productID", "");
//           setValue("productDescription", "");
//           setValue("uom", "");
//           setValue("quantityPerPallet", 0);
//           setValue("quantity", 0);
//         }
//       }
//     }, 500);

//     return () => {
//       clearTimeout(handler);
//     };
//   }, [productSearchTerm, token, authHeader, selectedProductID, setValue]);

//   // Effect for debounced customer search
//   useEffect(() => {
//     const handler = setTimeout(async () => {
//       if (customerSearchTerm.trim().length >= MIN_SEARCH_LENGTH) {
//         setIsLoadingCustomerSearch(true);
//         setErrorCustomerSearch(null);
//         if (!token) {
//           setErrorCustomerSearch("Authentication token is missing.");
//           setIsLoadingCustomerSearch(false);
//           return;
//         }
//         try {
//           const response = await getCustomerByNameOrId(
//             customerSearchTerm.trim(),
//             authHeader
//           );
//           if (Array.isArray(response)) {
//             setSearchedCustomers(response);
//             if (
//               selectedCustomerNumber &&
//               !response.some(
//                 (c) => Number(c.sapCode) === selectedCustomerNumber
//               )
//             ) {
//               setValue("customerNumber", 0);
//             }
//           } else {
//             setErrorCustomerSearch(
//               "Failed to search customers: Unexpected response format."
//             );
//             toast.error(
//               "Error searching customers: Unexpected response format.",
//               { duration: 5000 }
//             );
//           }
//         } catch (err: any) {
//           const errMsg =
//             err.response?.data?.message ||
//             err.message ||
//             "An unexpected error occurred during customer search.";
//           setErrorCustomerSearch(`Error searching customers: ${errMsg}`);
//           toast.error(`Error searching customers: ${errMsg}`, {
//             duration: 5000,
//           });
//           console.error("Error searching customers:", err);
//         } finally {
//           setIsLoadingCustomerSearch(false);
//         }
//       } else {
//         setSearchedCustomers([]);
//         setErrorCustomerSearch(null);
//         if (selectedCustomerNumber) {
//           setValue("customerNumber", 0);
//         }
//       }
//     }, 500);

//     return () => {
//       clearTimeout(handler);
//     };
//   }, [customerSearchTerm, token, authHeader, selectedCustomerNumber, setValue]);

//   // Effect to update Quantity when numberOfPacks or quantityPerPallet changes
//   useEffect(() => {
//     const calculatedQuantity =
//       (numberOfPacksWatch || 0) * (quantityPerPalletWatch || 0);
//     setValue("quantity", parseFloat(calculatedQuantity.toFixed(3)));
//   }, [numberOfPacksWatch, quantityPerPalletWatch, setValue]);

//   // Effect to update UOM, Quantity Per Pallet, and Product Description when a Product ID is explicitly selected from the dropdown
//   useEffect(() => {
//     if (selectedProductID && searchedProducts.length > 0) {
//       const product = searchedProducts.find(
//         (p) => p.materialID === selectedProductID
//       );
//       if (product) {
//         setValue("productDescription", product.materialDescription);
//         setValue("uom", product.unitCode === "MIL" ? "TH" : "EA");
//         setValue("quantityPerPallet", product.quantityPerPallet);
//         const currentNumberOfPacks = watch("numberOfPacks");
//         setValue(
//           "quantity",
//           parseFloat(
//             (currentNumberOfPacks * product.quantityPerPallet).toFixed(3)
//           )
//         );
//       }
//     } else if (!selectedProductID) {
//       setValue("productDescription", "");
//       setValue("uom", "");
//       setValue("quantityPerPallet", 0);
//       setValue("quantity", 0);
//     }
//   }, [selectedProductID, searchedProducts, setValue, watch]);

//   const onSubmit: SubmitHandler<PickslipHeaderFormInputs> = async (data) => {
//     console.log("Pickslip Header Form Data before submission:", data);

//     if (!token) {
//       toast.error("Authentication token is missing. Please log in again.");
//       return;
//     }

//     try {
//       const pickslipDateFormatted = new Date(data.pickslipDate).toISOString();
//       const promisedDeliveryDateFormatted = new Date(
//         data.promisedDeliveryDate
//       ).toISOString();

//       const payload = [
//         {
//           customerNumber: data.customerNumber,
//           pickslipDate: pickslipDateFormatted,
//           pickslipTime: data.pickslipTime,
//           shipmentNumber: data.shipmentNumber,
//           loadNumber: data.loadNumber,
//           orderNumber: data.orderNumber,
//           carrier: data.carrier,
//           vehicleRegNo: data.vehicleRegNo,
//           specialDeliveryInstructions:
//             data.specialDeliveryInstructions || "NULL",
//           promisedDeliveryDate: promisedDeliveryDateFormatted,
//           location: data.location,
//           pickedFromLocation: data.pickedFromLocation || "NULL",
//           lotNumber: data.lotNumber || "NULL",
//           pickedLotNumber: data.pickedLotNumber || "NULL",
//           quantity: data.quantity,
//           uom: data.uom,
//           quantityPerPallet: data.quantityPerPallet,
//           pickQuantityPerPack: data.pickQuantityPerPack || 0,
//           numberOfPacks: data.numberOfPacks,
//           numberOfPacksPicked: data.numberOfPacksPicked || 0,
//           totalQuantityPicked: data.totalQuantityPicked || 0,
//           productID: data.productID,
//           productDescription: data.productDescription,
//         },
//       ];

//       console.log("Pickslip Header API Payload being sent:", payload);

//       const response = await addPickslipHeader(payload, authHeader);

//       if (response && response[0]?.isSuccess) {
//         toast.success(
//           response[0].message || "Pickslip header created successfully!",
//           { duration: 3000 }
//         );

//         setSelectedProductId(data.productID);
//         setSelectedPickslipId(response[0].id);
//         setNumberOfPacks(data.numberOfPacks);

//         // Reset form to default values after successful submission
//         reset({
//           customerNumber: 0,
//           pickslipDate: formatDateToDateTimeLocal(new Date()),
//           pickslipTime: formatApiTime(new Date()),
//           shipmentNumber: "",
//           loadNumber: "",
//           orderNumber: "",
//           carrier: "",
//           vehicleRegNo: "",
//           specialDeliveryInstructions: null,
//           promisedDeliveryDate: formatDateToDateTimeLocal(
//             new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
//           ),
//           location: "",
//           pickedFromLocation: null,
//           lotNumber: null,
//           pickedLotNumber: null,
//           uom: "",
//           quantityPerPallet: 0,
//           numberOfPacks: 22,
//           pickQuantityPerPack: 0,
//           numberOfPacksPicked: 0,
//           totalQuantityPicked: 0,
//           productID: "",
//           productDescription: "",
//           quantity: 0,
//         });

//         // Clear search terms and results after successful submission
//         setProductSearchTerm("");
//         setSearchedProducts([]);
//         setCustomerSearchTerm("");
//         setSearchedCustomers([]);

//         onPickslipHeaderCreated(response[0].id);
//       } else {
//         const errorMessage =
//           (response && response[0]?.errorMessage?.join(", ")) ||
//           response[0]?.message ||
//           "Failed to create pickslip header.";
//         toast.error(errorMessage, { duration: 5000 });
//       }
//     } catch (error: any) {
//       const errMsg =
//         error.response?.data?.message ||
//         error.message ||
//         "An unexpected error occurred.";
//       toast.error(`Error: ${errMsg}`, { duration: 5000 });
//       console.error("Error creating pickslip header:", error);
//     }
//   };

//   // Prepare product options for SubSelect from searchedProducts
//   const productIDSelectOptions = useMemo(() => {
//     return searchedProducts.map((p) => ({
//       value: p.materialID,
//       label: `${p.materialDescription} - ${p.materialID}`,
//     }));
//   }, [searchedProducts]);

//   // Prepare customer options for SubSelect from searchedCustomers
//   const customerSelectOptions = useMemo(() => {
//     return searchedCustomers.map((c) => ({
//       value: c.sapCode, // Use sapCode as the value (string)
//       // KEY FIX: Formatted label as "name, shipTo_Line2 - ID"
//       label: `${c.sapName}${c.shipTo_Line2 ? `, ${c.shipTo_Line2}` : ""} - ${
//         c.sapCode
//       }`,
//     }));
//   }, [searchedCustomers]);

//   return (
//     <Card className="max-w-6xl mx-auto p-6">
//       <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
//         Create New Pickslip
//       </h2>
//       <form onSubmit={handleSubmit(onSubmit)}>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {/* Customer Search Input */}
//           <SubInput
//             label="Search Customer (Name or ID)"
//             type="text"
//             value={customerSearchTerm}
//             onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//               setCustomerSearchTerm(e.target.value)
//             }
//             placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search customers...`}
//             icon={<FaSearch />}
//             className="col-span-1 md:col-span-2 lg:col-span-1"
//           />
//           {/* Customer Select (populated by search results) */}
//           <Controller
//             name="customerNumber"
//             control={control}
//             render={({ field }) => (
//               <SubSelect
//                 label="Select Customer"
//                 options={customerSelectOptions}
//                 {...field}
//                 onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
//                   field.onChange(Number(e.target.value)); // Convert sapCode to number
//                 }}
//                 error={
//                   errors.customerNumber?.message ||
//                   (errorCustomerSearch ?? undefined)
//                 }
//                 required={true}
//                 disabled={
//                   isLoadingCustomerSearch ||
//                   customerSearchTerm.trim().length < MIN_SEARCH_LENGTH
//                 }
//                 placeholder={
//                   isLoadingCustomerSearch
//                     ? "Searching..."
//                     : customerSearchTerm.trim().length < MIN_SEARCH_LENGTH
//                     ? `Type at least ${MIN_SEARCH_LENGTH} characters to search`
//                     : searchedCustomers.length > 0
//                     ? "Select a customer"
//                     : "No customers found, try another search"
//                 }
//               />
//             )}
//           />
//           {/* Product ID Search Input */}
//           <SubInput
//             label="Search Product ID"
//             type="text"
//             value={productSearchTerm}
//             onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//               setProductSearchTerm(e.target.value)
//             }
//             placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search products...`}
//             icon={<FaSearch />}
//             className="col-span-1 md:col-span-2 lg:col-span-1"
//           />
//           {/* Product ID Select (populated by search results) */}
//           <Controller
//             name="productID"
//             control={control}
//             render={({ field }) => (
//               <SubSelect
//                 label="Select Product ID"
//                 options={productIDSelectOptions}
//                 {...field}
//                 onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
//                   field.onChange(e);
//                 }}
//                 error={
//                   errors.productID?.message || (errorProductSearch ?? undefined)
//                 }
//                 required={true}
//                 disabled={
//                   isLoadingProductSearch ||
//                   productSearchTerm.trim().length < MIN_SEARCH_LENGTH
//                 }
//                 placeholder={
//                   isLoadingProductSearch
//                     ? "Searching..."
//                     : productSearchTerm.trim().length < MIN_SEARCH_LENGTH
//                     ? ``
//                     : searchedProducts.length > 0
//                     ? "Select a product"
//                     : "No products found, try another search"
//                 }
//               />
//             )}
//           />
//           <SubInput
//             label="Product Description"
//             type="text"
//             {...register("productDescription")}
//             error={errors.productDescription?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubInput
//             label="Shipment Number"
//             type="text"
//             {...register("shipmentNumber")}
//             error={errors.shipmentNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Load Number"
//             type="text"
//             {...register("loadNumber")}
//             error={errors.loadNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Order Number"
//             type="text"
//             {...register("orderNumber")}
//             error={errors.orderNumber?.message}
//             required={true}
//           />
//           <SubInput
//             label="Carrier"
//             type="text"
//             {...register("carrier")}
//             error={errors.carrier?.message}
//             required={true}
//           />
//           <SubInput
//             label="Vehicle Reg. No."
//             type="text"
//             {...register("vehicleRegNo")}
//             error={errors.vehicleRegNo?.message}
//             required={true}
//           />
//           <SubInput
//             label="Special Delivery Instructions"
//             type="text"
//             {...register("specialDeliveryInstructions")}
//             error={errors.specialDeliveryInstructions?.message}
//             required={false}
//           />

//           <Controller
//             name="promisedDeliveryDate"
//             control={control}
//             render={({ field }) => (
//               <DateTimeLocalInput
//                 label="Promised Delivery Date"
//                 type="date"
//                 {...field}
//                 error={errors.promisedDeliveryDate?.message}
//                 required={true}
//               />
//             )}
//           />
//           <SubInput
//             label="Location"
//             type="text"
//             {...register("location")}
//             error={errors.location?.message}
//             required={true}
//           />
//           <SubInput
//             label="Picked From Location"
//             type="text"
//             {...register("pickedFromLocation")}
//             error={errors.pickedFromLocation?.message}
//             required={false}
//           />
//           <SubInput
//             label="Lot Number"
//             type="text"
//             {...register("lotNumber")}
//             error={errors.lotNumber?.message}
//             required={false}
//           />
//           <SubInput
//             label="Picked Lot Number"
//             type="text"
//             {...register("pickedLotNumber")}
//             error={errors.pickedLotNumber?.message}
//             required={false}
//           />

//           <SubInput
//             label="Quantity"
//             type="number"
//             step="0.001"
//             {...register("quantity")}
//             error={errors.quantity?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubInput
//             label="UOM"
//             type="text"
//             {...register("uom")}
//             error={errors.uom?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubInput
//             label="Quantity Per Pallet"
//             type="number"
//             step="0.001"
//             {...register("quantityPerPallet")}
//             error={errors.quantityPerPallet?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubInput
//             label="Pick Quantity Per Pack"
//             type="number"
//             step="0.001"
//             {...register("pickQuantityPerPack")}
//             error={errors.pickQuantityPerPack?.message}
//             required={false}
//           />
//           <SubInput
//             label="Number of Packs"
//             type="number"
//             step="1"
//             {...register("numberOfPacks")}
//             error={errors.numberOfPacks?.message}
//             required={true}
//           />
//           <SubInput
//             label="Number of Packs Picked"
//             type="number"
//             step="1"
//             {...register("numberOfPacksPicked")}
//             error={errors.numberOfPacksPicked?.message}
//             required={false}
//           />
//           <SubInput
//             label="Total Quantity Picked"
//             type="number"
//             step="0.01"
//             {...register("totalQuantityPicked")}
//             error={errors.totalQuantityPicked?.message}
//             required={false}
//           />
//           <Controller
//             name="pickslipDate"
//             control={control}
//             render={({ field }) => (
//               <DateTimeLocalInput
//                 label="Pickslip Date"
//                 type="date"
//                 {...field}
//                 error={errors.pickslipDate?.message}
//                 required={true}
//               />
//             )}
//           />
//           <Controller
//             name="pickslipTime"
//             control={control}
//             render={({ field }) => (
//               <SubInput
//                 label="Pickslip Time"
//                 type="time"
//                 step="1"
//                 {...field}
//                 error={errors.pickslipTime?.message}
//                 required={true}
//               />
//             )}
//           />
//         </div>

//         <Button
//           type="submit"
//           disabled={isSubmitting}
//           className="w-full mt-8 py-3 text-xl"
//           icon={
//             isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />
//           }
//         >
//           {isSubmitting ? "Creating Pickslip..." : "Create Pickslip"}
//         </Button>
//       </form>
//     </Card>
//   );
// };

// export default CreatePickslipHeaderForm;



interface CreatePickslipHeaderFormProps {
  onPickslipCreated: (pickslipId: string) => void;
}

const CreatePickslipHeaderForm: React.FC<CreatePickslipHeaderFormProps> = ({ onPickslipCreated }) => {
  const { token } = useUserAuth();

  const authHeader = useMemo(() => ({ Authorization: token ? `Bearer ${token}` : '' }), [token]);

  // Form states
  const [customerNumber, setCustomerNumber] = useState<number | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSearchResult | null>(null);

  const [pickslipNumber, setPickslipNumber] = useState<string>('');
  const [pickslipDate, setPickslipDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [pickslipTime, setPickslipTime] = useState<string>(new Date().toTimeString().split(' ')[0].substring(0, 5));
  const [shipmentNumber, setShipmentNumber] = useState<string>('');
  const [loadNumber, setLoadNumber] = useState<string>('');
  // const [orderNumber, setOrderNumber] = useState<string>('');
  const [carrier, setCarrier] = useState<string>('');
  const [vehicleRegNo, setVehicleRegNo] = useState<string>('');
  const [specialDeliveryInstructions, setSpecialDeliveryInstructions] = useState<string>('');
  const [promisedDeliveryDate, setPromisedDeliveryDate] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [pickedFromLocation, setPickedFromLocation] = useState<string>('');
  const [lotNumber, setLotNumber] = useState<string>('');
  const [pickedLotNumber, setPickedLotNumber] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [uom, setUom] = useState<string>('');
  const [quantityPerPallet, setQuantityPerPallet] = useState<string>('');
  const [pickQuantityPerPack, setPickQuantityPerPack] = useState<string>('');
  const [numberOfPacks, setNumberOfPacks] = useState<string>('');
  const [numberOfPacksPicked, setNumberOfPacksPicked] = useState<string>('');
  const [totalQuantityPicked, setTotalQuantityPicked] = useState<string>('');
  
  const [productID, setProductID] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<ProductSearchResult | null>(null);
  const [productDescription, setProductDescription] = useState<string>('');


  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Effect to update productDescription when selectedProduct changes
  useEffect(() => {
    if (selectedProduct) {
      setProductDescription(selectedProduct.productDescription || selectedProduct.productName || '');
      setProductID(selectedProduct.productID);
    } else {
      setProductDescription('');
      setProductID('');
    }
  }, [selectedProduct]);

  // Effect to update customerNumber when selectedCustomer changes
  useEffect(() => {
    if (selectedCustomer) {
      setCustomerNumber(selectedCustomer.customerNumber);
    } else {
      setCustomerNumber(null);
    }
  }, [selectedCustomer]);


  const validateForm = useCallback(() => {
    const errors: { [key: string]: string } = {};

    if (customerNumber === null) errors.customerNumber = 'Customer is required.';
    if (!pickslipNumber.trim()) errors.pickslipNumber = 'Pickslip Number is required.';
    if (!pickslipDate) errors.pickslipDate = 'Pickslip Date is required.';
    if (!pickslipTime) errors.pickslipTime = 'Pickslip Time is required.';
    if (!shipmentNumber.trim()) errors.shipmentNumber = 'Shipment Number is required.';
    if (!loadNumber.trim()) errors.loadNumber = 'Load Number is required.';
    // if (!orderNumber.trim()) errors.orderNumber = 'Order Number is required.';
    if (!carrier.trim()) errors.carrier = 'Carrier is required.';
    if (!vehicleRegNo.trim()) errors.vehicleRegNo = 'Vehicle Registration No. is required.';
    if (!promisedDeliveryDate) errors.promisedDeliveryDate = 'Promised Delivery Date is required.';
    else if (new Date(promisedDeliveryDate) < new Date(new Date().setHours(0,0,0,0))) {
      errors.promisedDeliveryDate = 'Promised Delivery Date cannot be in the past.';
    }
    if (!location.trim()) errors.location = 'Location is required.';
    if (!pickedFromLocation.trim()) errors.pickedFromLocation = 'Picked From Location is required.';
    if (!lotNumber.trim()) errors.lotNumber = 'Lot Number is required.';
    if (!pickedLotNumber.trim()) errors.pickedLotNumber = 'Picked Lot Number is required.';
    if (isNaN(parseFloat(quantity)) || parseFloat(quantity) <= 0) errors.quantity = 'Quantity must be a positive number.';
    if (!uom.trim()) errors.uom = 'UOM is required.';
    if (isNaN(parseFloat(quantityPerPallet)) || parseFloat(quantityPerPallet) <= 0) errors.quantityPerPallet = 'Quantity Per Pallet must be a positive number.';
    if (isNaN(parseFloat(pickQuantityPerPack)) || parseFloat(pickQuantityPerPack) <= 0) errors.pickQuantityPerPack = 'Pick Quantity Per Pack must be a positive number.';
    if (isNaN(parseFloat(numberOfPacks)) || parseFloat(numberOfPacks) <= 0) errors.numberOfPacks = 'Number Of Packs must be a positive number.';
    if (isNaN(parseFloat(numberOfPacksPicked)) || parseFloat(numberOfPacksPicked) <= 0) errors.numberOfPacksPicked = 'Number Of Packs Picked must be a positive number.';
    if (isNaN(parseFloat(totalQuantityPicked)) || parseFloat(totalQuantityPicked) <= 0) errors.totalQuantityPicked = 'Total Quantity Picked must be a positive number.';
    if (!productID) errors.productID = 'Product is required.';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [
    customerNumber, pickslipNumber, pickslipDate, pickslipTime, shipmentNumber, loadNumber,
    // orderNumber,
    carrier, vehicleRegNo, specialDeliveryInstructions, promisedDeliveryDate, location,
    pickedFromLocation, lotNumber, pickedLotNumber, quantity, uom, quantityPerPallet,
    pickQuantityPerPack, numberOfPacks, numberOfPacksPicked, totalQuantityPicked, productID
  ]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    if (!validateForm()) {
      toast.error('Please correct the errors in the form.', { duration: 3000 });
      return;
    }

    if (!token) {
      toast.error('Authentication token is missing. Please log in again.', { duration: 5000 });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: PickslipHeaderCreatePayload[] = [{
        customerNumber: customerNumber!,
        pickslipNumber: parseInt(pickslipNumber),
        pickslipDate: new Date(pickslipDate).toISOString(),
        pickslipTime: pickslipTime,
        shipmentNumber: shipmentNumber.trim(),
        loadNumber: loadNumber.trim(),
        // orderNumber: orderNumber.trim(),
        carrier: carrier.trim(),
        vehicleRegNo: vehicleRegNo.trim(),
        specialDeliveryInstructions: specialDeliveryInstructions.trim(),
        promisedDeliveryDate: new Date(promisedDeliveryDate).toISOString(),
        location: location.trim(),
        pickedFromLocation: pickedFromLocation.trim(),
        lotNumber: lotNumber.trim(),
        pickedLotNumber: pickedLotNumber.trim(),
        quantity: parseFloat(quantity),
        uom: uom.trim(),
        quantityPerPallet: parseFloat(quantityPerPallet),
        pickQuantityPerPack: parseFloat(pickQuantityPerPack),
        numberOfPacks: parseFloat(numberOfPacks),
        numberOfPacksPicked: parseFloat(numberOfPacksPicked),
        totalQuantityPicked: parseFloat(totalQuantityPicked),
        productID: productID,
        productDescription: productDescription,
      }];

      console.log('Create Pickslip Header Payload:', payload);

      const response = await addPickslipHeader(payload, authHeader);

      if (response && response[0]?.isSuccess) {
        const pickslipHeaderId = response[0].id;
        toast.success(response[0].message || 'Pickslip Header created successfully!', { duration: 4000 });
        onPickslipCreated(pickslipHeaderId);

        // Reset form fields
        setCustomerNumber(null);
        setSelectedCustomer(null);
        setPickslipNumber('');
        setPickslipDate(new Date().toISOString().split('T')[0]);
        setPickslipTime(new Date().toTimeString().split(' ')[0].substring(0, 5));
        setShipmentNumber('');
        setLoadNumber('');
        // setOrderNumber('');
        setCarrier('');
        setVehicleRegNo('');
        setSpecialDeliveryInstructions('');
        setPromisedDeliveryDate('');
        setLocation('');
        setPickedFromLocation('');
        setLotNumber('');
        setPickedLotNumber('');
        setQuantity('');
        setUom('');
        setQuantityPerPallet('');
        setPickQuantityPerPack('');
        setNumberOfPacks('');
        setNumberOfPacksPicked('');
        setTotalQuantityPicked('');
        setProductID('');
        setSelectedProduct(null);
        setProductDescription('');

      } else {
        const errorMessage = response && response[0]?.errorMessage?.join(', ') || response[0]?.message || 'Failed to create Pickslip Header.';
        toast.error(errorMessage, { duration: 5000 });
      }
    } catch (error: any) {
      const errMsg = error.response?.data?.message || error.message || 'An unexpected error occurred during Pickslip Header creation.';
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error('Error creating Pickslip Header:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    customerNumber, pickslipNumber, pickslipDate, pickslipTime, shipmentNumber, loadNumber,
    // orderNumber,
    carrier, vehicleRegNo, specialDeliveryInstructions, promisedDeliveryDate, location,
    pickedFromLocation, lotNumber, pickedLotNumber, quantity, uom, quantityPerPallet,
    pickQuantityPerPack, numberOfPacks, numberOfPacksPicked, totalQuantityPicked, productID, productDescription,
    authHeader, onPickslipCreated, validateForm, token
  ]);


  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700"
    >
      <div className="flex items-center justify-center mb-8">
        <FaClipboard className="text-4xl text-blue-600 dark:text-blue-400 mr-3" />
        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400">Create Pickslip</h1>
      </div>

      {/* NEW: Updated the form grid to be responsive: 1 col on small, 2 on medium, 3 on large screens */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Customer Search-Select Input */}
        <SearchSelectInput<CustomerSearchResult>
          label="Customer"
          placeholder="Search for customer by name or number"
          fetchSuggestions={(searchTerm) => searchCustomers(searchTerm, authHeader)}
          onSelect={setSelectedCustomer}
          renderSuggestion={(customer) => (
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-200">{customer.customerName}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">ID: {customer.customerNumber}</div>
            </div>
          )}
          renderSelected={(customer) => `${customer.customerName} (ID: ${customer.customerNumber})`}
          value={selectedCustomer}
          error={formErrors.customerNumber}
          icon={<FaUser />}
          required
          getKey={(customer) => customer.customerID}
        />

        {/* Product Search-Select Input */}
        <SearchSelectInput<ProductSearchResult>
          label="Product"
          placeholder="Search for product by ID or description"
          fetchSuggestions={(searchTerm) => searchProducts(searchTerm, authHeader)}
          onSelect={setSelectedProduct}
          renderSuggestion={(product) => (
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-200">{product.productName}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">ID: {product.productID} - {product.productDescription}</div>
            </div>
          )}
          renderSelected={(product) => `${product.productName} (ID: ${product.productID})`}
          value={selectedProduct}
          error={formErrors.productID}
          icon={<FaBoxOpen />}
          required
          getKey={(product) => product.productID}
        />

        {/* NEW: Reordered fields as requested */}
        <SubInput
          label="Quantity"
          type="number"
          value={quantity}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuantity(e.target.value)}
          placeholder="Enter Quantity"
          error={formErrors.quantity}
          icon={<FaCubes />}
          min="0"
          step="0.01"
          required
        />
        <SubInput
          label="UOM"
          type="text"
          value={uom}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUom(e.target.value)}
          placeholder="Enter Unit of Measure"
          error={formErrors.uom}
          icon={<FaRulerCombined />}
          required
        />
        <SubInput
          label="Quantity Per Pallet"
          type="number"
          value={quantityPerPallet}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuantityPerPallet(e.target.value)}
          placeholder="Enter Quantity Per Pallet"
          error={formErrors.quantityPerPallet}
          icon={<FaBoxes />}
          min="0"
          step="0.01"
          required
        />
        <SubInput
          label="Number Of Packs"
          type="number"
          value={numberOfPacks}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumberOfPacks(e.target.value)}
          placeholder="Enter Number Of Packs"
          error={formErrors.numberOfPacks}
          icon={<FaBoxes />}
          min="0"
          step="0.01"
          required
        />

        {/* The rest of the form fields follow below */}
        <SubInput
          label="Pickslip Number"
          type="number"
          value={pickslipNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickslipNumber(e.target.value)}
          placeholder="Enter Pickslip Number"
          error={formErrors.pickslipNumber}
          icon={<FaTag />}
          required
        />
        <SubInput
          label="Pickslip Date"
          type="date"
          value={pickslipDate}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickslipDate(e.target.value)}
          error={formErrors.pickslipDate}
          icon={<FaCalendarAlt />}
          required
        />
        <SubInput
          label="Pickslip Time"
          type="time"
          value={pickslipTime}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickslipTime(e.target.value)}
          error={formErrors.pickslipTime}
          icon={<FaCalendarAlt />}
          required
        />
        <SubInput
          label="Shipment Number"
          type="text"
          value={shipmentNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setShipmentNumber(e.target.value)}
          placeholder="Enter Shipment Number"
          error={formErrors.shipmentNumber}
          icon={<FaShippingFast />}
          required
        />
        <SubInput
          label="Load Number"
          type="text"
          value={loadNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLoadNumber(e.target.value)}
          placeholder="Enter Load Number"
          error={formErrors.loadNumber}
          icon={<FaTag />}
          required
        />
        {/* Order Number field commented out as per request */}
        {/* <SubInput
          label="Order Number"
          type="text"
          value={orderNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOrderNumber(e.target.value)}
          placeholder="Enter Order Number"
          error={formErrors.orderNumber}
          icon={<FaBarcode />}
          required
        /> */}
        <SubInput
          label="Carrier"
          type="text"
          value={carrier}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCarrier(e.target.value)}
          placeholder="Enter Carrier Name"
          error={formErrors.carrier}
          icon={<FaTruck />}
          required
        />
        <SubInput
          label="Vehicle Registration No."
          type="text"
          value={vehicleRegNo}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVehicleRegNo(e.target.value)}
          placeholder="Enter Vehicle Registration Number"
          error={formErrors.vehicleRegNo}
          icon={<FaShippingFast />}
          required
        />
        <SubInput
          label="Special Delivery Instructions"
          type="text"
          value={specialDeliveryInstructions}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpecialDeliveryInstructions(e.target.value)}
          placeholder="Any special instructions"
          error={formErrors.specialDeliveryInstructions}
          icon={<FaClipboard />}
        />
        <SubInput
          label="Promised Delivery Date"
          type="date"
          value={promisedDeliveryDate}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPromisedDeliveryDate(e.target.value)}
          error={formErrors.promisedDeliveryDate}
          icon={<FaCalendarAlt />}
          required
        />
        <SubInput
          label="Location"
          type="text"
          value={location}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
          placeholder="Enter Location"
          error={formErrors.location}
          icon={<FaMapMarkerAlt />}
          required
        />
        <SubInput
          label="Picked From Location"
          type="text"
          value={pickedFromLocation}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickedFromLocation(e.target.value)}
          placeholder="Enter Picked From Location"
          error={formErrors.pickedFromLocation}
          icon={<FaWarehouse />}
          required
        />
        <SubInput
          label="Lot Number"
          type="text"
          value={lotNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLotNumber(e.target.value)}
          placeholder="Enter Lot Number"
          error={formErrors.lotNumber}
          icon={<FaBarcode />}
          required
        />
        <SubInput
          label="Picked Lot Number"
          type="text"
          value={pickedLotNumber}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickedLotNumber(e.target.value)}
          placeholder="Enter Picked Lot Number"
          error={formErrors.pickedLotNumber}
          icon={<FaBarcode />}
          required
        />
        <SubInput
          label="Pick Quantity Per Pack"
          type="number"
          value={pickQuantityPerPack}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPickQuantityPerPack(e.target.value)}
          placeholder="Enter Pick Quantity Per Pack"
          error={formErrors.pickQuantityPerPack}
          icon={<FaBoxes />}
          min="0"
          step="0.01"
          required
        />
        <SubInput
          label="Number Of Packs Picked"
          type="number"
          value={numberOfPacksPicked}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumberOfPacksPicked(e.target.value)}
          placeholder="Enter Number Of Packs Picked"
          error={formErrors.numberOfPacksPicked}
          icon={<FaBoxes />}
          min="0"
          step="0.01"
          required
        />
        <SubInput
          label="Total Quantity Picked"
          type="number"
          value={totalQuantityPicked}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTotalQuantityPicked(e.target.value)}
          placeholder="Enter Total Quantity Picked"
          error={formErrors.totalQuantityPicked}
          icon={<FaWeight />}
          min="0"
          step="0.01"
          required
        />

        {/* The submit button spans all columns */}
        <div className="md:col-span-2 lg:col-span-3 mt-4">
          <Button
            type="submit"
            disabled={isSubmitting}
            variant="primary"
            className="w-full py-3 text-lg font-semibold rounded-md shadow-md transition-all duration-300 ease-in-out hover:scale-105"
            icon={isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />}
          >
            {isSubmitting ? 'Saving Pickslip...' : 'Save Pickslip'}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreatePickslipHeaderForm;
