import { useCallback, useEffect, useState } from "react";

// Custom Hook for fetching simple counts
export const useProductionCount = (endpoint: string, key: string) => {
    const [count, _setCount] = useState<number>(0);
    const [loading, _setLoading] = useState(false);
    const [error, _setError] = useState<string | null>(null);
  
    const fetchData = useCallback(async () => {
      // ... API call logic ...
    }, [endpoint, key]);
  
    useEffect(() => {
      fetchData();
    }, [fetchData]);
  
    return { count, loading, error };
  };