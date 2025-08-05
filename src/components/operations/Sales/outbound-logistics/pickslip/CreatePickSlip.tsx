import React, { useState, useEffect, useMemo } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  FaSpinner,
  FaSave
} from "react-icons/fa"; // Added FaBoxes, FaPlusCircle for consistency
import { useUserAuth } from "../../../../../context/auth/AuthContext";
import { useProductContext } from "../../../../../context/production/ProductContext";
import { usePickslipContext } from "../../../../../context/sales/PickSlipContext";
import { addPickslipHeader } from "../../../../../api/sales/pickslip";
import Card from "../../../../common/Card";
import SubInput from "../../../../form/input/SubInput";
import DateTimeLocalInput from "../../../../ui/DatePicker";
import Button from "../../../../ui/button/Button";
import {
  getCustomerByNameOrId,
  getProductByNameOrId,
} from "../../../../../api/sales/salesService";   // Props for the CreatePickslipHeaderForm component
import AutocompleteField from "../../../../ui/search/SearchField";



const formatDateToDateTimeLocal = (date: Date | null) => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Utility function to format time for API (HH:MM:SS)
const formatApiTime = (date: Date) => {
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getSeconds().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
};

// Define minimum search length for performance
const MIN_SEARCH_LENGTH = 3;

// --- Zod schema and types
// const pickslipHeaderSchema = z.object({
//   customerNumber: z.number({ invalid_type_error: "Customer Number is required" }).min(1, "Customer Number is required"),
//   customerName: z.string().min(1, "Customer Name is required"),
//   pickslipDate: z.string().min(1, "Pickslip Date is required"),
//   pickslipTime: z.string().min(1, "Pickslip Time is required"),
//   shipmentNumber: z.string().min(1, "Shipment Number is required"),
//   loadNumber: z.string().min(1, "Load Number is required"),
//   carrier: z.string().min(1, "Carrier is required"),
//   vehicleRegNo: z.string().min(1, "Vehicle Reg. No. is required"),
//   specialDeliveryInstructions: z.string().nullable(),
//   promisedDeliveryDate: z.string().min(1, "Promised Delivery Date is required"),
//   location: z.string().min(1, "Location is required"),
//   pickedFromLocation: z.string().nullable(),
//   lotNumber: z.string().nullable(),
//   pickedLotNumber: z.string().nullable(),
//   uom: z.string().min(1, "UOM is required"),
//   quantityPerPallet: z.number({ invalid_type_error: "Quantity Per Pallet is required" }).min(0.001, "Quantity Per Pallet must be greater than 0"),
//   numberOfPacks: z.number({ invalid_type_error: "Number of Packs is required" }).min(1, "Number of Packs is required"),
//   pickQuantityPerPack: z.number({ invalid_type_error: "Pick Quantity Per Pack must be a number" }).nullable(),
//   numberOfPacksPicked: z.number({ invalid_type_error: "Number of Packs Picked must be a number" }).nullable(),
//   totalQuantityPicked: z.number({ invalid_type_error: "Total Quantity Picked must be a number" }).nullable(),
//   productID: z.string().min(1, "Product ID is required"),
//   productDescription: z.string().min(1, "Product Description is required"),
//   quantity: z.number({ invalid_type_error: "Quantity is required" }).min(0.001, "Quantity must be greater than 0"),
// });

// type PickslipHeaderFormInputs = z.infer<typeof pickslipHeaderSchema>;

// // --- Props interface
// interface CreatePickslipHeaderFormProps {
//   onPickslipHeaderCreated: (pickslipId: string) => void;
// }

// const CreatePickslipHeaderForm: React.FC<CreatePickslipHeaderFormProps> = ({
//   onPickslipHeaderCreated,
// }) => {
//   const { token } = useUserAuth();
//   const { setSelectedProductDetails, clearSelectedProductDetails, setNumberOfPacks } = useProductContext();
//   const { setSelectedPickslipId } = usePickslipContext();

//   const authHeader: { Authorization: string } = useMemo(
//     () => ({
//       Authorization: token ? `Bearer ${token}` : "",
//     }),
//     [token]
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
//       customerName: "",
//       pickslipDate: formatDateToDateTimeLocal(new Date()),
//       pickslipTime: formatApiTime(new Date()),
//       shipmentNumber: "",
//       loadNumber: "",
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
//   const selectedProduct = watch("productID");
//   const selectedCustomerNumber = watch("customerNumber");

//   const [selectedCustomer, setSelectedCustomer] = useState<{ id: string | number; label: string; sapName: string } | null>(null);
//   const [selectedProductAutocomplete, setSelectedProductAutocomplete] = useState<{ id: string | number; label: string, materialID: string, materialDescription: string, unitCode: string, quantityPerPallet: number } | null>(null);

//   // Effect to calculate quantity based on numberOfPacks and quantityPerPallet
//   useEffect(() => {
//     const calculatedQuantity =
//       (numberOfPacksWatch || 0) * (quantityPerPalletWatch || 0);
//     setValue("quantity", parseFloat(calculatedQuantity.toFixed(3)));
//   }, [numberOfPacksWatch, quantityPerPalletWatch, setValue]);

//   // Effect to set other product-related fields when a product is selected
//   useEffect(() => {
//     if (selectedProductAutocomplete) {
//       setValue("productID", selectedProductAutocomplete.materialID);
//       setValue("productDescription", selectedProductAutocomplete.materialDescription);
//       setValue("uom", selectedProductAutocomplete.unitCode);
//       setValue("quantityPerPallet", selectedProductAutocomplete.quantityPerPallet);

//       const currentNumberOfPacks = watch("numberOfPacks");
//       setValue(
//         "quantity",
//         parseFloat(
//           (currentNumberOfPacks * selectedProductAutocomplete.quantityPerPallet).toFixed(3)
//         )
//       );

//       setSelectedProductDetails({
//         productID: selectedProductAutocomplete.materialID,
//         productDescription: selectedProductAutocomplete.materialDescription,
//         uom: selectedProductAutocomplete.unitCode === "MIL" ? "TH" : "EA",
//         quantityPerPallet: selectedProductAutocomplete.quantityPerPallet,
//       });
//     } else {
//       setValue("productID", "");
//       setValue("productDescription", "");
//       setValue("uom", "");
//       setValue("quantityPerPallet", 0);
//       setValue("quantity", 0);
//       clearSelectedProductDetails();
//     }
//   }, [selectedProductAutocomplete, setValue, watch, setSelectedProductDetails, clearSelectedProductDetails]);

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
//           customerName: data.customerName,
//           pickslipDate: pickslipDateFormatted,
//           pickslipTime: data.pickslipTime,
//           shipmentNumber: data.shipmentNumber,
//           loadNumber: data.loadNumber,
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
//           response[0].message || "Pickslip created successfully!",
//           { duration: 3000 }
//         );

//         setNumberOfPacks(data.numberOfPacks);
//         setSelectedPickslipId(response[0].id);

//         reset({
//           customerNumber: 0,
//           customerName: "",
//           pickslipDate: formatDateToDateTimeLocal(new Date()),
//           pickslipTime: formatApiTime(new Date()),
//           shipmentNumber: "",
//           loadNumber: "",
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

//         setSelectedCustomer(null);
//         setSelectedProductAutocomplete(null);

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

//   return (
//     <Card className="max-w-6xl mx-auto p-6">
//       <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
//         Create New Pickslip
//       </h2>
//       <form onSubmit={handleSubmit(onSubmit)}>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

//           <Controller
//             name="customerNumber"
//             control={control}
//             render={({ field }) => (
//               <AutocompleteField
//                 label="Search & Select Customer"
//                 placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search customers...`}
//                 onSearch={async (query) => {
//                   const response = await getCustomerByNameOrId(query, authHeader);
//                   if (Array.isArray(response)) {
//                     return response.map(c => ({
//                       id: c.sapCode,
//                       label: `${c.sapName}${c.shipTo_Line2 ? `, ${c.shipTo_Line2}` : ""} - ${c.sapCode}`,
//                       ...c
//                     }));
//                   }
//                   return [];
//                 }}
//                 onSelect={(customer) => {
//                   if (customer) {
//                     field.onChange(Number(customer.id));
//                     setValue("customerName", customer.sapName);
//                     setSelectedCustomer(customer as any);
//                   } else {
//                     field.onChange(0);
//                     setValue("customerName", "");
//                     setSelectedCustomer(null);
//                   }
//                 }}
//                 value={selectedCustomer}
//                 error={errors.customerNumber?.message}
//                 minSearchLength={MIN_SEARCH_LENGTH}
//               />
//             )}
//           />

//           <Controller
//             name="productID"
//             control={control}
//             render={({ field }) => (
//               <AutocompleteField
//                 label="Search & Select Product"
//                 placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search products...`}
//                 onSearch={async (query) => {
//                   const response = await getProductByNameOrId(query, authHeader);
//                   if (Array.isArray(response)) {
//                     return response.map(p => ({
//                       id: p.materialID,
//                       label: `${p.materialDescription} - ${p.materialID}`,
//                       ...p
//                     }));
//                   }
//                   return [];
//                 }}
//                 onSelect={(product) => {
//                   if (product) {
//                     field.onChange(product.id);
//                     setSelectedProductAutocomplete(product as any);
//                   } else {
//                     field.onChange("");
//                     setSelectedProductAutocomplete(null);
//                   }
//                 }}
//                 value={selectedProductAutocomplete}
//                 error={errors.productID?.message}
//                 minSearchLength={MIN_SEARCH_LENGTH}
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
//             label="Quantity"
//             type="number"
//             step="0.001"
//             {...register("quantity", { valueAsNumber: true })}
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
//             {...register("quantityPerPallet", { valueAsNumber: true })}
//             error={errors.quantityPerPallet?.message}
//             readOnly
//             className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
//             required={true}
//           />
//           <SubInput
//             label="Number of Packs"
//             type="number"
//             step="1"
//             {...register("numberOfPacks", { valueAsNumber: true })}
//             error={errors.numberOfPacks?.message}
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
//                 type="datetime-local"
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
//             label="Pick Quantity Per Pack"
//             type="number"
//             step="0.001"
//             {...register("pickQuantityPerPack", { valueAsNumber: true })}
//             error={errors.pickQuantityPerPack?.message}
//             required={false}
//           />
//           <SubInput
//             label="Number of Packs Picked"
//             type="number"
//             step="1"
//             {...register("numberOfPacksPicked", { valueAsNumber: true })}
//             error={errors.numberOfPacksPicked?.message}
//             required={false}
//           />
//           <SubInput
//             label="Total Quantity Picked"
//             type="number"
//             step="0.01"
//             {...register("totalQuantityPicked", { valueAsNumber: true })}
//             error={errors.totalQuantityPicked?.message}
//             required={false}
//           />
//           <Controller
//             name="pickslipDate"
//             control={control}
//             render={({ field }) => (
//               <DateTimeLocalInput
//                 label="Pickslip Date *"
//                 type="datetime-local"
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


const pickslipHeaderSchema = z.object({
  customerNumber: z.number({ invalid_type_error: "Customer Number is required" }).min(1, "Customer Number is required"),
  customerName: z.string().min(1, "Customer Name is required"),
  pickslipDate: z.string().min(1, "Pickslip Date is required"),
  pickslipTime: z.string().min(1, "Pickslip Time is required"),
  shipmentNumber: z.string().min(1, "Shipment Number is required"),
  loadNumber: z.string().min(1, "Load Number is required"),
  carrier: z.string().min(1, "Carrier is required"),
  vehicleRegNo: z.string().min(1, "Vehicle Reg. No. is required"),
  specialDeliveryInstructions: z.string().nullable(),
  promisedDeliveryDate: z.string().min(1, "Promised Delivery Date is required"),
  location: z.string().min(1, "Location is required"),
  pickedFromLocation: z.string().nullable(),
  lotNumber: z.string().nullable(),
  pickedLotNumber: z.string().nullable(),
  uom: z.string().min(1, "UOM is required"),
  quantityPerPallet: z.number({ invalid_type_error: "Quantity Per Pallet is required" }).min(0.001, "Quantity Per Pallet must be greater than 0"),
  numberOfPacks: z.number({ invalid_type_error: "Number of Packs is required" }).min(1, "Number of Packs is required"),
  pickQuantityPerPack: z.number({ invalid_type_error: "Pick Quantity Per Pack must be a number" }).nullable(),
  numberOfPacksPicked: z.number({ invalid_type_error: "Number of Packs Picked must be a number" }).nullable(),
  totalQuantityPicked: z.number({ invalid_type_error: "Total Quantity Picked must be a number" }).nullable(),
  productID: z.string().min(1, "Product ID is required"),
  productDescription: z.string().min(1, "Product Description is required"),
  quantity: z.number({ invalid_type_error: "Quantity is required" }).min(0.001, "Quantity must be greater than 0"),
});

// --- THIS LINE IS THE FIX ---
type PickslipHeaderFormInputs = z.infer<typeof pickslipHeaderSchema>;

// --- Props interface
interface CreatePickslipHeaderFormProps {
  onPickslipHeaderCreated: (pickslipId: string) => void;
}

const CreatePickslipHeaderForm: React.FC<CreatePickslipHeaderFormProps> = ({
  onPickslipHeaderCreated,
}) => {
  const { token } = useUserAuth();
  const { setSelectedProductDetails, clearSelectedProductDetails, setNumberOfPacks } = useProductContext();
  const { setSelectedPickslipId } = usePickslipContext();

  const authHeader: { Authorization: string } = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
    }),
    [token]
  );

  const {
    handleSubmit,
    control,
    register,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<PickslipHeaderFormInputs>({
    resolver: zodResolver(pickslipHeaderSchema),
    defaultValues: {
      customerNumber: 0,
      customerName: "",
      pickslipDate: formatDateToDateTimeLocal(new Date()),
      pickslipTime: formatApiTime(new Date()),
      shipmentNumber: "",
      loadNumber: "",
      carrier: "",
      vehicleRegNo: "",
      specialDeliveryInstructions: null,
      promisedDeliveryDate: formatDateToDateTimeLocal(
        new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
      ),
      location: "",
      pickedFromLocation: null,
      lotNumber: null,
      pickedLotNumber: null,
      uom: "",
      quantityPerPallet: 0,
      numberOfPacks: 22,
      pickQuantityPerPack: 0,
      numberOfPacksPicked: 0,
      totalQuantityPicked: 0,
      productID: "",
      productDescription: "",
      quantity: 0,
    },
  });

  const numberOfPacksWatch = watch("numberOfPacks");
  const quantityPerPalletWatch = watch("quantityPerPallet");
  // const selectedProduct = watch("productID");
  // const selectedCustomerNumber = watch("customerNumber");

  const [selectedCustomer, setSelectedCustomer] = useState<{ id: string | number; label: string; sapName: string } | null>(null);
  const [selectedProductAutocomplete, setSelectedProductAutocomplete] = useState<{
    id: string | number;
    label: string;
    materialID: string;
    materialDescription: string;
    unitCode: string;
    unitCodeText: string;
    quantityPerPallet: number;
  } | null>(null);

  useEffect(() => {
    const calculatedQuantity =
      (numberOfPacksWatch || 0) * (quantityPerPalletWatch || 0);
    setValue("quantity", parseFloat(calculatedQuantity.toFixed(3)));
  }, [numberOfPacksWatch, quantityPerPalletWatch, setValue]);

  useEffect(() => {
    if (selectedProductAutocomplete) {
      setValue("productID", selectedProductAutocomplete.materialID);
      setValue("productDescription", selectedProductAutocomplete.materialDescription);
      setValue("uom", selectedProductAutocomplete.unitCodeText);
      setValue("quantityPerPallet", selectedProductAutocomplete.quantityPerPallet);

      const currentNumberOfPacks = watch("numberOfPacks");
      setValue(
        "quantity",
        parseFloat(
          (currentNumberOfPacks * selectedProductAutocomplete.quantityPerPallet).toFixed(3)
        )
      );

      setSelectedProductDetails({
        productID: selectedProductAutocomplete.materialID,
        productDescription: selectedProductAutocomplete.materialDescription,
        uom: selectedProductAutocomplete.unitCode,
        quantityPerPallet: selectedProductAutocomplete.quantityPerPallet,
      });
    } else {
      setValue("productID", "");
      setValue("productDescription", "");
      setValue("uom", "");
      setValue("quantityPerPallet", 0);
      setValue("quantity", 0);
      clearSelectedProductDetails();
    }
  }, [selectedProductAutocomplete, setValue, watch, setSelectedProductDetails, clearSelectedProductDetails]);

  const onSubmit: SubmitHandler<PickslipHeaderFormInputs> = async (data) => {
    console.log("Pickslip Header Form Data before submission:", data);

    if (!token) {
      toast.error("Authentication token is missing. Please log in again.");
      return;
    }

    if (!selectedProductAutocomplete) {
      toast.error("Please select a product before submitting the form.");
      return;
    }

    try {
      const pickslipDateFormatted = new Date(data.pickslipDate).toISOString();
      const promisedDeliveryDateFormatted = new Date(
        data.promisedDeliveryDate
      ).toISOString();

      const payload = [
        {
          customerNumber: data.customerNumber,
          customerName: data.customerName,
          pickslipDate: pickslipDateFormatted,
          pickslipTime: data.pickslipTime,
          shipmentNumber: data.shipmentNumber,
          loadNumber: data.loadNumber,
          carrier: data.carrier,
          vehicleRegNo: data.vehicleRegNo,
          specialDeliveryInstructions:
            data.specialDeliveryInstructions || "NULL",
          promisedDeliveryDate: promisedDeliveryDateFormatted,
          location: data.location,
          pickedFromLocation: data.pickedFromLocation || "NULL",
          lotNumber: data.lotNumber || "NULL",
          pickedLotNumber: data.pickedLotNumber || "NULL",
          quantity: data.quantity,
          uom: selectedProductAutocomplete.unitCode,
          quantityPerPallet: data.quantityPerPallet,
          pickQuantityPerPack: data.pickQuantityPerPack || 0,
          numberOfPacks: data.numberOfPacks,
          numberOfPacksPicked: data.numberOfPacksPicked || 0,
          totalQuantityPicked: data.totalQuantityPicked || 0,
          productID: data.productID,
          productDescription: data.productDescription,
        },
      ];

      console.log("Pickslip Header API Payload being sent:", payload);

      const response = await addPickslipHeader(payload, authHeader);

      if (response && response[0]?.isSuccess) {
        toast.success(
          response[0].message || "Pickslip created successfully!",
          { duration: 3000 }
        );

        setNumberOfPacks(data.numberOfPacks);
        setSelectedPickslipId(response[0].id);

        reset({
          customerNumber: 0,
          customerName: "",
          pickslipDate: formatDateToDateTimeLocal(new Date()),
          pickslipTime: formatApiTime(new Date()),
          shipmentNumber: "",
          loadNumber: "",
          carrier: "",
          vehicleRegNo: "",
          specialDeliveryInstructions: null,
          promisedDeliveryDate: formatDateToDateTimeLocal(
            new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
          ),
          location: "",
          pickedFromLocation: null,
          lotNumber: null,
          pickedLotNumber: null,
          uom: "",
          quantityPerPallet: 0,
          numberOfPacks: 22,
          pickQuantityPerPack: 0,
          numberOfPacksPicked: 0,
          totalQuantityPicked: 0,
          productID: "",
          productDescription: "",
          quantity: 0,
        });

        setSelectedCustomer(null);
        setSelectedProductAutocomplete(null);

        onPickslipHeaderCreated(response[0].id);
      } else {
        const errorMessage =
          (response && response[0]?.errorMessage?.join(", ")) ||
          response[0]?.message ||
          "Failed to create pickslip header.";
        toast.error(errorMessage, { duration: 5000 });
      }
    } catch (error: any) {
      const errMsg =
        error.response?.data?.message ||
        error.message ||
        "An unexpected error occurred.";
      toast.error(`Error: ${errMsg}`, { duration: 5000 });
      console.error("Error creating pickslip header:", error);
    }
  };

  return (
    <Card className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
        Create New Pickslip
      </h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          <Controller
            name="customerNumber"
            control={control}
            render={({ field }) => (
              <AutocompleteField
                label="Search & Select Customer"
                placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search customers...`}
                onSearch={async (query) => {
                  const response = await getCustomerByNameOrId(query, authHeader);
                  if (Array.isArray(response)) {
                    return response.map(c => ({
                      id: c.sapCode,
                      label: `${c.sapName}${c.shipTo_Line2 ? `, ${c.shipTo_Line2}` : ""} - ${c.sapCode}`,
                      ...c
                    }));
                  }
                  return [];
                }}
                onSelect={(customer) => {
                  if (customer) {
                    field.onChange(Number(customer.id));
                    setValue("customerName", customer.sapName);
                    setSelectedCustomer(customer as any);
                  } else {
                    field.onChange(0);
                    setValue("customerName", "");
                    setSelectedCustomer(null);
                  }
                }}
                value={selectedCustomer}
                error={errors.customerNumber?.message}
                minSearchLength={MIN_SEARCH_LENGTH}
              />
            )}
          />

          <Controller
            name="productID"
            control={control}
            render={({ field }) => (
              <AutocompleteField
                label="Search & Select Product"
                placeholder={`Type at least ${MIN_SEARCH_LENGTH} characters to search products...`}
                onSearch={async (query) => {
                  const response = await getProductByNameOrId(query, authHeader);
                  if (Array.isArray(response)) {
                    return response.map(p => ({
                      id: p.materialID,
                      label: `${p.materialDescription} - ${p.materialID}`,
                      ...p
                    }));
                  }
                  return [];
                }}
                onSelect={(product) => {
                  if (product) {
                    field.onChange(product.id);
                    setSelectedProductAutocomplete(product as any);
                  } else {
                    field.onChange("");
                    setSelectedProductAutocomplete(null);
                  }
                }}
                value={selectedProductAutocomplete}
                error={errors.productID?.message}
                minSearchLength={MIN_SEARCH_LENGTH}
              />
            )}
          />

          <SubInput
            label="Product Description"
            type="text"
            {...register("productDescription")}
            error={errors.productDescription?.message}
            readOnly
            className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
            required={true}
          />
          <SubInput
            label="Quantity"
            type="number"
            step="0.001"
            {...register("quantity", { valueAsNumber: true })}
            error={errors.quantity?.message}
            readOnly
            className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
            required={true}
          />
          <SubInput
            label="UOM"
            type="text"
            {...register("uom")}
            error={errors.uom?.message}
            readOnly
            className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
            required={true}
          />
          <SubInput
            label="Quantity Per Pallet"
            type="number"
            step="0.001"
            {...register("quantityPerPallet", { valueAsNumber: true })}
            error={errors.quantityPerPallet?.message}
            readOnly
            className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
            required={true}
          />
          <SubInput
            label="Number of Packs"
            type="number"
            step="1"
            {...register("numberOfPacks", { valueAsNumber: true })}
            error={errors.numberOfPacks?.message}
            required={true}
          />
          <SubInput
            label="Shipment Number"
            type="text"
            {...register("shipmentNumber")}
            error={errors.shipmentNumber?.message}
            required={true}
          />
          <SubInput
            label="Load Number"
            type="text"
            {...register("loadNumber")}
            error={errors.loadNumber?.message}
            required={true}
          />
          <SubInput
            label="Carrier"
            type="text"
            {...register("carrier")}
            error={errors.carrier?.message}
            required={true}
          />
          <SubInput
            label="Vehicle Reg. No."
            type="text"
            {...register("vehicleRegNo")}
            error={errors.vehicleRegNo?.message}
            required={true}
          />
          <SubInput
            label="Special Delivery Instructions"
            type="text"
            {...register("specialDeliveryInstructions")}
            error={errors.specialDeliveryInstructions?.message}
            required={false}
          />
          <Controller
            name="promisedDeliveryDate"
            control={control}
            render={({ field }) => (
              <DateTimeLocalInput
                label="Promised Delivery Date"
                type="datetime-local"
                {...field}
                error={errors.promisedDeliveryDate?.message}
                required={true}
              />
            )}
          />
          <SubInput
            label="Location"
            type="text"
            {...register("location")}
            error={errors.location?.message}
            required={true}
          />
          <SubInput
            label="Picked From Location"
            type="text"
            {...register("pickedFromLocation")}
            error={errors.pickedFromLocation?.message}
            required={false}
          />
          <SubInput
            label="Lot Number"
            type="text"
            {...register("lotNumber")}
            error={errors.lotNumber?.message}
            required={false}
          />
          <SubInput
            label="Picked Lot Number"
            type="text"
            {...register("pickedLotNumber")}
            error={errors.pickedLotNumber?.message}
            required={false}
          />
          <SubInput
            label="Pick Quantity Per Pack"
            type="number"
            step="0.001"
            {...register("pickQuantityPerPack", { valueAsNumber: true })}
            error={errors.pickQuantityPerPack?.message}
            required={false}
          />
          <SubInput
            label="Number of Packs Picked"
            type="number"
            step="1"
            {...register("numberOfPacksPicked", { valueAsNumber: true })}
            error={errors.numberOfPacksPicked?.message}
            required={false}
          />
          <SubInput
            label="Total Quantity Picked"
            type="number"
            step="0.01"
            {...register("totalQuantityPicked", { valueAsNumber: true })}
            error={errors.totalQuantityPicked?.message}
            required={false}
          />
          <Controller
            name="pickslipDate"
            control={control}
            render={({ field }) => (
              <DateTimeLocalInput
                label="Pickslip Date *"
                type="datetime-local"
                {...field}
                error={errors.pickslipDate?.message}
                required={true}
              />
            )}
          />
          <Controller
            name="pickslipTime"
            control={control}
            render={({ field }) => (
              <SubInput
                label="Pickslip Time"
                type="time"
                step="1"
                {...field}
                error={errors.pickslipTime?.message}
                required={true}
              />
            )}
          />
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-8 py-3 text-xl"
          icon={
            isSubmitting ? <FaSpinner className="animate-spin" /> : <FaSave />
          }
        >
          {isSubmitting ? "Creating Pickslip..." : "Create Pickslip"}
        </Button>
      </form>
    </Card>
  );
};

export default CreatePickslipHeaderForm;

