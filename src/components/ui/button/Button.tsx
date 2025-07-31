import { ReactNode } from "react";

// interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
//   children: ReactNode; // Button text or content
//   size?: "sm" | "md"; // Button size
//   variant?: "primary" | "outline" | "destructive" | "sync" | "red"; // Button variant
//   startIcon?: ReactNode; // Icon before the text
//   endIcon?: ReactNode; // Icon after the text
//   icon?: ReactNode; // NEW: Generic icon prop for convenience
//   className?: string; // Custom classes
// }

// const Button: React.FC<ButtonProps> = ({
//   children,
//   size = "md",
//   variant = "primary",
//   startIcon,
//   endIcon,
//   icon, // NEW: Destructure the new icon prop
//   className = "",
//   disabled = false,
//   ...rest // Spread other button props like `type`
// }) => {
//   // Size Classes
//   const sizeClasses = {
//     sm: "px-4 py-3 text-sm",
//     md: "px-5 py-3.5 text-sm",
//   };

//   // Variant Classes
//   const variantClasses = {
//     primary:
//       "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300",
//     outline:
//       "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300",
//     destructive:
//       "bg-red-500 text-white shadow-theme-xs hover:bg-red-600 disabled:bg-red-300",
//     red:
//       "bg-red-500 text-white shadow-theme-xs hover:bg-red-600",
//     sync:
//       "bg-black text-white hover:bg-gray-800 transition-colors duration-200"
//   };
  
//   // Determine which icon to use for the start position
//   const displayStartIcon = startIcon || icon; // Use startIcon if present, otherwise use the new icon prop

//   return (
//     <button
//       className={`inline-flex items-center justify-center gap-2 rounded-lg transition ${className} ${
//         sizeClasses[size]
//       } ${variantClasses[variant]} ${
//         disabled ? "cursor-not-allowed opacity-50" : ""
//       }`}
//       disabled={disabled}
//       {...rest} // Apply all other button props (e.g., type)
//     >
//       {displayStartIcon && <span className="flex items-center">{displayStartIcon}</span>} {/* Use displayStartIcon */}
//       {children}
//       {endIcon && <span className="flex items-center">{endIcon}</span>}
//     </button>
//   );
// };
// export default Button;


interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode; // KEY CHANGE: Made children optional
  size?: "sm" | "md"; // Button size
  variant?: "primary" | "outline" | "destructive" | "sync" | "red" | "ghost"; // KEY CHANGE: Added "ghost" to variants
  startIcon?: ReactNode; // Icon before the text
  endIcon?: ReactNode; // Icon after the text
  icon?: ReactNode; // Generic icon prop for convenience
  className?: string; // Custom classes
}

// Note: forwardRef is not strictly necessary if you're not passing a ref down,
// but it's good practice if you might need it in the future.
const Button: React.FC<ButtonProps> = ({
  children,
  size = "md",
  variant = "primary",
  startIcon,
  endIcon,
  icon,
  className = "",
  disabled = false,
  ...rest
}) => {
  // Size Classes
  const sizeClasses = {
    sm: "px-4 py-3 text-sm",
    md: "px-5 py-3.5 text-sm",
  };

  // Variant Classes
  const variantClasses = {
    primary:
      "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300",
    outline:
      "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300",
    destructive:
      "bg-red-500 text-white shadow-theme-xs hover:bg-red-600 disabled:bg-red-300",
    red:
      "bg-red-500 text-white shadow-theme-xs hover:bg-red-600",
    sync:
      "bg-black text-white hover:bg-gray-800 transition-colors duration-200",
    // KEY CHANGE: Added styles for the "ghost" variant
    ghost: 
      "bg-transparent text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/50",
  };
  
  // Determine which icon to use for the start position
  const displayStartIcon = startIcon || icon;

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition ${className} ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${
        disabled ? "cursor-not-allowed opacity-50" : ""
      }`}
      disabled={disabled}
      {...rest}
    >
      {displayStartIcon && <span className="flex items-center">{displayStartIcon}</span>}
      {children} {/* Children are now optional, so this will only render if provided */}
      {endIcon && <span className="flex items-center">{endIcon}</span>}
    </button>
  );
};

export default Button;

