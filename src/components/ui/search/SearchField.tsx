// import { useEffect, useRef, useState } from "react";
// import { FaSpinner, FaSearch } from "react-icons/fa";

// // Interface for the generic item returned from the API search
// interface AutocompleteOption {
//   // Can be any key that uniquely identifies the item
//   id: string | number;
//   // A string to display to the user in the dropdown list
//   label: string;
// }

// interface AutocompleteFieldProps<T extends AutocompleteOption> {
//   label: string;
//   placeholder: string;
//   // The function to call for fetching search results
//   // It's a generic function that returns a Promise of an array of T
//   onSearch: (query: string) => Promise<T[]>;
//   // The function to call when an item is selected
//   onSelect: (item: T) => void;
//   // The currently selected value, to display in the input field
//   value: T | null;
//   // An optional error message to display
//   error?: string;
//   // Whether the field should be disabled
//   disabled?: boolean;
//   // Minimum length of the search query before a search is performed
//   minSearchLength?: number;
// }

// // A generic AutocompleteField component
// const AutocompleteField = <T extends AutocompleteOption>({
//   label,
//   placeholder,
//   onSearch,
//   onSelect,
//   value,
//   error,
//   disabled = false,
//   minSearchLength = 3,
// }: React.PropsWithChildren<AutocompleteFieldProps<T>>) => {
//   const [searchTerm, setSearchTerm] = useState<string>(
//     value ? value.label : ""
//   );
//   const [searchResults, setSearchResults] = useState<T[]>([]);
//   const [isLoading, setIsLoading] = useState<boolean>(false);
//   const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
//   const [focusedIndex, setFocusedIndex] = useState<number>(-1);
//   const dropdownRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);

//   // Debounce logic for search
//   useEffect(() => {
//     // Only search if the search term is long enough and not just whitespace
//     if (searchTerm.trim().length < minSearchLength) {
//       setSearchResults([]);
//       setIsDropdownOpen(false);
//       return;
//     }

//     // Set a timeout to wait for the user to stop typing
//     const handler = setTimeout(async () => {
//       setIsLoading(true);
//       try {
//         const results = await onSearch(searchTerm.trim());
//         setSearchResults(results);
//         setIsDropdownOpen(true);
//         setFocusedIndex(-1);
//       } catch (err) {
//         console.error("Error during autocomplete search:", err);
//         setSearchResults([]);
//         setIsDropdownOpen(false);
//       } finally {
//         setIsLoading(false);
//       }
//     }, 500); // 500ms debounce time

//     // Cleanup function to clear the timeout if the user types again
//     return () => {
//       clearTimeout(handler);
//     };
//   }, [searchTerm, onSearch, minSearchLength]);

//   // Handle selection of an option
//   const handleSelect = (item: T) => {
//     onSelect(item);
//     setSearchTerm(item.label);
//     setIsDropdownOpen(false);
//     inputRef.current?.focus();
//   };

//   // Handle input changes
//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const query = e.target.value;
//     setSearchTerm(query);
//     setIsDropdownOpen(query.trim().length >= minSearchLength);
//     // If the user clears the input, clear the selection as well
//     if (query === "") {
//         onSelect(null as any); // You may want to handle this as a null or specific value
//     }
//   };

//   // Handle keyboard navigation for accessibility
//   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (isDropdownOpen && searchResults.length > 0) {
//       if (e.key === "ArrowDown") {
//         e.preventDefault();
//         setFocusedIndex((prevIndex) =>
//           prevIndex < searchResults.length - 1 ? prevIndex + 1 : 0
//         );
//       } else if (e.key === "ArrowUp") {
//         e.preventDefault();
//         setFocusedIndex((prevIndex) =>
//           prevIndex > 0 ? prevIndex - 1 : searchResults.length - 1
//         );
//       } else if (e.key === "Enter" && focusedIndex >= 0) {
//         e.preventDefault();
//         handleSelect(searchResults[focusedIndex]);
//       } else if (e.key === "Escape") {
//         e.preventDefault();
//         setIsDropdownOpen(false);
//       }
//     }
//   };

//   // Update the input field value when the parent's 'value' prop changes
//   useEffect(() => {
//     setSearchTerm(value ? value.label : "");
//   }, [value]);

//   // Handle clicks outside of the component to close the dropdown
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//         setIsDropdownOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [dropdownRef]);

//   // Scroll to the focused item in the dropdown
//   useEffect(() => {
//     if (focusedIndex >= 0 && dropdownRef.current) {
//       const activeItem = dropdownRef.current.children[focusedIndex] as HTMLLIElement;
//       if (activeItem) {
//         activeItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
//       }
//     }
//   }, [focusedIndex]);


//   return (
//     <div className="relative w-full">
//       <label htmlFor={label} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//         {label}
//       </label>
//       <div className="relative">
//         <input
//           ref={inputRef}
//           id={label}
//           type="text"
//           value={searchTerm}
//           onChange={handleInputChange}
//           onKeyDown={handleKeyDown}
//           onFocus={() => {
//             // Re-open dropdown on focus if a search term is present
//             if (searchTerm.trim().length >= minSearchLength && searchResults.length > 0) {
//               setIsDropdownOpen(true);
//             }
//           }}
//           placeholder={placeholder}
//           disabled={disabled}
//           autoComplete="off"
//           className={`w-full p-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200
//           ${disabled ? 'bg-gray-100 dark:bg-gray-700 cursor-not-allowed' : 'bg-white dark:bg-gray-800'}`}
//         />
//         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//           {isLoading ? (
//             <FaSpinner className="h-5 w-5 text-gray-400 dark:text-gray-500 animate-spin" />
//           ) : (
//             <FaSearch className="h-5 w-5 text-gray-400 dark:text-gray-500" />
//           )}
//         </div>
//       </div>
//       {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
//       {isDropdownOpen && searchResults.length > 0 && (
//         <div ref={dropdownRef} className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
//           <ul role="listbox" className="p-1">
//             {searchResults.map((item, index) => (
//               <li
//                 key={item.id}
//                 role="option"
//                 aria-selected={focusedIndex === index}
//                 onMouseEnter={() => setFocusedIndex(index)}
//                 onClick={() => handleSelect(item)}
//                 className={`p-2 rounded-md cursor-pointer transition-colors duration-150
//                   ${focusedIndex === index ? "bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-white" : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-200"}`}
//               >
//                 {item.label}
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}
//       {isDropdownOpen && !isLoading && searchResults.length === 0 && searchTerm.trim().length >= minSearchLength && (
//         <div className="absolute z-10 w-full mt-1 p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-gray-500 dark:text-gray-400">
//           No results found.
//         </div>
//       )}
//     </div>
//   );
// };

// export default AutocompleteField;


import React, { useState, useEffect, useRef, forwardRef } from "react";
import { FaSpinner, FaSearch } from "react-icons/fa";

// Generic item interface for the Autocomplete component
interface AutocompleteOption {
  // A unique identifier for the option, can be string or number
  id: string | number;
  // A string to display to the user in the dropdown list
  label: string;
}

// Props for the AutocompleteField component
interface AutocompleteFieldProps<T extends AutocompleteOption> {
  label: string;
  placeholder: string;
  // The asynchronous function to call for fetching search results
  onSearch: (query: string) => Promise<T[]>;
  // The function to call when an item is selected from the dropdown
  onSelect: (item: T | null) => void;
  // The currently selected item object
  value: T | null;
  // An optional error message to display
  error?: string;
  // Whether the field should be disabled
  disabled?: boolean;
  // Minimum length of the search query before a search is performed
  minSearchLength?: number;
}

/**
 * A reusable, generic Autocomplete input component that combines search and select functionality.
 * It features debouncing for performance, keyboard navigation for accessibility, and a clean UI.
 */
const AutocompleteField = forwardRef<HTMLInputElement, AutocompleteFieldProps<any>>(
  ({
    label,
    placeholder,
    onSearch,
    onSelect,
    value,
    error,
    disabled = false,
    minSearchLength = 3,
  }, ref) => {
    const [searchTerm, setSearchTerm] = useState<string>(value?.label || "");
    const [searchResults, setSearchResults] = useState<AutocompleteOption[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);

    const dropdownRef = useRef<HTMLDivElement>(null);
    const selectionMadeRef = useRef(false);

    // Effect to update the search term when the selected value from outside changes
    useEffect(() => {
      setSearchTerm(value?.label || "");
    }, [value]);

    // Debounce logic for search
    useEffect(() => {
      // If a selection was just made, prevent the search from running again immediately.
      if (selectionMadeRef.current) {
        selectionMadeRef.current = false;
        return;
      }

      if (searchTerm.trim().length < minSearchLength) {
        setSearchResults([]);
        setIsDropdownOpen(false);
        return;
      }

      // Set a timeout to wait for the user to stop typing
      const handler = setTimeout(async () => {
        setIsLoading(true);
        try {
          const results = await onSearch(searchTerm.trim());
          setSearchResults(results);
          setIsDropdownOpen(results.length > 0); // Only open if there are results
          setFocusedIndex(-1); // Reset focus when new results arrive
        } catch (err) {
          console.error("Error during autocomplete search:", err);
          setSearchResults([]);
          setIsDropdownOpen(false);
        } finally {
          setIsLoading(false);
        }
      }, 500); // 500ms debounce time

      return () => {
        clearTimeout(handler);
      };
    }, [searchTerm, onSearch, minSearchLength]);

    const handleSelect = (item: AutocompleteOption | null) => {
      if (item) {
        onSelect(item);
        setSearchTerm(item.label);
      } else {
        onSelect(null);
        setSearchTerm("");
      }
      setIsDropdownOpen(false);
      selectionMadeRef.current = true; // Set flag to prevent blur from re-opening dropdown
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const query = e.target.value;
      setSearchTerm(query);
      selectionMadeRef.current = false;
      if (query === "") {
        handleSelect(null);
      }
      setIsDropdownOpen(query.trim().length >= minSearchLength);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsDropdownOpen(false);
        return;
      }

      if (isDropdownOpen && searchResults.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setFocusedIndex((prevIndex) =>
            prevIndex < searchResults.length - 1 ? prevIndex + 1 : 0
          );
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setFocusedIndex((prevIndex) =>
            prevIndex > 0 ? prevIndex - 1 : searchResults.length - 1
          );
        } else if (e.key === "Enter" && focusedIndex >= 0) {
          e.preventDefault();
          handleSelect(searchResults[focusedIndex]);
        }
      }
    };

    // New onBlur handler to close the dropdown when the input loses focus.
    const handleBlur = () => {
      // Use a timeout to allow the click handler on the dropdown list item to fire
      setTimeout(() => {
        // If the focus isn't on the dropdown itself and a selection wasn't just made, close the dropdown.
        if (!selectionMadeRef.current && dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
          setIsDropdownOpen(false);
        }
        selectionMadeRef.current = false; // Reset the flag
      }, 100);
    };

    // Scroll to the focused item in the dropdown
    useEffect(() => {
      if (focusedIndex >= 0 && dropdownRef.current) {
        const activeItem = dropdownRef.current.children[focusedIndex] as HTMLLIElement;
        if (activeItem) {
          activeItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      }
    }, [focusedIndex]);


    return (
      <div className="relative w-full">
        <label htmlFor={label} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={label}
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              // Re-open dropdown on focus if a valid search term exists and we have results
              if (searchTerm.trim().length >= minSearchLength && searchResults.length > 0) {
                setIsDropdownOpen(true);
              }
            }}
            onBlur={handleBlur}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete="off"
            className={`w-full p-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200
            ${disabled ? 'bg-gray-100 dark:bg-gray-700 cursor-not-allowed' : 'bg-white dark:bg-gray-800'}`}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {isLoading ? (
              <FaSpinner className="h-5 w-5 text-gray-400 dark:text-gray-500 animate-spin" />
            ) : (
              <FaSearch className="h-5 w-5 text-gray-400 dark:text-gray-500" />
            )}
          </div>
        </div>
        {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        {isDropdownOpen && searchResults.length > 0 && (
          <div ref={dropdownRef} className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            <ul role="listbox" className="p-1">
              {searchResults.map((item, index) => (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={focusedIndex === index}
                  onMouseEnter={() => setFocusedIndex(index)}
                  onMouseDown={() => handleSelect(item)} // Use onMouseDown to prevent blur event
                  className={`p-2 rounded-md cursor-pointer transition-colors duration-150
                    ${focusedIndex === index ? "bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-white" : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-200"}`}
                >
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
);

export default AutocompleteField;

