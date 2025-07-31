// src/pages/ScannerPage.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast, Toaster } from "sonner";
import { BiBarcodeReader } from "react-icons/bi";
import { BsCameraFill } from "react-icons/bs";
import {
  FaBarcode,
  FaCamera,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaHistory,
  FaKeyboard,
  FaTimesCircle,
  FaTrash,
} from "react-icons/fa"; // Removed FaSpinner as no processing
import BarcodeScannerComponent from "../../components/settings/BarcodeScanner";
import Card from "../../components/common/Card";
import Button from "../../components/ui/button/SalesBtn";

import WarningModal from "../../components/ui/modal/WarningModal"; // Still useful for duplicate scans
import SubInput from "../../components/form/input/SubInput";

// const ScannerPage: React.FC = () => {
//   const [scannedCode, setScannedCode] = useState<string | null>(null);
//   const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
//   const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
//   const [currentCameraId, setCurrentCameraId] = useState<string | undefined>();
//   const [isSmallScreen, setIsSmallScreen] = useState(false);
//   const [manualBarcodeInput, setManualBarcodeInput] = useState<string>('');
//   const [showWarningModal, setShowWarningModal] = useState(false);
//   const [warningMessage, setWarningMessage] = useState('');
//   const manualInputRef = useRef<HTMLInputElement>(null);

//   // New state for camera permission status
//   const [cameraPermissionStatus, setCameraPermissionStatus] = useState<'prompt' | 'granted' | 'denied' | 'unavailable'>('prompt');

//   // Unified function to process any scanned barcode (from camera or manual input)
//   const processBarcode = useCallback((code: string) => {
//     if (!code) {
//       setWarningMessage('Barcode cannot be empty.');
//       setShowWarningModal(true);
//       return;
//     }

//     if (scannedCode === code) {
//         setWarningMessage(`Barcode "${code}" has already been scanned.`);
//         setShowWarningModal(true);
//         return;
//     }

//     setScannedCode(code);
//     setManualBarcodeInput('');

//     toast.success(`Barcode captured: ${code}`, { duration: 2000 });

//     if (manualInputRef.current) {
//       manualInputRef.current.focus();
//     }
//   }, [scannedCode]);

//   // Handler for camera scans
//   const handleCameraScan = useCallback((code: string) => {
//     setIsCameraActive(false);
//     processBarcode(code);
//   }, [processBarcode]);

//   // Handler for manual input change (updates state)
//   const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setManualBarcodeInput(e.target.value);
//   };

//   // Handler for manual input key down (detects Enter for handheld scanners/manual submission)
//   const handleManualInputKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === 'Enter' && manualBarcodeInput.trim() !== '') {
//       e.preventDefault();
//       setIsCameraActive(false);
//       processBarcode(manualBarcodeInput.trim());
//     }
//   }, [manualBarcodeInput, processBarcode]);

//   // Camera enumeration and selection logic
//   const switchCamera = useCallback(() => {
//     if (availableCameras.length <= 1) return;

//     const currentIndex = availableCameras.findIndex(camera => camera.deviceId === currentCameraId);
//     const nextIndex = (currentIndex + 1) % availableCameras.length;
//     setCurrentCameraId(availableCameras[nextIndex].deviceId);
//   }, [availableCameras, currentCameraId]);

//   // --- Camera Permission and Device Enumeration Effect ---
//   useEffect(() => {
//     const checkAndGetCameras = async () => {
//       if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices || !navigator.mediaDevices.getUserMedia) {
//         setCameraPermissionStatus('unavailable');
//         toast.error("MediaDevices API not supported in this browser.", { duration: 5000 });
//         return;
//       }

//       try {
//         // 1. Request camera permission
//         // This will trigger the browser's permission prompt if not already granted.
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         // If successful, permission is granted. Stop the stream immediately as we only needed permission.
//         stream.getTracks().forEach(track => track.stop());
//         setCameraPermissionStatus('granted');

//         // 2. Enumerate devices after permission is granted
//         const devices = await navigator.mediaDevices.enumerateDevices();
//         const videoDevices = devices.filter((device) => device.kind === 'videoinput');
//         setAvailableCameras(videoDevices);

//         if (videoDevices.length === 0) {
//           setCameraPermissionStatus('unavailable');
//           toast.info("No video input devices found.", { duration: 5000 });
//           return;
//         }

//         let defaultCameraId: string | undefined;
//         if (isSmallScreen) {
//           const backCamera = videoDevices.find(device =>
//             device.label.toLowerCase().includes("back") || device.label.toLowerCase().includes("rear")
//           );
//           defaultCameraId = backCamera?.deviceId || videoDevices[0]?.deviceId;
//         } else {
//           defaultCameraId = videoDevices[0]?.deviceId;
//         }
//         setCurrentCameraId(defaultCameraId);

//       } catch (error: any) {
//         console.error("Error accessing camera or enumerating devices:", error);
//         if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
//           setCameraPermissionStatus('denied');
//           setWarningMessage("Camera access denied. Please allow camera permissions in your browser settings to use the camera scanner.");
//           setShowWarningModal(true);
//         } else if (error.name === 'NotFoundError') {
//           setCameraPermissionStatus('unavailable');
//           toast.error("No camera found on this device.", { duration: 5000 });
//         } else {
//           setCameraPermissionStatus('unavailable');
//           toast.error(`Camera error: ${error.message || 'Unknown error'}`, { duration: 5000 });
//         }
//       }
//     };

//     checkAndGetCameras();
//   }, [isSmallScreen]); // Rerun if screen size changes (might affect default camera choice)

//   // Effect to handle screen resize for camera preference
//   useEffect(() => {
//     const handleResize = () => {
//       setIsSmallScreen(window.innerWidth < 768);
//     };
//     handleResize(); // Set initial state
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   // Function to reset the scanner to its initial state (ready for new scan)
//   const resetScanner = useCallback(() => {
//     setScannedCode(null);
//     setManualBarcodeInput('');
//     setIsCameraActive(false); // Camera starts off on reset now
//     if (manualInputRef.current) {
//       manualInputRef.current.focus();
//     }
//     toast.info("Scanner reset. Ready for new scan.", { duration: 1500 });
//   }, []);

//   const isCameraReady = cameraPermissionStatus === 'granted' && currentCameraId !== undefined;

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-cyan-100 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center py-12 px-6 sm:px-12 text-gray-800 dark:text-gray-200">
//       <div className="max-w-3xl w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
//         <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-6 px-8 sm:px-10 flex items-center justify-between">
//           <div className="flex items-center gap-4">
//             <BiBarcodeReader size={32} />
//             <h1 className="text-xl font-semibold tracking-tight">
//               Barcode Capture
//             </h1>
//           </div>
//           <Button
//             onClick={resetScanner}
//             variant="secondary"
//             className="bg-blue-700 hover:bg-blue-900 text-white dark:bg-blue-500 dark:hover:bg-blue-700 px-4 py-2 rounded-md transition-colors duration-200 text-sm"
//           >
//             Reset
//           </Button>
//         </div>

//         <div className="p-8 space-y-6 relative">
//           {/* Camera Scanner Section */}
//           <Card className="p-6 border-l-4 border-purple-500 dark:border-purple-600">
//             <h3 className="text-xl font-semibold mb-4 flex items-center">
//               <FaCamera className="mr-2 text-purple-500" /> Camera Scan
//             </h3>
//             <AnimatePresence mode="wait">
//               {isCameraActive && isCameraReady ? ( // Only render if camera is active AND ready (permission granted, ID available)
//                 <motion.div
//                   key="camera-active"
//                   initial={{ opacity: 0, height: 0 }}
//                   animate={{ opacity: 1, height: 'auto' }}
//                   exit={{ opacity: 0, height: 0 }}
//                   transition={{ duration: 0.3 }}
//                   className="relative aspect-video rounded-md overflow-hidden shadow-md bg-gray-100 dark:bg-gray-900 flex items-center justify-center"
//                 >
//                   <BarcodeScannerComponent
//                     key={currentCameraId}
//                     onScan={handleCameraScan}
//                     onError={(err) => toast.error(`Scanner Error: ${err instanceof Error ? err.message : String(err)}`, { duration: 5000 })}
//                     preferredCameraId={currentCameraId}
//                   />
//                   <>
//                     <div className="absolute inset-0 bg-black opacity-10 rounded-md" />
//                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 border-2 border-dashed border-blue-300 rounded-md" />
//                     <p className="absolute bottom-4 left-4 text-white text-sm bg-blue-800 bg-opacity-50 rounded-md py-1 px-2 z-10">
//                       Point camera at barcode
//                     </p>
//                   </>
//                 </motion.div>
//               ) : cameraPermissionStatus === 'denied' ? (
//                 <motion.div
//                   key="permission-denied"
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -20 }}
//                   transition={{ duration: 0.3 }}
//                   className="text-center text-red-600 dark:text-red-400 py-6"
//                 >
//                   <FaExclamationCircle className="text-5xl mx-auto mb-3" />
//                   <p className="font-semibold">Camera Access Denied</p>
//                   <p className="text-sm mt-1">Please grant camera permissions in your browser settings to use this feature.</p>
//                 </motion.div>
//               ) : cameraPermissionStatus === 'unavailable' ? (
//                 <motion.div
//                   key="camera-unavailable"
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -20 }}
//                   transition={{ duration: 0.3 }}
//                   className="text-center text-gray-500 dark:text-gray-400 py-6"
//                 >
//                   <FaExclamationCircle className="text-5xl mx-auto mb-3" />
//                   <p className="font-semibold">Camera Unavailable</p>
//                   <p className="text-sm mt-1">No camera found or MediaDevices API not supported.</p>
//                 </motion.div>
//               ) : ( // cameraPermissionStatus === 'prompt'
//                 <motion.div
//                   key="camera-prompt"
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -20 }}
//                   transition={{ duration: 0.3 }}
//                   className="text-center text-gray-600 dark:text-gray-300 py-6"
//                 >
//                   <FaCamera className="text-5xl mx-auto mb-3" />
//                   <p className="font-semibold">Awaiting Camera Permission</p>
//                   <p className="text-sm mt-1">Click "Start Camera" to prompt for access.</p>
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <div className="flex justify-center mt-4 space-x-2">
//               <Button
//                 onClick={() => setIsCameraActive(true)}
//                 disabled={isCameraActive || !isCameraReady} // Disable if already active or not ready
//                 variant="secondary"
//                 className="w-1/2"
//               >
//                 <FaBarcode className="mr-2" /> Start Camera
//               </Button>
//               <Button
//                 onClick={() => setIsCameraActive(false)}
//                 disabled={!isCameraActive}
//                 variant="secondary"
//                 className="w-1/2"
//               >
//                 <FaTimesCircle className="mr-2" /> Stop Camera
//               </Button>
//             </div>
//             {availableCameras.length > 1 && isCameraReady && ( // Only show switch camera if multiple cameras and ready
//               <div className="mt-2 text-center">
//                 <Button
//                   onClick={switchCamera}
//                   variant="tertiary"
//                   className="text-sm px-3 py-1.5"
//                 >
//                   <BsCameraFill className="inline-block mr-2" /> Switch Camera
//                 </Button>
//               </div>
//             )}
//           </Card>

//           {/* Manual/Handheld Barcode Input Section */}
//           <Card className="p-6 border-l-4 border-blue-500 dark:border-blue-600">
//             <h3 className="text-xl font-semibold mb-4 flex items-center">
//               <FaKeyboard className="mr-2 text-blue-500" /> Manual / Handheld Scan
//             </h3>
//             <SubInput
//               label="Enter Barcode"
//               type="text"
//               value={manualBarcodeInput}
//               onChange={handleManualInputChange}
//               onKeyDown={handleManualInputKeyDown}
//               placeholder="Scan or type barcode and press Enter"
//               ref={manualInputRef}
//               className="w-full"
//             />
//             <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
//               For handheld scanners (e.g., Intermec CK3s), place cursor here and scan.
//             </p>
//           </Card>

//           {/* Scan Result Display */}
//           <AnimatePresence mode="wait">
//             {scannedCode && (
//               <motion.div
//                 key="scanResult"
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -20 }}
//                 transition={{ duration: 0.3 }}
//               >
//                 <Card className="p-6 border-l-4 border-green-500 dark:border-green-600">
//                   <h3 className="text-xl font-semibold mb-4 flex items-center text-green-700 dark:text-green-400">
//                     <FaCheckCircle className="mr-2" /> Captured Barcode
//                   </h3>
//                   <div className="text-center text-lg font-bold text-gray-900 dark:text-gray-100 break-all p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
//                     {scannedCode}
//                   </div>
//                   <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
//                     This barcode has been successfully captured.
//                   </p>
//                 </Card>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>
//       </div>

//       <WarningModal
//         isOpen={showWarningModal}
//         onClose={() => setShowWarningModal(false)}
//         message={warningMessage}
//         timeout={5000}
//       />
//       <Toaster position="top-right" richColors />
//     </div>
//   );
// };

// export default ScannerPage;

// Define interface for a scanned item in history
interface ScannedHistoryItem {
  code: string;
  timestamp: string;
}

const ScannerPage: React.FC = () => {
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>(
    []
  );
  const [currentCameraId, setCurrentCameraId] = useState<string | undefined>();
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [manualBarcodeInput, setManualBarcodeInput] = useState<string>("");
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningModalMessage] = useState("");
  const manualInputRef = useRef<HTMLInputElement>(null);

  // New state for camera permission status
  const [cameraPermissionStatus, setCameraPermissionStatus] = useState<
    "prompt" | "granted" | "denied" | "unavailable"
  >("prompt");

  // New state for scanned items history
  const [scannedItemsHistory, setScannedItemsHistory] = useState<
    ScannedHistoryItem[]
  >([]);

  // Refs for audio feedback
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio elements on component mount
  useEffect(() => {
    successAudioRef.current = new Audio("/sounds/success_beep.mp3"); // Ensure this path is correct or use base64
    errorAudioRef.current = new Audio("/sounds/error_beep.mp3"); // Ensure this path is correct or use base64
    // Fallback to simpler beeps if audio files aren't found/loaded
    successAudioRef.current.onerror = () =>
      (successAudioRef.current = new Audio(
        "data:audio/wav;base64,UklGRl9vT1NXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAJgEBAAAA"
      )); // Short high beep
    errorAudioRef.current.onerror = () =>
      (errorAudioRef.current = new Audio(
        "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAACoBAAA="
      )); // Short low beep
  }, []);

  // Unified function to process any scanned barcode (from camera or manual input)
  const processBarcode = useCallback(
    (code: string) => {
      if (!code) {
        setWarningModalMessage("Barcode cannot be empty.");
        setShowWarningModal(true);
        errorAudioRef.current?.play(); // Play error sound
        return;
      }

      // Check for duplicate scans in the current session history
      if (scannedItemsHistory.some((item) => item.code === code)) {
        setWarningModalMessage(
          `Barcode "${code}" has already been scanned in this session.`
        );
        setShowWarningModal(true);
        errorAudioRef.current?.play(); // Play error sound
        return;
      }

      // Add to history
      const newItem: ScannedHistoryItem = {
        code: code,
        timestamp: new Date().toLocaleString(),
      };
      setScannedItemsHistory((prev) => [newItem, ...prev]); // Add to the beginning for latest first

      setScannedCode(code); // Set for current display
      setManualBarcodeInput(""); // Clear manual input field after processing

      toast.success(`Barcode captured: ${code}`, { duration: 2000 });
      successAudioRef.current?.play(); // Play success sound
      if (navigator.vibrate) {
        // Haptic feedback
        navigator.vibrate(100); // Vibrate for 100ms
      }

      // Refocus manual input after processing, useful for handheld scanners
      if (manualInputRef.current) {
        manualInputRef.current.focus();
      }
    },
    [scannedItemsHistory]
  ); // Dependency on scannedItemsHistory for duplicate check

  // Handler for camera scans
  const handleCameraScan = useCallback(
    (code: string) => {
      setIsCameraActive(false); // Stop camera after a scan
      processBarcode(code);
    },
    [processBarcode]
  );

  // Handler for manual input change (updates state)
  const handleManualInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setManualBarcodeInput(e.target.value);
  };

  // Handler for manual input key down (detects Enter for handheld scanners/manual submission)
  const handleManualInputKeyDown = useCallback(
    async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && manualBarcodeInput.trim() !== "") {
        e.preventDefault(); // Prevent form submission
        setIsCameraActive(false); // Ensure camera is off if using manual input
        processBarcode(manualBarcodeInput.trim()); // Directly process the barcode
      }
    },
    [manualBarcodeInput, processBarcode]
  );

  // Camera enumeration and selection logic
  const switchCamera = useCallback(() => {
    if (availableCameras.length <= 1) return;

    const currentIndex = availableCameras.findIndex(
      (camera) => camera.deviceId === currentCameraId
    );
    const nextIndex = (currentIndex + 1) % availableCameras.length;
    setCurrentCameraId(availableCameras[nextIndex].deviceId);
  }, [availableCameras, currentCameraId]);

  // --- Camera Permission and Device Enumeration Effect ---
  useEffect(() => {
    const checkAndGetCameras = async () => {
      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.enumerateDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraPermissionStatus("unavailable");
        toast.error("MediaDevices API not supported in this browser.", {
          duration: 5000,
        });
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        stream.getTracks().forEach((track) => track.stop());
        setCameraPermissionStatus("granted");

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(
          (device) => device.kind === "videoinput"
        );
        setAvailableCameras(videoDevices);

        if (videoDevices.length === 0) {
          setCameraPermissionStatus("unavailable");
          toast.info("No video input devices found.", { duration: 5000 });
          return;
        }

        let defaultCameraId: string | undefined;
        if (isSmallScreen) {
          const backCamera = videoDevices.find(
            (device) =>
              device.label.toLowerCase().includes("back") ||
              device.label.toLowerCase().includes("rear")
          );
          defaultCameraId = backCamera?.deviceId || videoDevices[0]?.deviceId;
        } else {
          defaultCameraId = videoDevices[0]?.deviceId;
        }
        setCurrentCameraId(defaultCameraId);
      } catch (error: any) {
        console.error("Error accessing camera or enumerating devices:", error);
        if (
          error.name === "NotAllowedError" ||
          error.name === "PermissionDeniedError"
        ) {
          setCameraPermissionStatus("denied");
          setWarningModalMessage(
            "Camera access denied. Please allow camera permissions in your browser settings to use the camera scanner."
          );
          setShowWarningModal(true);
        } else if (error.name === "NotFoundError") {
          setCameraPermissionStatus("unavailable");
          toast.error("No camera found on this device.", { duration: 5000 });
        } else {
          setCameraPermissionStatus("unavailable");
          toast.error(`Camera error: ${error.message || "Unknown error"}`, {
            duration: 5000,
          });
        }
      }
    };

    checkAndGetCameras();
  }, [isSmallScreen]);

  // Effect to handle screen resize for camera preference
  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Function to reset the scanner to its initial state (ready for new scan)
  const resetScanner = useCallback(() => {
    setScannedCode(null);
    setManualBarcodeInput("");
    setScannedItemsHistory([]); // Clear scan history
    setIsCameraActive(false);
    if (manualInputRef.current) {
      manualInputRef.current.focus();
    }
    toast.info("Scanner reset. Ready for new scan.", { duration: 1500 });
  }, []);

  // Function to remove a specific item from history
  const removeItemFromHistory = useCallback((indexToRemove: number) => {
    setScannedItemsHistory((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
    toast.info("Item removed from history.", { duration: 1000 });
  }, []);

  // Function to export scanned items to CSV
  const exportToCSV = useCallback(() => {
    if (scannedItemsHistory.length === 0) {
      toast.error("No items to export.", { duration: 2000 });
      return;
    }

    const headers = ["Barcode", "Timestamp"];
    const csvContent = [
      headers.join(","),
      ...scannedItemsHistory.map((item) => `${item.code},"${item.timestamp}"`),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `scanned_barcodes_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url); // Clean up
    toast.success("Scan history exported to CSV!", { duration: 2000 });
  }, [scannedItemsHistory]);

  const isCameraReady =
    cameraPermissionStatus === "granted" && currentCameraId !== undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-cyan-100 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center py-12 px-6 sm:px-12 text-gray-800 dark:text-gray-200">
      <div className="max-w-3xl w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-6 px-8 sm:px-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BiBarcodeReader size={32} />
            <h1 className="text-xl font-semibold tracking-tight">
              Production Barcode Capture
            </h1>
          </div>
          {/* Reset & Export Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={exportToCSV}
              variant="ghost"
              className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 dark:bg-blue-800 dark:hover:bg-blue-700 transition-colors duration-200"
              aria-label="Export"
            >
              <FaDownload className="text-blue-800 dark:text-blue-100 w-5 h-5" />
            </Button>
            <Button
              onClick={resetScanner}
              variant="ghost"
              className="p-2 rounded-full bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 transition-colors duration-200"
              aria-label="Reset"
            >
              <FaTrash className="text-red-800 dark:text-red-100 w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-8 space-y-6 relative">
          {/* Camera Scanner Section */}
          <Card className="p-6 border-l-4 border-purple-500 dark:border-purple-600">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <FaCamera className="mr-2 text-purple-500" /> Camera Scan
            </h3>
            <AnimatePresence mode="wait">
              {isCameraActive && isCameraReady ? (
                <motion.div
                  key="camera-active"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative aspect-video rounded-md overflow-hidden shadow-md bg-gray-100 dark:bg-gray-900 flex items-center justify-center"
                >
                  <BarcodeScannerComponent
                    key={currentCameraId}
                    onScan={handleCameraScan}
                    onError={(err) =>
                      toast.error(
                        `Camera Error: ${
                          err instanceof Error ? err.message : String(err)
                        }`,
                        { duration: 5000 }
                      )
                    }
                    preferredCameraId={currentCameraId}
                  />
                  {/* Overlays for active scanning */}
                  <div className="absolute inset-0 bg-black opacity-10 rounded-md" />
                  <div className="absolute top-1/2 left-1/2 w-full h-1 bg-blue-500 animate-scan-line" />{" "}
                  {/* Animated Scan Line */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 border-2 border-dashed border-blue-300 rounded-md" />
                  <p className="absolute bottom-4 left-4 text-white text-sm bg-blue-800 bg-opacity-50 rounded-md py-1 px-2 z-10">
                    Point camera at barcode
                  </p>
                </motion.div>
              ) : cameraPermissionStatus === "denied" ? (
                <motion.div
                  key="permission-denied"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center text-red-600 dark:text-red-400 py-6"
                >
                  <FaExclamationCircle className="text-5xl mx-auto mb-3" />
                  <p className="font-semibold">Camera Access Denied</p>
                  <p className="text-sm mt-1">
                    Please grant camera permissions in your browser settings to
                    use this feature.
                  </p>
                </motion.div>
              ) : cameraPermissionStatus === "unavailable" ? (
                <motion.div
                  key="camera-unavailable"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center text-gray-500 dark:text-gray-400 py-6"
                >
                  <FaExclamationCircle className="text-5xl mx-auto mb-3" />
                  <p className="font-semibold">Camera Unavailable</p>
                  <p className="text-sm mt-1">
                    No camera found or MediaDevices API not supported.
                  </p>
                </motion.div>
              ) : (
                // cameraPermissionStatus === 'prompt'
                <motion.div
                  key="camera-prompt"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="text-center text-gray-600 dark:text-gray-300 py-6"
                >
                  <FaCamera className="text-5xl mx-auto mb-3" />
                  <p className="font-semibold">Awaiting Camera Permission</p>
                  <p className="text-sm mt-1">
                    Click "Start Camera" to prompt for access.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-center mt-4 space-x-2">
              <Button
                onClick={() => setIsCameraActive(true)}
                disabled={isCameraActive || !isCameraReady}
                variant="secondary"
                className="w-1/2"
              >
                <FaBarcode className="mr-2" /> Start Camera
              </Button>
              <Button
                onClick={() => setIsCameraActive(false)}
                disabled={!isCameraActive}
                variant="secondary"
                className="w-1/2"
              >
                <FaTimesCircle className="mr-2" /> Stop Camera
              </Button>
            </div>
            {availableCameras.length > 1 && isCameraReady && (
              <div className="mt-2 text-center">
                <Button
                  onClick={switchCamera}
                  variant="tertiary"
                  className="text-sm px-3 py-1.5"
                >
                  <BsCameraFill className="inline-block mr-2" /> Switch Camera
                </Button>
              </div>
            )}
          </Card>

          {/* Manual/Handheld Barcode Input Section */}
          <Card className="p-6 border-l-4 border-blue-500 dark:border-blue-600">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <FaKeyboard className="mr-2 text-blue-500" /> Manual / Handheld
              Scan
            </h3>
            <SubInput
              label="Enter Barcode"
              type="text"
              value={manualBarcodeInput}
              onChange={handleManualInputChange}
              onKeyDown={handleManualInputKeyDown}
              placeholder="Scan or type barcode and press Enter"
              ref={manualInputRef}
              className="w-full"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              For handheld scanners (e.g., Intermec CK3s), place cursor here and
              scan.
            </p>
          </Card>

          {/* Scan Result Display (now shows last captured) */}
          <AnimatePresence mode="wait">
            {scannedCode && (
              <motion.div
                key="scanResult"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-6 border-l-4 border-green-500 dark:border-green-600">
                  <h3 className="text-xl font-semibold mb-4 flex items-center text-green-700 dark:text-green-400">
                    <FaCheckCircle className="mr-2" /> Last Captured Barcode
                  </h3>
                  <div className="text-center text-lg font-bold text-gray-900 dark:text-gray-100 break-all p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
                    {scannedCode}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
                    This barcode has been successfully captured.
                  </p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scan History Display */}
          <Card className="p-6 border-l-4 border-orange-500 dark:border-orange-600">
            <h3 className="text-xl font-semibold mb-4 flex items-center">
              <FaHistory className="mr-2 text-orange-500" /> Scan History (
              {scannedItemsHistory.length})
            </h3>
            {scannedItemsHistory.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                <p>No scans in history yet.</p>
                <p className="text-sm mt-1">
                  Start scanning barcodes to build the list.
                </p>
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                <AnimatePresence>
                  {scannedItemsHistory.map((item, index) => (
                    <motion.div
                      key={item.code + item.timestamp} // Unique key for animation
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 50 }} // Slide out on removal
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-between p-3 mb-2 bg-gray-50 dark:bg-gray-700 rounded-md shadow-sm text-sm"
                    >
                      <div className="flex-grow break-all pr-2">
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {item.code}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.timestamp}
                        </p>
                      </div>
                      <Button
                        onClick={() => removeItemFromHistory(index)}
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                        title="Remove from history"
                      >
                        <FaTimesCircle />
                      </Button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
            {scannedItemsHistory.length > 0 && (
              <div className="mt-4 text-center">
                <Button
                  onClick={() => setScannedItemsHistory([])}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/30"
                >
                  Clear All History
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      <WarningModal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        message={warningMessage}
        timeout={5000}
      />
      <Toaster position="top-right" richColors />

      {/* Custom Scrollbar Style for Scan History */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-track {
          background: #333;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #555;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #777;
        }

        /* Keyframes for scan line animation */
        @keyframes scan-line {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }

        .animate-scan-line {
          animation: scan-line 2s infinite linear;
        }
      `}</style>
    </div>
  );
};

export default ScannerPage;
