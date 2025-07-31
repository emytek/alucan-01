import React, { useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { FaSpinner, FaTimesCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

// Define a type for React elements that can accept a className prop
// interface ClassNameProp {
//   className?: string;
// }

// interface SearchSelectInputProps<T> {
//   label: string;
//   placeholder: string;
//   fetchSuggestions: (searchTerm: string) => Promise<T[]>;
//   onSelect: (item: T | null) => void;
//   renderSuggestion: (item: T) => ReactNode;
//   renderSelected: (item: T) => string; // How to display the selected item in the input text
//   value: T | null; // The currently selected item object
//   error?: string;
//   // Ensure the icon is a ReactElement that can accept a className.
//   // We use React.JSX.Element or React.ReactElement<ClassNameProp>
//   icon?: React.ReactElement<ClassNameProp>; // Optional icon for the input field
//   required?: boolean;
//   debounceTime?: number; // Time in ms to debounce search requests
//   className?: string; // Additional class names for the container
// }

// const SearchSelectInput = <T extends { id?: string | number }>( // T must have an 'id' for keying
//   {
//     label,
//     placeholder,
//     fetchSuggestions,
//     onSelect,
//     renderSuggestion,
//     renderSelected,
//     value,
//     error,
//     icon,
//     required = false,
//     debounceTime = 300,
//     className,
//   }: SearchSelectInputProps<T>
// ) => {
//   const [searchTerm, setSearchTerm] = useState<string>(value ? renderSelected(value) : '');
//   const [suggestions, setSuggestions] = useState<T[]>([]);
//   const [isLoading, setIsLoading] = useState<boolean>(false);
//   const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
//   const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const inputRef = useRef<HTMLInputElement>(null);

//   // Update searchTerm when external value changes (e.g., form reset)
//   useEffect(() => {
//     if (value) {
//       setSearchTerm(renderSelected(value));
//     } else if (value === null && searchTerm !== '') {
//       setSearchTerm('');
//     }
//   }, [value, renderSelected, searchTerm]); // Added searchTerm to dependencies

//   // Debounce search term and fetch suggestions
//   useEffect(() => {
//     const handler = setTimeout(() => {
//       if (searchTerm.length > 1 && showSuggestions) {
//         setIsLoading(true);
//         fetchSuggestions(searchTerm)
//           .then(results => {
//             setSuggestions(results);
//             setHighlightedIndex(-1); // Reset highlight
//           })
//           .catch(err => {
//             console.error(`Error fetching suggestions for ${label}:`, err);
//             setSuggestions([]);
//           })
//           .finally(() => {
//             setIsLoading(false);
//           });
//       } else if (searchTerm.length <= 1) {
//         setSuggestions([]); // Clear suggestions if search term is too short
//       }
//     }, debounceTime);

//     return () => {
//       clearTimeout(handler);
//     };
//   }, [searchTerm, debounceTime, fetchSuggestions, label, showSuggestions]);

//   // Handle clicks outside to close suggestions
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
//         setShowSuggestions(false);
//         // Optional: If you want to reset search term to selected value on blur
//         // if (value && searchTerm !== renderSelected(value)) {
//         //   setSearchTerm(renderSelected(value));
//         // } else if (!value && searchTerm !== '') {
//         //   setSearchTerm('');
//         // }
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [value, renderSelected, searchTerm]); // Added dependencies

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const newSearchTerm = e.target.value;
//     setSearchTerm(newSearchTerm);
//     onSelect(null); // Clear selected item when typing
//     setShowSuggestions(true); // Always show suggestions when typing
//   };

//   const handleSelectSuggestion = useCallback((item: T) => {
//     setSearchTerm(renderSelected(item));
//     onSelect(item);
//     setSuggestions([]);
//     setShowSuggestions(false);
//   }, [onSelect, renderSelected]);

//   const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (!showSuggestions && ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) {
//         // If suggestions are not shown, but user presses navigation/enter, try to show them or do nothing
//         if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
//             setShowSuggestions(true); // Show suggestions on arrow key press if not already
//             // Don't prevent default here, let it move cursor if no suggestions yet
//             return;
//         } else if (e.key === 'Enter' && searchTerm.trim() === '') {
//             // If enter is pressed on empty input, do nothing
//             return;
//         }
//     }


//     if (suggestions.length === 0 && !isLoading) return; // If no suggestions and not loading, nothing to navigate

//     if (e.key === 'ArrowDown') {
//       e.preventDefault();
//       setHighlightedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
//     } else if (e.key === 'ArrowUp') {
//       e.preventDefault();
//       setHighlightedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
//     } else if (e.key === 'Enter') {
//       e.preventDefault();
//       if (highlightedIndex !== -1 && suggestions[highlightedIndex]) {
//         handleSelectSuggestion(suggestions[highlightedIndex]);
//       } else if (suggestions.length === 1 && highlightedIndex === -1) {
//         // If only one suggestion and not highlighted, select it on Enter
//         handleSelectSuggestion(suggestions[0]);
//       } else if (searchTerm.trim() !== '' && suggestions.length === 0 && !isLoading) {
//         // If user presses Enter on a typed value with no suggestions, treat as final input
//         // For now, we'll just close suggestions.
//         setShowSuggestions(false);
//         // Optionally, if you want to allow the user to submit their raw search term if no match,
//         // you might call a different `onSearchTermSubmit` prop here.
//       }
//     } else if (e.key === 'Escape') {
//       e.preventDefault();
//       setShowSuggestions(false);
//       setHighlightedIndex(-1);
//       // If there's a selected value, revert to its display string
//       if (value) {
//         setSearchTerm(renderSelected(value));
//       } else {
//         setSearchTerm('');
//       }
//     }
//   }, [suggestions, highlightedIndex, handleSelectSuggestion, isLoading, searchTerm, showSuggestions, value, renderSelected]);


//   const handleFocus = () => {
//     setShowSuggestions(true);
//     // If there's a current search term, re-trigger search to populate suggestions
//     // This is important if component re-renders and suggestions were hidden.
//     if (searchTerm.length > 1 && suggestions.length === 0 && !isLoading) { // Only fetch if no suggestions and not loading
//         setIsLoading(true);
//         fetchSuggestions(searchTerm)
//           .then(results => {
//             setSuggestions(results);
//             setHighlightedIndex(-1);
//           })
//           .catch(err => {
//             console.error(`Error re-fetching suggestions for ${label}:`, err);
//             setSuggestions([]);
//           })
//           .finally(() => {
//             setIsLoading(false);
//           });
//     }
//   };

//   const handleClearInput = () => {
//     setSearchTerm('');
//     onSelect(null);
//     setSuggestions([]);
//     setShowSuggestions(false);
//     inputRef.current?.focus();
//   };

//   return (
//     <div className={`relative flex flex-col ${className || ''}`} ref={wrapperRef}>
//       <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>
//       <div className="relative flex items-center border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all duration-200">
//         {icon && React.cloneElement(icon, { className: `ml-3 text-gray-400 dark:text-gray-500 ${icon.props.className || ''}` })}
//         <input
//           ref={inputRef}
//           type="text"
//           value={searchTerm}
//           onChange={handleInputChange}
//           onFocus={handleFocus}
//           onKeyDown={handleKeyDown}
//           placeholder={placeholder}
//           className="flex-grow p-2.5 bg-transparent outline-none text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-md"
//           autoComplete="off" // Disable browser autocomplete
//         />
//         {isLoading && <FaSpinner className="animate-spin text-blue-500 mr-3" />}
//         {searchTerm && !isLoading && (
//           <button
//             type="button"
//             onClick={handleClearInput}
//             className="p-1 mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
//             title="Clear input"
//           >
//             <FaTimesCircle />
//           </button>
//         )}
//       </div>
//       {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}

//       <AnimatePresence>
//         {showSuggestions && (searchTerm.length > 1 || isLoading || suggestions.length > 0) && ( // show if searching, loading, or already have suggestions
//           <motion.ul
//             initial={{ opacity: 0, y: -10 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -10 }}
//             transition={{ duration: 0.2 }}
//             className="absolute z-20 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg mt-1 top-full max-h-60 overflow-y-auto"
//           >
//             {isLoading && (searchTerm.length > 1) ? ( // Only show loading if actively searching
//               <li className="p-2 text-center text-gray-500 dark:text-gray-400 flex items-center justify-center">
//                 <FaSpinner className="animate-spin mr-2" /> Loading...
//               </li>
//             ) : (!isLoading && suggestions.length === 0 && searchTerm.length > 1) ? ( // No results only if done loading and search term is long enough
//               <li className="p-2 text-center text-gray-500 dark:text-gray-400">No results found.</li>
//             ) : ( // Display suggestions
//               suggestions.map((item, index) => (
//                 <li
//                   key={item.id !== undefined ? item.id : `suggestion-${index}`} // Use item.id if available, fallback to index
//                   className={`p-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900 ${
//                     index === highlightedIndex ? 'bg-blue-100 dark:bg-blue-700' : ''
//                   }`}
//                   onClick={() => handleSelectSuggestion(item)}
//                 >
//                   {renderSuggestion(item)}
//                 </li>
//               ))
//             )}
//           </motion.ul>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default SearchSelectInput;


// NEW: Added a new prop `getKey`
interface SearchSelectInputProps<T> {
    label: string;
    placeholder: string;
    fetchSuggestions: (searchTerm: string) => Promise<T[]>;
    onSelect: (item: T | null) => void;
    renderSuggestion: (item: T) => ReactNode;
    renderSelected: (item: T) => string;
    value: T | null;
    error?: string;
    icon?: React.ReactElement;
    required?: boolean;
    debounceTime?: number;
    className?: string;
    getKey: (item: T) => string | number; // NEW: Function to get a unique key for list items
  }
  
  // NEW: Relaxed the generic constraint to T extends object
  const SearchSelectInput = <T extends object>(
    {
      label,
      placeholder,
      fetchSuggestions,
      onSelect,
      renderSuggestion,
      renderSelected,
      value,
      error,
      icon,
      required = false,
      debounceTime = 300,
      className,
      getKey, // NEW: Destructure the new prop
    }: SearchSelectInputProps<T>
  ) => {
    const [searchTerm, setSearchTerm] = useState<string>(value ? renderSelected(value) : '');
    const [suggestions, setSuggestions] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
  
    // Update searchTerm when external value changes (e.g., form reset)
    useEffect(() => {
      if (value) {
        setSearchTerm(renderSelected(value));
      } else if (value === null && searchTerm !== '') {
        setSearchTerm('');
      }
    }, [value, renderSelected]);
  
    // Debounce search term and fetch suggestions
    useEffect(() => {
      const handler = setTimeout(() => {
        if (searchTerm.length > 1 && showSuggestions) {
          setIsLoading(true);
          fetchSuggestions(searchTerm)
            .then(results => {
              setSuggestions(results);
              setHighlightedIndex(-1);
            })
            .catch(err => {
              console.error(`Error fetching suggestions for ${label}:`, err);
              setSuggestions([]);
            })
            .finally(() => {
              setIsLoading(false);
            });
        } else if (searchTerm.length <= 1) {
          setSuggestions([]);
        }
      }, debounceTime);
  
      return () => {
        clearTimeout(handler);
      };
    }, [searchTerm, debounceTime, fetchSuggestions, label, showSuggestions]);
  
    // Handle clicks outside to close suggestions
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
          setShowSuggestions(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);
  
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newSearchTerm = e.target.value;
      setSearchTerm(newSearchTerm);
      onSelect(null);
      setShowSuggestions(true);
    };
  
    const handleSelectSuggestion = useCallback((item: T) => {
      setSearchTerm(renderSelected(item));
      onSelect(item);
      setSuggestions([]);
      setShowSuggestions(false);
    }, [onSelect, renderSelected]);
  
    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
      if (suggestions.length === 0 && !isLoading) return;
  
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (highlightedIndex !== -1 && suggestions[highlightedIndex]) {
          handleSelectSuggestion(suggestions[highlightedIndex]);
        } else if (suggestions.length === 1 && highlightedIndex === -1) {
          handleSelectSuggestion(suggestions[0]);
        } else if (searchTerm.trim() !== '' && suggestions.length === 0 && !isLoading) {
          setShowSuggestions(false);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    }, [suggestions, highlightedIndex, handleSelectSuggestion, isLoading, searchTerm]);
  
    const handleFocus = () => {
      setShowSuggestions(true);
      if (searchTerm.length > 1) {
          setIsLoading(true);
          fetchSuggestions(searchTerm)
            .then(results => {
              setSuggestions(results);
              setHighlightedIndex(-1);
            })
            .catch(err => {
              console.error(`Error re-fetching suggestions for ${label}:`, err);
              setSuggestions([]);
            })
            .finally(() => {
              setIsLoading(false);
            });
      }
    };
  
    const handleClearInput = () => {
      setSearchTerm('');
      onSelect(null);
      setSuggestions([]);
      setShowSuggestions(false);
      inputRef.current?.focus();
    };
  
    return (
      <div className={`relative flex flex-col ${className}`} ref={wrapperRef}>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="relative flex items-center border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all duration-200">
          {/* NEW: Use a <span> wrapper to apply styling, which is safer */}
          {icon && (
            <span className="ml-3 text-gray-400 dark:text-gray-500">
              {icon}
            </span>
          )}
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-grow p-2.5 bg-transparent outline-none text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 rounded-md"
            autoComplete="off"
          />
          {isLoading && <FaSpinner className="animate-spin text-blue-500 mr-3" />}
          {searchTerm && !isLoading && (
            <button
              type="button"
              onClick={handleClearInput}
              className="p-1 mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
              title="Clear input"
            >
              <FaTimesCircle />
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
  
        <AnimatePresence>
          {showSuggestions && (searchTerm.length > 1 || isLoading) && (suggestions.length > 0 || isLoading) && (
            <motion.ul
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute z-20 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg mt-1 top-full max-h-60 overflow-y-auto"
            >
              {isLoading && (
                <li className="p-2 text-center text-gray-500 dark:text-gray-400 flex items-center justify-center">
                  <FaSpinner className="animate-spin mr-2" /> Loading...
                </li>
              )}
              {!isLoading && suggestions.length === 0 && searchTerm.length > 1 && (
                <li className="p-2 text-center text-gray-500 dark:text-gray-400">No results found.</li>
              )}
              {!isLoading && suggestions.map((item, index) => (
                <li
                  key={getKey(item)} // Now uses the getKey function to get a unique key
                  className={`p-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900 ${
                    index === highlightedIndex ? 'bg-blue-100 dark:bg-blue-700' : ''
                  }`}
                  onClick={() => handleSelectSuggestion(item)}
                >
                  {renderSuggestion(item)}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    );
  };
  
  export default SearchSelectInput;
  