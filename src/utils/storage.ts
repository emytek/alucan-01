// export const saveToStorage = (key: string, value: string) => {
//   try {
//     localStorage.setItem(key, value);
//   } catch (error) {
//     console.error('Error saving to local storage:', error);
//   }
// };

// export const getFromStorage = (key: string) => {
//   return sessionStorage.getItem(key) || localStorage.getItem(key) || null; // Ensure null is returned if not found
// };

// export const removeFromStorage = (key: string) => {
//   try {
//     localStorage.removeItem(key);
//     sessionStorage.removeItem(key); // Also remove from sessionStorage for consistency
//   } catch (error) {
//     console.error('Error removing from local storage:', error);
//   }
// };

export const saveToStorage = (key: string, value: string, storageType: 'local' | 'session' = 'local') => {
  try {
    if (storageType === 'local') {
      localStorage.setItem(key, value);
    } else {
      sessionStorage.setItem(key, value);
    }
  } catch (error) {
    console.error(`Error saving to ${storageType} storage:`, error);
  }
};

export const getFromStorage = (key: string): string | null => {
  // Prioritize session storage for current session data, then local for persistent data
  return sessionStorage.getItem(key) || localStorage.getItem(key) || null;
};

export const removeFromStorage = (key: string) => {
  try {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key); // Always remove from both for a complete clear
  } catch (error) {
    console.error('Error removing from storage:', error);
  }
};