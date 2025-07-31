import React, { SelectHTMLAttributes, CSSProperties, ReactNode, useMemo } from 'react';

// interface SelectOption {
//   value: string;
//   label: string;
// }

// interface SubSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
//   label?: string;
//   options: SelectOption[];
//   error?: string;
//   className?: string;
//   style?: CSSProperties;
//   required?: boolean; // New prop to indicate if the field is required
// }

// const SubSelect = React.forwardRef<HTMLSelectElement, SubSelectProps>(
//   ({ label, options, error, className, style, id, required = false, ...props }, ref) => { // Default required to false
//     const selectId = id || props.name;

//     return (
//       <div className={`mb-4 ${className}`} style={style}>
//         {label && (
//           <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//             {label}
//             {required && <span className="text-red-500 ml-1">*</span>} {/* Red asterisk for required fields */}
//           </label>
//         )}
//         <select
//           id={selectId}
//           ref={ref}
//           className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white
//             ${error ? 'border-error-500' : ''}
//           `}
//           {...props}
//         >
//           {options.map((option) => (
//             <option key={option.value} value={option.value}>
//               {option.label}
//             </option>
//           ))}
//         </select>
//         {error && <p className="mt-1 text-sm text-error-600 dark:text-error-400">{error}</p>}
//       </div>
//     );
//   }
// );

// SubSelect.displayName = 'SubSelect';

// export default SubSelect;

interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> { // Renamed from SubSelectProps
  label?: string;
  options: SelectOption[];
  error?: string;
  className?: string;
  style?: CSSProperties;
  required?: boolean;
  placeholder?: string; // NEW: Added placeholder prop
  icon?: ReactNode; // NEW: Added icon prop for consistency with SubInput
}

const SelectInput = React.forwardRef<HTMLSelectElement, SelectInputProps>( // Renamed from SubSelect
  ({ label, options, error, className, style, id, required = false, placeholder, icon, ...props }, ref) => {
    const selectId = id || props.name;

    // Prepare options, adding a placeholder option if provided
    const displayOptions = useMemo(() => {
      const opts = [...options];
      if (placeholder) {
        opts.unshift({ value: '', label: placeholder }); // Add placeholder as first option
      }
      return opts;
    }, [options, placeholder]);

    return (
      <div className={`mb-4 ${className}`} style={style}>
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative"> {/* Added wrapper for icon positioning */}
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icon}
            </div>
          )}
          <select
            id={selectId}
            ref={ref}
            className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white
              ${error ? 'border-red-500' : ''}
              ${icon ? 'pl-10' : ''} {/* Add padding for icon */}
            `}
            {...props}
            // If a placeholder is used, ensure the select starts with its value
            value={props.value === undefined ? (placeholder ? '' : props.value) : props.value}
          >
            {displayOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.value === '' && !!placeholder} // Disable the placeholder option
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>} {/* Changed error color to red */}
      </div>
    );
  }
);
SelectInput.displayName = 'SelectInput'; // Renamed display name
export default SelectInput;