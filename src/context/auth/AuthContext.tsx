// import React, { createContext, useState, useEffect, useCallback, useContext, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { LoginResponse, User } from '../../types/authTypes'; // Ensure User is correctly defined here
// import { getFromStorage, removeFromStorage, saveToStorage } from '../../utils/storage'; // Import saveToStorage
// import { jwtDecode, JwtPayload } from 'jwt-decode'; // Import JwtPayload from jwt-decode
// import SessionTimeoutModal from '../../components/ui/modal/auth/SessionModal'; // Import your modal component

// // Define the specific types for logout reasons
// type LogoutReason = 'inactivity' | 'expired_token' | 'invalid_token' | 'other_tab_logout' | 'login_invalid_token';

// interface AuthContextType {
//   token: string | null;
//   isAuthenticated: boolean;
//   user: User | null;
//   login: (data: LoginResponse, persist?: boolean) => void;
//   // --- FIX APPLIED HERE: Update logout signature to accept 'reason' argument ---
//   logout: (reason?: LogoutReason) => void;
//   updateUser: (updatedUserData: Partial<User>) => void;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// // Define a more specific DecodedTokenPayload that extends JwtPayload
// // This ensures 'exp' and 'iat' are present, and allows custom claims.
// interface DecodedTokenPayload extends JwtPayload {
//   nameid?: string;
//   unique_name?: string; // Maps to email/username
//   names?: string; // Contains "FirstName LastName"
//   company?: string;
//   role?: string;
//   // Add other custom claims as needed from your JWT structure
// }

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [token, setToken] = useState<string | null>(null); // Initialize as null, hydrate from storage in useEffect
//   const [user, setUser] = useState<User | null>(null);
//   const [isInitializing, setIsInitializing] = useState(true);
//   const [isModalOpen, setIsModalOpen] = useState(false); // New state for modal visibility
//   const [modalMessage, setModalMessage] = useState(''); // New state for modal message
//   const navigate = useNavigate();

//   // Session timeout changed to 1 hour (60 minutes * 60 seconds * 1000 milliseconds)
//   const inactivityTimeoutDuration = 60 * 60 * 1000;
//   const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

//   // isAuthenticated derived from token presence AND user object
//   const isAuthenticated = !!token && !!user;

//   // --- Utility Functions ---

//   /**
//    * Decodes a JWT and checks its 'exp' (expiration) claim.
//    * Returns the decoded payload if valid and not expired, otherwise null.
//    */
//   const decodeAndValidateToken = useCallback((accessToken: string | null): DecodedTokenPayload | null => {
//     if (!accessToken) {
//       return null;
//     }
//     try {
//       const decoded = jwtDecode<DecodedTokenPayload>(accessToken);
//       // Check if token is expired based on 'exp' claim
//       if (decoded.exp && decoded.exp * 1000 < Date.now()) {
//         console.warn('Access token expired according to JWT exp claim.');
//         return null; // Token is expired
//       }
//       return decoded;
//     } catch (error) {
//       console.error('Error decoding or validating token:', error);
//       return null; // Token is invalid (e.g., malformed)
//     }
//   }, []);

//   /**
//    * Clears all authentication-related state and storage.
//    * Also broadcasts a logout event to other tabs.
//    */
//   const clearSession = useCallback(() => {
//     setToken(null);
//     setUser(null);
//     removeFromStorage('accessToken'); // Clears from both localStorage and sessionStorage
//     // Broadcast a logout event to other tabs/windows
//     localStorage.setItem('logout-event', Date.now().toString()); // Use localStorage for cross-tab communication
//     navigate('/');
//     // Ensure any running inactivity timer is cleared
//     if (inactivityTimerRef.current) {
//       clearTimeout(inactivityTimerRef.current);
//       inactivityTimerRef.current = null; // Reset ref
//     }
//   }, [navigate]);

//   /**
//    * Logs the user out, optionally providing a reason via an alert modal.
//    * Uses clearSession internally.
//    */
//   const logout = useCallback((reason?: LogoutReason) => { // 'reason' is now optional, matching AuthContextType
//     let message: string;
//     switch (reason) {
//       case 'inactivity':
//         message = 'Your session has ended due to prolonged inactivity. Please log in again.';
//         break;
//       case 'expired_token':
//         message = 'Your session has expired. Please log in again to continue.';
//         break;
//       case 'invalid_token':
//         message = 'Your session is invalid. Please log in again.';
//         break;
//       case 'other_tab_logout':
//         message = 'You have been logged out because your session ended in another tab or window.';
//         break;
//       case 'login_invalid_token':
//           message = 'The login token received was invalid or expired. Please try logging in again.';
//           break;
//       default:
//         message = 'Your session has ended. Please log in again.';
//     }

//     setModalMessage(message);
//     setIsModalOpen(true); // Open the modal
//     clearSession(); // Clear session immediately after showing modal
//   }, [clearSession]);

//   /**
//    * Function to close the modal (e.g., when user clicks "Login Again" button).
//    */
//   const handleModalClose = useCallback(() => {
//     setIsModalOpen(false);
//     setModalMessage(''); // Clear message
//   }, []);

//   // --- Initial Hydration and Token Validation on Mount/Reload ---
//   // This effect runs once on component mount to check for existing session
//   useEffect(() => {
//     const storedToken = getFromStorage('accessToken');
//     if (storedToken) {
//       const decoded = decodeAndValidateToken(storedToken);
//       if (decoded) {
//         // Hydrate user object from decoded token claims
//         let firstName = '';
//         let lastName = '';
//         if (decoded.names) {
//           const nameParts = decoded.names.split(' ');
//           firstName = nameParts[0] || '';
//           lastName = nameParts.slice(1).join(' ') || '';
//         }

//         setUser({
//           id: decoded.nameid || '',
//           email: decoded.unique_name || '',
//           firstName: firstName,
//           lastName: lastName,
//           userRole: decoded.role || '',
//           company: decoded.company || '',
//           claims: [], // Ensure this matches your User type
//           roles: decoded.role ? [decoded.role] : [],
//           isSuspended: false, // Default values, consider fetching full profile from API
//           dateTimeCreated: new Date().toISOString(),
//           dateTimeUpdated: new Date().toISOString(),
//           restrictToState: false,
//           transactionState: '',
//           emailConfirmed: false,
//           passwordHash: '',
//           securityStamp: null,
//           phoneNumber: '',
//           phoneNumberConfirmed: false,
//           twoFactorEnabled: false,
//           lockoutEnabled: false,
//           lockoutEndDateUtc: null,
//           accessFailedCount: 0,
//           userName: decoded.unique_name || '',
//           logins: [],
//         } as User); // Assert as User to satisfy type checking
//         setToken(storedToken); // Set token state only if valid
//       } else {
//         console.log('Stored token found but is invalid or expired. Clearing session.');
//         // If token is invalid/expired on load, clear session but don't show modal immediately
//         // as user might not have been aware they were "logged in". Just clear and redirect.
//         clearSession();
//       }
//     }
//     setIsInitializing(false); // Authentication initialization complete
//   }, [decodeAndValidateToken, clearSession]);

//   // --- Client-Side Inactivity Timer Logic (1-hour timeout) ---
//   useEffect(() => {
//     // Only set up inactivity timer if user is authenticated
//     if (!isAuthenticated) {
//       // If not authenticated, ensure no timer is running
//       if (inactivityTimerRef.current) {
//         clearTimeout(inactivityTimerRef.current);
//         inactivityTimerRef.current = null;
//       }
//       return; // Exit if not authenticated
//     }

//     const resetInactivityTimer = () => {
//       // Clear any existing timer before setting a new one
//       if (inactivityTimerRef.current) {
//         clearTimeout(inactivityTimerRef.current);
//       }
//       // Set a new timer to log out after inactivityTimeoutDuration
//       inactivityTimerRef.current = setTimeout(() => {
//         logout('inactivity'); // Use specific reason for modal message
//       }, inactivityTimeoutDuration);
//     };

//     // Define all activity-related DOM events to listen for
//     const activityEvents = ['mousemove', 'keydown', 'scroll', 'focus', 'click'];
//     // Add event listeners
//     activityEvents.forEach(event => window.addEventListener(event, resetInactivityTimer));

//     // Initialize the timer on effect mount (or when isAuthenticated becomes true)
//     resetInactivityTimer();

//     // Cleanup function: This runs when the component unmounts or
//     // before the effect re-runs (e.g., isAuthenticated changes to false).
//     return () => {
//       // Remove all event listeners
//       activityEvents.forEach(event => window.removeEventListener(event, resetInactivityTimer));
//       // Clear the final timer
//       if (inactivityTimerRef.current) {
//         clearTimeout(inactivityTimerRef.current);
//       }
//     };
//   }, [isAuthenticated, logout, inactivityTimeoutDuration]); // Dependencies for this effect

//   // --- Cross-Tab/Window Logout Synchronization ---
//   // This effect listens for storage changes to synchronize logout across tabs
//   useEffect(() => {
//     const handleStorageChange = (event: StorageEvent) => {
//       // Check if the 'logout-event' key was set by another tab
//       if (event.key === 'logout-event' && event.newValue && event.newValue !== event.oldValue) {
//         // If this tab is currently authenticated, log it out
//         if (isAuthenticated) {
//           console.log('Logout event received from another tab. Clearing session and showing modal.');
//           logout('other_tab_logout'); // Use specific reason for modal message
//         }
//       }
//     };

//     window.addEventListener('storage', handleStorageChange);

//     return () => {
//       window.removeEventListener('storage', handleStorageChange);
//     };
//   }, [isAuthenticated, logout]); // Depend on logout to ensure correct message handling

//   // --- Proactive JWT Expiration Monitoring ---
//   // This effect actively checks the JWT's 'exp' claim to log out before inactivity
//   useEffect(() => {
//     let checkInterval: NodeJS.Timeout | null = null;

//     if (isAuthenticated && token) {
//       const decoded = decodeAndValidateToken(token); // Re-validate the token
//       if (decoded && decoded.exp) {
//         const expiresInMs = (decoded.exp * 1000) - Date.now();

//         if (expiresInMs <= 0) {
//           // Token is already expired, log out immediately
//           logout('expired_token'); // Use specific reason for modal message
//           return;
//         }

//         // Set a timer to check again shortly before actual expiration.
//         // For example, 5 minutes before the actual expiry, or at expiry if less than 5 mins remain.
//         const checkBeforeExpiration = Math.max(0, expiresInMs - (5 * 60 * 1000)); // 5 minutes (300,000 ms)
//         console.log(`Proactive token expiration check scheduled in ${checkBeforeExpiration / 1000} seconds.`);

//         checkInterval = setTimeout(() => {
//           // When this timer fires, re-validate the token one last time
//           const reDecoded = decodeAndValidateToken(token);
//           if (!reDecoded) {
//             logout('expired_token'); // Use specific reason
//           } else {
//             // If for some reason it's still valid, perhaps due to server clock sync,
//             // set up another check interval if needed, or rely on next refresh.
//             // This case should ideally be rare with correct exp handling.
//             console.log('Token still valid after proactive check. Should not happen often.');
//           }
//         }, checkBeforeExpiration);
//       }
//     }

//     return () => {
//       if (checkInterval) {
//         clearTimeout(checkInterval);
//       }
//     };
//   }, [isAuthenticated, token, decodeAndValidateToken, logout]); // Dependencies for this effect

//   // --- Login Function ---
//   /**
//    * Handles user login, setting token and user data, and navigating to dashboard.
//    * Validates the token immediately upon receipt.
//    */
//   const login = useCallback((data: LoginResponse, persist: boolean = false) => {
//     // Validate the token received from the login response immediately
//     const decoded = decodeAndValidateToken(data.token);
//     if (!decoded) {
//       console.error('Login attempt with an invalid or expired token received from API.');
//       logout('login_invalid_token'); // Use specific reason for modal message
//       return;
//     }

//     setToken(data.token);
//     setUser(data.user);

//     // Use the updated saveToStorage to save based on 'persist'
//     const storageType = persist ? 'local' : 'session';
//     saveToStorage('accessToken', data.token, storageType);

//     navigate('/dashboard');
//     // The inactivity timer useEffect will automatically reset due to isAuthenticated changing
//   }, [navigate, decodeAndValidateToken, logout]);

//   // --- Update User Function ---
//   /**
//    * Allows partial updates to the authenticated user's data.
//    */
//   const updateUser = useCallback((updatedUserData: Partial<User>) => {
//     setUser((prevUser) => {
//       if (prevUser) {
//         return { ...prevUser, ...updatedUserData };
//       }
//       // If prevUser is null, create a new User object (less common scenario for update)
//       return updatedUserData as User;
//     });
//   }, []);

//   // --- AuthContext Value ---
//   const value: AuthContextType = {
//     token,
//     isAuthenticated,
//     user,
//     login,
//     logout, // This now matches the AuthContextType signature
//     updateUser,
//   };

//   // Show a loading indicator while the authentication state is being initialized
//   if (isInitializing) {
//     return <div>Loading authentication...</div>;
//   }

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//       {/* Render the modal component */}
//       <SessionTimeoutModal
//         isOpen={isModalOpen}
//         message={modalMessage}
//         onClose={handleModalClose}
//       />
//     </AuthContext.Provider>
//   );
// };

// // --- Custom Hooks ---

// export const useAuthProvider = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     // This error indicates useAuthProvider was called outside an AuthProvider
//     throw new Error('useAuthProvider must be used within an AuthProvider');
//   }
//   return context;
// };

// export const useUserAuth = () => {
//   return useAuthProvider(); // Alias for convenience
// };



import React, { createContext, useState, useEffect, useCallback, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode, JwtPayload } from 'jwt-decode';

// --- Type Definitions (authTypes.ts would contain these in a real app) ---
// For demonstration, these are kept inline.
export interface LoginResponse {
  token: string;
  user: User;
}

// Ensure this User type matches your backend's user data structure
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userRole: string; // Or a more specific enum/type for roles
  company: string;
  claims: string[]; // Example: additional claims
  roles: string[]; // Example: a list of roles
  isSuspended: boolean;
  dateTimeCreated: string;
  dateTimeUpdated: string;
  restrictToState: boolean;
  transactionState: string;
  emailConfirmed: boolean;
  passwordHash: string; // Sensitive, typically not sent to frontend
  securityStamp: string | null;
  phoneNumber: string;
  phoneNumberConfirmed: boolean;
  twoFactorEnabled: boolean;
  lockoutEnabled: boolean;
  lockoutEndDateUtc: string | null;
  accessFailedCount: number;
  userName: string;
  logins: any[]; // Adjust type as needed
}

// --- Storage Utility Functions (utils/storage.ts would contain these) ---
// For demonstration, these are kept inline.
type StorageType = 'local' | 'session';

const getFromStorage = (key: string): string | null => {
  // Check localStorage first, then sessionStorage if localStorage doesn't have it
  const localValue = localStorage.getItem(key);
  if (localValue) return localValue;
  return sessionStorage.getItem(key);
};

const saveToStorage = (key: string, value: string, type: StorageType): void => {
  if (type === 'local') {
    localStorage.setItem(key, value);
    // Ensure session storage is cleared if localStorage is chosen for persistence
    sessionStorage.removeItem(key);
  } else {
    sessionStorage.setItem(key, value);
    // Ensure localStorage is cleared if sessionStorage is chosen for non-persistence
    localStorage.removeItem(key);
  }
};

const removeFromStorage = (key: string): void => {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
};

// --- SessionTimeoutModal Component (components/ui/modal/auth/SessionModal.tsx would contain this) ---
// For demonstration, this is kept inline.
interface SessionTimeoutModalProps {
  message: string;
  isOpen: boolean;
  onClose: () => void;
}

const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({ message, isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[1000] p-4">
      <div
        // Note: 'custom-fade-in-scale' assumes you've defined this in your global CSS
        // since you're not using tailwind.config.js for animations.
        className="
          bg-white p-8 rounded-xl shadow-2xl text-center max-w-md w-full
          custom-fade-in-scale /* Apply your custom CSS class here */
          transition-all duration-300 ease-out /* Tailwind transitions for other properties */
          sm:p-10
        "
      >
        <h2 className="text-3xl font-extrabold text-red-600 mb-4 sm:text-4xl">
          Session Alert!
        </h2>
        <p className="text-lg text-gray-800 mb-6 leading-relaxed sm:text-xl">
          {message}
        </p>
        <button
          className="
            bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg
            hover:bg-blue-700 transition-colors duration-200 ease-in-out
            focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-75
            text-lg sm:py-4 sm:px-10
          "
          onClick={onClose}
        >
          Login Again
        </button>
      </div>
    </div>
  );
};


// --- Auth Context Definitions ---

type LogoutReason = 'inactivity' | 'expired_token' | 'invalid_token' | 'other_tab_logout' | 'login_invalid_token';

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  user: User | null;
  login: (data: LoginResponse, persist?: boolean) => void;
  logout: (reason?: LogoutReason) => void;
  updateUser: (updatedUserData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface DecodedTokenPayload extends JwtPayload {
  nameid?: string;
  unique_name?: string; // Maps to email/username
  names?: string; // Contains "FirstName LastName"
  company?: string;
  role?: string;
  // Add other custom claims as needed from your JWT structure
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const navigate = useNavigate();

  // Session timeout duration: 2 hours
  const inactivityTimeoutDuration = 2 * 60 * 60 * 1000;
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isAuthenticated = !!token && !!user;

  // --- Utility Functions ---

  /**
   * Decodes a JWT and checks its 'exp' (expiration) claim.
   * Returns the decoded payload if valid and not expired, otherwise null.
   */
  const decodeAndValidateToken = useCallback((accessToken: string | null): DecodedTokenPayload | null => {
    if (!accessToken) {
      return null;
    }
    try {
      const decoded = jwtDecode<DecodedTokenPayload>(accessToken);
      // Check if token is expired based on 'exp' claim
      if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        console.warn('Access token expired according to JWT exp claim.');
        return null; // Token is expired
      }
      return decoded;
    } catch (error) {
      console.error('Error decoding or validating token:', error);
      return null; // Token is invalid (e.g., malformed)
    }
  }, []);

  /**
   * Clears all authentication-related state and storage.
   * Also broadcasts a logout event to other tabs.
   */
  const clearSession = useCallback(() => {
    setToken(null);
    setUser(null);
    removeFromStorage('accessToken'); // Clears from both localStorage and sessionStorage
    // Broadcast a logout event to other tabs/windows using localStorage
    // This allows other open tabs to also log out
    localStorage.setItem('logout-event', Date.now().toString());
    navigate('/'); // Redirect to the login page after clearing session
    // Ensure any running inactivity timer is cleared to prevent phantom logouts
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  }, [navigate]);

  /**
   * Logs the user out, providing a specific reason to display in the modal.
   * Internally calls `clearSession` to remove all session data.
   */
  const logout = useCallback((reason?: LogoutReason) => {
    let message: string;
    switch (reason) {
      case 'inactivity':
        message = 'Your session has ended due to prolonged inactivity. Please log in again.';
        break;
      case 'expired_token':
        message = 'Your session has expired. Please log in again to continue.';
        break;
      case 'invalid_token':
        message = 'Your session is invalid. Please log in again.';
        break;
      case 'other_tab_logout':
        message = 'You have been logged out because your session ended in another tab or window.';
        break;
      case 'login_invalid_token':
          message = 'The login token received was invalid or expired. Please try logging in again.';
          break;
      default:
        message = 'Your session has ended. Please log in again.';
    }

    setModalMessage(message);
    setIsModalOpen(true); // Open the modal to show the message
    clearSession(); // Clear session immediately
  }, [clearSession]);

  /**
   * Handles closing the session timeout modal, resetting its state.
   */
  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setModalMessage(''); // Clear the message once the modal is closed
  }, []);

  // --- Initial Hydration and Token Validation on Mount/Reload ---
  // This effect runs once when the AuthProvider component mounts to
  // check for an existing session (e.g., after a browser refresh).
  useEffect(() => {
    const storedToken = getFromStorage('accessToken');
    if (storedToken) {
      const decoded = decodeAndValidateToken(storedToken);
      if (decoded) {
        // Hydrate user object from decoded token claims
        // Assuming 'names' claim contains "FirstName LastName"
        let firstName = '';
        let lastName = '';
        if (decoded.names) {
          const nameParts = decoded.names.split(' ');
          firstName = nameParts[0] || '';
          lastName = nameParts.slice(1).join(' ') || '';
        }

        // Set the user state based on decoded token and default values
        setUser({
          id: decoded.nameid || '',
          email: decoded.unique_name || '',
          firstName: firstName,
          lastName: lastName,
          userRole: decoded.role || '',
          company: decoded.company || '',
          claims: [], // Placeholder, populate from API if needed
          roles: decoded.role ? [decoded.role] : [],
          isSuspended: false, // Default: consider fetching full profile from API
          dateTimeCreated: new Date().toISOString(), // Default
          dateTimeUpdated: new Date().toISOString(), // Default
          restrictToState: false, // Default
          transactionState: '', // Default
          emailConfirmed: false, // Default
          passwordHash: '', // Keep empty/null for client-side
          securityStamp: null,
          phoneNumber: '',
          phoneNumberConfirmed: false,
          twoFactorEnabled: false,
          lockoutEnabled: false,
          lockoutEndDateUtc: null,
          accessFailedCount: 0,
          userName: decoded.unique_name || '',
          logins: [],
        } as User); // Type assertion for safety
        setToken(storedToken); // Set token state only if valid
      } else {
        console.log('Stored token found but is invalid or expired. Clearing session.');
        // If the token is invalid/expired on initial load, silently clear session
        // without showing a modal, as the user might not have been actively aware
        // of being logged in before the refresh.
        clearSession();
      }
    }
    setIsInitializing(false); // Authentication initialization complete
  }, [decodeAndValidateToken, clearSession]);

  // --- Client-Side Inactivity Timer Logic (2-hour timeout) ---
  useEffect(() => {
    // Only set up and manage the inactivity timer if the user is authenticated
    if (!isAuthenticated) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return; // Exit if not authenticated
    }

    const resetInactivityTimer = () => {
      // Clear any existing timer before setting a new one
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      console.log('Inactivity timer reset. Next logout in 2 hours.');
      // Set a new timer to log out after the defined inactivity duration
      inactivityTimerRef.current = setTimeout(() => {
        logout('inactivity'); // Trigger logout with 'inactivity' reason
      }, inactivityTimeoutDuration);
    };

    // Define all DOM events that indicate user activity
    const activityEvents = ['mousemove', 'keydown', 'scroll', 'click'];
    // Add event listeners to the window to detect user activity
    activityEvents.forEach(event => window.addEventListener(event, resetInactivityTimer));

    // Listen for tab focus/visibility changes to reset inactivity.
    // This is crucial for handling cases where the user switches tabs or
    // moves away from the browser, and the timer should pause or reset on return.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        // When the tab becomes visible and authenticated, reset the timer
        resetInactivityTimer();
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', resetInactivityTimer); // Also listen for explicit focus event

    // Initialize the timer when the component mounts or authentication status changes
    resetInactivityTimer();

    // Cleanup function: This runs when the component unmounts or
    // before the effect re-runs (e.g., isAuthenticated changes to false).
    return () => {
      // Remove all event listeners to prevent memory leaks
      activityEvents.forEach(event => window.removeEventListener(event, resetInactivityTimer));
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', resetInactivityTimer);
      // Clear the final timer
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, [isAuthenticated, logout, inactivityTimeoutDuration]); // Dependencies for this effect

  // --- Cross-Tab/Window Logout Synchronization ---
  // This effect listens for storage changes to synchronize logout actions
  // across different browser tabs or windows open to the same application.
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      // Check if the 'logout-event' key was set by another tab/window
      if (event.key === 'logout-event' && event.newValue && event.newValue !== event.oldValue) {
        // If this tab is currently authenticated, trigger a logout
        if (isAuthenticated) {
          console.log('Logout event received from another tab. Clearing session and showing modal.');
          logout('other_tab_logout'); // Use specific reason for modal message
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Cleanup: Remove the event listener when the component unmounts
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isAuthenticated, logout]); // Depend on logout to ensure proper message handling

  // --- Proactive JWT Expiration Monitoring ---
  // This effect actively checks the JWT's 'exp' claim to log out the user
  // gracefully before the token technically expires, even if the user is active.
  useEffect(() => {
    let checkInterval: NodeJS.Timeout | null = null;

    if (isAuthenticated && token) {
      const decoded = decodeAndValidateToken(token); // Re-validate the token from current state
      if (decoded && decoded.exp) {
        const expiresInMs = (decoded.exp * 1000) - Date.now(); // Calculate time left in milliseconds

        if (expiresInMs <= 0) {
          // If the token is already expired, log out immediately
          logout('expired_token');
          return;
        }

        // Schedule a timer to check again shortly before the actual expiration.
        // For example, 5 minutes before the token expires, trigger a final check.
        // `Math.max(0, ...)` ensures the timeout is not negative if expiration is very close.
        const checkBeforeExpiration = Math.max(0, expiresInMs - (5 * 60 * 1000)); // 5 minutes buffer
        console.log(`Proactive token expiration check scheduled in ${checkBeforeExpiration / 1000} seconds.`);

        checkInterval = setTimeout(() => {
          // When this timer fires, re-validate the token one last time.
          // This handles cases where the time remaining was minimal or clock skew.
          const reDecoded = decodeAndValidateToken(token);
          if (!reDecoded) {
            logout('expired_token'); // If it's truly expired now, log out
          } else {
            // This case should be rare, but indicates the token is still valid.
            // Possibly due to server clock sync issues or a very short token.
            console.log('Token still valid after proactive check. Re-evaluating...');
            // In a real app, you might re-schedule a shorter check here or rely on next API call failing.
          }
        }, checkBeforeExpiration);
      }
    }

    // Cleanup: Clear the timeout if component unmounts or dependencies change
    return () => {
      if (checkInterval) {
        clearTimeout(checkInterval);
      }
    };
  }, [isAuthenticated, token, decodeAndValidateToken, logout]); // Dependencies for this effect

  // --- Login Function ---
  /**
   * Handles user login, setting the authentication token and user data.
   * It validates the token immediately upon receipt from the backend.
   */
  const login = useCallback((data: LoginResponse, persist: boolean = false) => {
    // Validate the token received from the login response immediately
    const decoded = decodeAndValidateToken(data.token);
    if (!decoded) {
      console.error('Login attempt failed: Invalid or expired token received from API.');
      logout('login_invalid_token'); // Use specific reason for modal message
      return;
    }

    setToken(data.token);
    setUser(data.user);

    // Save the token to either localStorage or sessionStorage based on 'persist'
    const storageType = persist ? 'local' : 'session';
    saveToStorage('accessToken', data.token, storageType);

    navigate('/dashboard'); // Redirect to the dashboard after successful login
    // The inactivity timer useEffect will automatically reset due to isAuthenticated changing
  }, [navigate, decodeAndValidateToken, logout]);

  // --- Update User Function ---
  /**
   * Allows partial updates to the authenticated user's data in the context.
   * This is useful for updating user profile information without a full re-login.
   */
  const updateUser = useCallback((updatedUserData: Partial<User>) => {
    setUser((prevUser) => {
      if (prevUser) {
        // Merge existing user data with the updated data
        return { ...prevUser, ...updatedUserData };
      }
      // If prevUser is null (user somehow not set), create a new User object.
      // This scenario should be rare if 'isAuthenticated' check is robust.
      return updatedUserData as User;
    });
  }, []);

  // --- AuthContext Value ---
  const value: AuthContextType = {
    token,
    isAuthenticated,
    user,
    login,
    logout,
    updateUser,
  };

  // Show a loading indicator while the authentication state is being initialized.
  // This prevents UI flickering before the session is determined.
  if (isInitializing) {
    return <div>Loading authentication...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* Render the session timeout modal component */}
      <SessionTimeoutModal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={handleModalClose}
      />
    </AuthContext.Provider>
  );
};

// --- Custom Hooks ---

/**
 * Custom hook to access the authentication context.
 * Throws an error if used outside of an AuthProvider.
 */
export const useAuthProvider = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthProvider must be used within an AuthProvider');
  }
  return context;
};

/**
 * An alias for `useAuthProvider` for simpler naming when only user authentication details are needed.
 */
export const useUserAuth = () => {
  return useAuthProvider();
};