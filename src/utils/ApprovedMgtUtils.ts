// --- Helper Functions (retained and slightly adjusted for nulls) ---
// --- Helper Functions (retained and slightly adjusted for nulls) ---
export const getRestrictedStatusColor = (isRestricted: 'Yes' | 'No' | null | undefined): string => {
    if (isRestricted === 'Yes') return 'bg-red-100 text-red-700';
    if (isRestricted === 'No') return 'bg-green-100 text-green-700';
    // If it's null or undefined, return the gray/neutral color
    return 'bg-gray-100 text-gray-600';
  };
  
  export const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        // Handle cases where time component might break Date parsing for simple date display
        const dateOnly = dateString.split('T')[0];
        return new Date(dateOnly).toLocaleDateString('en-GB');
      }
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return dateString;
    }
  };
  
  export const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      return date.toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
    } catch (error) {
      console.error('Error formatting date-time:', dateString, error);
      return dateString;
    }
  };