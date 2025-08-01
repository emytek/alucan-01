// import { Check, ChevronDown, Search } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import { FaSpinner } from "react-icons/fa";

// // --- Corrected SearchableSelect Component ---
// export interface Option {
//     value: string | number;
//     label: string;
//   }
  
//   interface SearchableSelectProps {
//     label: string;
//     placeholder: string;
//     options: Option[];
//     value: string | number | null;
//     onSearchChange: (searchTerm: string) => void;
//     onChange: (value: string | number | null) => void;
//     isLoading: boolean;
//     error: string | null;
//     required?: boolean;
//     disabled?: boolean;
//   }
  
//   const SearchableSelect: React.FC<SearchableSelectProps> = ({
//     label,
//     placeholder,
//     options,
//     value,
//     onSearchChange,
//     onChange,
//     isLoading,
//     error,
//     required,
//     disabled
//   }) => {
//     const [isOpen, setIsOpen] = useState(false);
//     const [localSearchTerm, setLocalSearchTerm] = useState('');
//     const [highlightedIndex, setHighlightedIndex] = useState(-1);
//     const wrapperRef = useRef(null);
//     const inputRef = useRef(null);
  
//     // Set the local search term to the label of the selected value when the value changes
//     useEffect(() => {
//       const selectedOption = options.find(option => String(option.value) === String(value));
//       if (selectedOption) {
//         setLocalSearchTerm(selectedOption.label);
//       } else {
//         setLocalSearchTerm('');
//       }
//     }, [value, options]);
  
//     // Handle clicks outside to close the dropdown
//     useEffect(() => {
//       const handleClickOutside = (event) => {
//         if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
//           setIsOpen(false);
//         }
//       };
//       document.addEventListener('mousedown', handleClickOutside);
//       return () => {
//         document.removeEventListener('mousedown', handleClickOutside);
//       };
//     }, [wrapperRef]);
  
//     const handleInputChange = (e) => {
//       const term = e.target.value;
//       setLocalSearchTerm(term);
//       onSearchChange(term);
//       setIsOpen(true);
//       setHighlightedIndex(-1);
//     };
  
//     const handleSelectOption = (option) => {
//       onChange(option.value);
//       setLocalSearchTerm(option.label);
//       setIsOpen(false);
//     };
  
//     const handleKeyDown = (e) => {
//       if (e.key === 'ArrowDown') {
//         e.preventDefault();
//         setHighlightedIndex(prevIndex => (prevIndex < options.length - 1 ? prevIndex + 1 : prevIndex));
//       } else if (e.key === 'ArrowUp') {
//         e.preventDefault();
//         setHighlightedIndex(prevIndex => (prevIndex > 0 ? prevIndex - 1 : 0));
//       } else if (e.key === 'Enter' && highlightedIndex !== -1) {
//         e.preventDefault();
//         handleSelectOption(options[highlightedIndex]);
//       } else if (e.key === 'Escape') {
//         setIsOpen(false);
//         inputRef.current?.blur();
//       }
//     };
  
//     return (
//       <div className="relative flex flex-col space-y-1 font-inter" ref={wrapperRef}>
//         <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
//           {label} {required && <span className="text-red-500">*</span>}
//         </label>
//         <div className="relative">
//           <input
//             ref={inputRef}
//             type="text"
//             className={`block w-full px-4 py-2 pl-10 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${disabled ? 'cursor-not-allowed opacity-70' : ''}`}
//             placeholder={placeholder}
//             value={localSearchTerm}
//             onChange={handleInputChange}
//             onFocus={() => setIsOpen(true)}
//             onKeyDown={handleKeyDown}
//             disabled={disabled}
//           />
//           <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
//             {isLoading ? (
//               <FaSpinner className="animate-spin text-gray-400" />
//             ) : (
//               <Search className="text-gray-400" size={18} />
//             )}
//           </div>
//           <button
//             type="button"
//             className="absolute inset-y-0 right-0 flex items-center pr-3"
//             onClick={() => setIsOpen(!isOpen)}
//             disabled={disabled}
//           >
//             <ChevronDown className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size={18} />
//           </button>
//         </div>
  
//         {isOpen && (
//           <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg top-full max-h-60 overflow-y-auto">
//             {error && (
//               <div className="px-4 py-2 text-red-500 text-sm">
//                 {error}
//               </div>
//             )}
//             {!error && isLoading && (
//               <div className="flex items-center justify-center px-4 py-2 text-gray-500 dark:text-gray-400">
//                 <FaSpinner className="animate-spin mr-2" />
//                 <span>Loading...</span>
//               </div>
//             )}
//             {!error && !isLoading && options.length === 0 && (
//               <div className="px-4 py-2 text-gray-500 dark:text-gray-400">
//                 No records found
//               </div>
//             )}
//             {!error && !isLoading && options.length > 0 && (
//               <ul role="listbox" className="py-1">
//                 {options.map((option, index) => (
//                   <li
//                     key={option.value}
//                     role="option"
//                     aria-selected={String(option.value) === String(value)}
//                     onClick={() => handleSelectOption(option)}
//                     onMouseEnter={() => setHighlightedIndex(index)}
//                     className={`flex items-center justify-between px-4 py-2 cursor-pointer transition-colors duration-100 ${
//                       index === highlightedIndex
//                         ? 'bg-blue-100 dark:bg-blue-600 text-blue-900 dark:text-white'
//                         : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
//                     }`}
//                   >
//                     <span>{option.label}</span>
//                     {String(option.value) === String(value) && (
//                       <Check size={16} className="text-blue-600 dark:text-blue-300" />
//                     )}
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         )}
//         {error && !isOpen && (
//           <p className="text-xs text-red-500 dark:text-red-400 mt-1">{error}</p>
//         )}
//       </div>
//     );
//   };

//   export default SearchableSelect;



const SearchSelectInput = () => {
  return (
    <div>SearchSelectInput</div>
  )
}

export default SearchSelectInput