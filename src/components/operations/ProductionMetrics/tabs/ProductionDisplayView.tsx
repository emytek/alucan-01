// // components/production/analytics/ProductionAnalyticsPage.tsx
// import React, { useState, useMemo } from 'react';
// import { FiBarChart2, FiCalendar, FiFilter, FiTrendingUp, FiCheckCircle, FiClock, FiPackage } from 'react-icons/fi';
// import { DateRangePicker } from 'react-date-range'; // Example: using react-date-range
// import 'react-date-range/dist/styles.css'; // main style file
// import 'react-date-range/dist/theme/default.css'; // theme css file
// import { addDays } from 'date-fns';
// import OrderStatusDistributionChart, { ProductionVolumeChart } from './Metrics';


// // Define types for Analytics Data
// interface KPIStat {
//   title: string;
//   value: string | number;
//   previousValue?: string | number; // For comparison (e.g. vs last period)
//   unit?: string;
//   icon: React.ElementType;
//   iconColor?: string;
//   trend?: 'up' | 'down' | 'neutral';
// }

// interface AnalyticsFilters {
//   dateRange: {
//     startDate: Date;
//     endDate: Date;
//     key: string;
//   };
//   productCategory?: string;
//   workCenter?: string;
// }

// // Dummy data - In a real app, this would come from API calls based on filters
// const dummyKPIs: KPIStat[] = [
//   { title: 'Total Orders Completed', value: 1250, previousValue: 1180, unit: 'orders', icon: FiCheckCircle, iconColor: 'text-green-500', trend: 'up' },
//   { title: 'On-Time Completion Rate', value: 92, previousValue: 90, unit: '%', icon: FiTrendingUp, iconColor: 'text-blue-500', trend: 'up' },
//   { title: 'Avg. Cycle Time', value: 3.5, previousValue: 3.8, unit: 'days', icon: FiClock, iconColor: 'text-yellow-500', trend: 'down' }, // Lower is better
//   { title: 'Total Output', value: 78500, previousValue: 75000, unit: 'units', icon: FiPackage, iconColor: 'text-indigo-500', trend: 'up' },
// ];

// const ProductionDisplayView: React.FC = () => {
//   const [filters, setFilters] = useState<AnalyticsFilters>({
//     dateRange: {
//       startDate: addDays(new Date(), -30),
//       endDate: new Date(),
//       key: 'selection',
//     },
//   });
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // Placeholder for actual data fetching and processing based on filters
//   // const { data, loading, error } = useAnalyticsData(filters);

//   const handleDateChange = (ranges: any) => {
//     setFilters(prev => ({ ...prev, dateRange: ranges.selection }));
//   };

//   // Memoize chart data to prevent re-computation if not needed
//   const chartData = useMemo(() => {
//     // This is where you'd process data from your API based on filters
//     return {
//       productionVolume: [ /* ... data for ProductionVolumeChart ... */ ],
//       orderStatus: [ /* ... data for OrderStatusDistributionChart ... */ ],
//       topProducts: [ /* ... data for TopProductsChart ... */ ],
//       cycleTime: [ /* ... data for CycleTimeByWorkCenterChart ... */ ],
//       detailedOrders: [ /* ... data for AnalyticsDataTable ... */ ],
//     };
//   }, [filters /*, data */]); // Add 'data' once API integration is done

//   return (
//     <div className="p-6 bg-gray-100 min-h-screen">
//       <header className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-semibold text-gray-800 flex items-center">
//           <FiBarChart2 className="mr-3 text-blue-600" />
//           Production Order Analytics
//         </h1>
//       </header>

//       {/* Filters Bar */}
//       <div className="mb-6 p-4 bg-white rounded-lg shadow-md">
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
//           {/* Date Range Picker */}
//           <div className="relative">
//             <label htmlFor="date-range" className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
//             <button
//               onClick={() => setShowDatePicker(!showDatePicker)}
//               className="w-full bg-white border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm flex items-center justify-between"
//             >
//               <span>
//                 {`${filters.dateRange.startDate.toLocaleDateString()} - ${filters.dateRange.endDate.toLocaleDateString()}`}
//               </span>
//               <FiCalendar className="h-5 w-5 text-gray-400" />
//             </button>
//             {showDatePicker && (
//               <div className="absolute z-10 mt-1 bg-white shadow-lg rounded-md border border-gray-200">
//                 <DateRangePicker
//                   ranges={[filters.dateRange]}
//                   onChange={handleDateChange}
//                   months={2}
//                   direction="horizontal"
//                   showDateDisplay={false}
//                 />
//                 <div className="p-2 text-right border-t border-gray-200">
//                     <button
//                         onClick={() => setShowDatePicker(false)}
//                         className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
//                     >
//                         Apply
//                     </button>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Product Category Filter (Example) */}
//           <div>
//             <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">Product Category</label>
//             <select
//               id="product-category"
//               value={filters.productCategory || ''}
//               onChange={(e) => setFilters(prev => ({ ...prev, productCategory: e.target.value }))}
//               className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
//             >
//               <option value="">All Categories</option>
//               <option value="widget-a">Widget A</option>
//               <option value="component-b">Component B</option>
//               {/* Add more options */}
//             </select>
//           </div>

//           {/* Work Center Filter (Example) */}
//           <div>
//             <label htmlFor="work-center" className="block text-sm font-medium text-gray-700 mb-1">Work Center</label>
//             <select
//               id="work-center"
//               value={filters.workCenter || ''}
//               onChange={(e) => setFilters(prev => ({ ...prev, workCenter: e.target.value }))}
//               className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
//             >
//               <option value="">All Work Centers</option>
//               <option value="wc-01">WC-01</option>
//               <option value="wc-02">WC-02</option>
//               {/* Add more options */}
//             </select>
//           </div>
//           <button className="mt-4 md:mt-0 w-full lg:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md flex items-center justify-center text-sm">
//             <FiFilter className="mr-2 h-4 w-4" /> Apply Filters
//           </button>
//         </div>
//       </div>

//       {/* KPI Summary Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//         {dummyKPIs.map((kpi) => (
//           <StatCard key={kpi.title} {...kpi} />
//         ))}
//       </div>

//       {/* Charts Grid */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
//         <ChartCard title="Production Volume Over Time" icon={FiTrendingUp}>
//           <ProductionVolumeChart data={chartData.productionVolume} />
//         </ChartCard>
//         <ChartCard title="Order Status Distribution" icon={FiCheckCircle}>
//           <OrderStatusDistributionChart data={chartData.orderStatus} />
//         </ChartCard>
//       </div>

//     </div>
//   );
// };

// export default ProductionDisplayView;


// // Reusable StatCard Component
// interface StatCardProps extends KPIStat {}

// const StatCard: React.FC<StatCardProps> = ({ title, value, previousValue, unit, icon: Icon, iconColor = 'text-blue-500', trend }) => {
//   const valueFormatted = typeof value === 'number' ? value.toLocaleString() : value;
//   const prevValueFormatted = typeof previousValue === 'number' ? previousValue.toLocaleString() : previousValue;
//   let trendIndicator = null;
//   let trendColor = 'text-gray-500';
//   let changePercentage: number | null = null;

//   if (typeof value === 'number' && typeof previousValue === 'number' && previousValue !== 0) {
//     changePercentage = parseFloat((((value - previousValue) / previousValue) * 100).toFixed(1));
//   }

//   if (trend && changePercentage !== null) {
//     if (changePercentage > 0) {
//         trendIndicator = <FiTrendingUp className="h-4 w-4" />;
//         trendColor = trend === 'up' ? 'text-green-500' : 'text-red-500'; // Green if trend is 'up' and value increased
//     } else if (changePercentage < 0) {
//         trendIndicator = <FiTrendingDown className="h-4 w-4" />; // Assuming FiTrendingDown exists or use FiTrendingUp with rotation
//         trendColor = trend === 'down' ? 'text-green-500' : 'text-red-500'; // Green if trend is 'down' and value decreased (good)
//     }
//   }


//   return (
//     <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
//       <div className="flex items-center justify-between mb-2">
//         <div className={`p-2 rounded-full ${iconColor.replace('text-', 'bg-').replace('-500', '-100')}`}>
//           <Icon className={`h-6 w-6 ${iconColor}`} />
//         </div>
//         {trendIndicator && changePercentage !== null && (
//             <span className={`flex items-center text-xs font-semibold ${trendColor}`}>
//                 {trendIndicator}
//                 {Math.abs(changePercentage)}%
//             </span>
//         )}
//       </div>
//       <h3 className="text-sm font-medium text-gray-500 truncate">{title}</h3>
//       <p className="text-3xl font-bold text-gray-800 mt-1">
//         {valueFormatted}
//         {unit && <span className="text-lg font-medium text-gray-500 ml-1">{unit}</span>}
//       </p>
//       {previousValue !== undefined && (
//         <p className="text-xs text-gray-400 mt-1">
//           vs. {prevValueFormatted} {unit && unit} (last period)
//         </p>
//       )}
//     </div>
//   );
// };

// // Reusable ChartCard Component
// interface ChartCardProps {
//   title: string;
//   icon: React.ElementType;
//   children: React.ReactNode;
//   isTable?: boolean; // To adjust padding for tables
// }

// const ChartCard: React.FC<ChartCardProps> = ({ title, icon: Icon, children, isTable }) => (
//   <div className="bg-white rounded-xl shadow-lg">
//     <div className="flex justify-between items-center p-4 border-b border-gray-200">
//       <div className="flex items-center">
//         <Icon className="h-5 w-5 text-blue-600 mr-2" />
//         <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
//       </div>
//       {/* <button className="text-gray-400 hover:text-gray-600">
//         <FiMaximize className="h-5 w-5" />
//       </button> */}
//     </div>
//     <div className={isTable ? "p-0" : "p-4"}> {/* No padding if it's a table container */}
//       {children}
//     </div>
//   </div>
// );

// // Dummy FiTrendingDown icon (react-icons might not have it directly, adjust as needed)
// const FiTrendingDown: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
//   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
//     <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
//     <polyline points="17 18 23 18 23 12"></polyline>
//   </svg>
// );


import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { FiBarChart2, FiCalendar, FiCheckCircle, FiTrendingUp, FiArchive, FiCheckSquare, FiPieChart, FiThumbsUp, FiSend } from 'react-icons/fi';
import { DateRangePicker } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { format, subDays } from 'date-fns';
import { toast, Toaster } from 'sonner';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import axiosInstance from '../../../../api/axiosInstance';
import Loader from '../../../ui/loader/NxtLoader';



// Define types for API responses and data
interface ProductionOrder {
  ProductionHeaderID: string;
  SAPProductionOrderID: string;
  SAPProductID: string;
  SAPProductDescription: string;
  ProductionDate: string;
  CompletedQuantity: number;
  SAPPlannedQuantity: number;
  StatusCode: number;
  isFinished: boolean;
  isApproved: boolean;
  IsPosted: boolean;
  Machine: string;
  UoMQuantityPallet: number;
  QuantityUnitCode: string;
  ProductionDetails: any[];
}

interface ApiResponseWithTotalRecords<T> {
  status: boolean;
  message: string;
  data: {
    TotalRecords: number;
    PageNumber: number;
    PageSize: number;
    Data: T;
  };
}

interface ApiResponseWithArray<T> {
  status: boolean;
  message: string;
  data: T;
}

// Define types for Analytics Data
interface KPIStat {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ElementType;
  iconColor?: string;
  trend?: 'up' | 'down' | 'neutral';
}

interface AnalyticsFilters {
  dateRange: {
    startDate: Date;
    endDate: Date;
    key: string;
  };
}

// Define endpoints
const API_ENDPOINTS = {
  ALL_PRODUCTIONS_BY_DATE: '/api/v1/production/get-all-productions-by-date',
  ALL_FINISHED: '/api/v1/production/get-all-finished-productions',
  ALL_APPROVED: '/api/v1/production/get-all-approved-productions',
  ALL_POSTED: '/api/v1/production/get-all-posted-productions',
};

// Custom Hook for fetching all production orders with pagination and filters
const useProductionOrdersByDate = (filters: AnalyticsFilters) => {
  const [data, setData] = useState<ProductionOrder[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const from = format(filters.dateRange.startDate, 'yyyy-MM-dd');
      const to = format(filters.dateRange.endDate, 'yyyy-MM-dd');
      const url = `${API_ENDPOINTS.ALL_PRODUCTIONS_BY_DATE}?startDate=${from}&endDate=${to}&pageNumber=1&pageSize=99999&searchTerm=&statusCodeFilter=&failedFilter=&isPostedFilter=&isFinishedFilter=&isApprovedFilter=&sortColumn=&sortDirection=asc`;

      const response = await axiosInstance.get<ApiResponseWithTotalRecords<ProductionOrder[]>>(url);

      if (response.data.status) {
        setData(response.data.data.Data);
        setTotalRecords(response.data.data.TotalRecords);
      } else {
        setError(response.data.message || "Failed to load production orders.");
        toast.error(response.data.message || "Failed to load production orders.");
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "An unexpected error occurred.";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Fetch Production Orders Error:", err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return { data, totalRecords, loading, error };
};

// Custom hook to fetch a single total count from an endpoint that returns a `TotalRecords` field.
const useTotalProductionCount = () => {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch only 1 record to get the total count efficiently
      const url = `${API_ENDPOINTS.ALL_PRODUCTIONS_BY_DATE}?pageNumber=1&pageSize=1`;
      const response = await axiosInstance.get<ApiResponseWithTotalRecords<any[]>>(url);

      if (response.data.status) {
        setCount(response.data.data.TotalRecords);
      } else {
        setError(response.data.message || `Failed to load total production count.`);
        toast.error(response.data.message || `Failed to load total production count.`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "An unexpected error occurred.";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error(`Fetch All Orders Count Error:`, err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { count, loading, error };
};


// Custom Hook for fetching counts from endpoints that return a direct array of data
const useProductionCount = (endpoint: string, key: string) => {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `${endpoint}`; // No need for pagination parameters
      const response = await axiosInstance.get<ApiResponseWithArray<any[]>>(url);

      if (response.data.status) {
        // The API returns the data array directly, so we can get the length
        setCount(response.data.data.length);
      } else {
        setError(response.data.message || `Failed to load ${key} orders.`);
        toast.error(response.data.message || `Failed to load ${key} orders.`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "An unexpected error occurred.";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error(`Fetch ${key} Orders Error:`, err);
    } finally {
      setLoading(false);
    }
  }, [endpoint, key]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { count, loading, error };
};

const ProductionDisplayView: React.FC = () => {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: {
      startDate: subDays(new Date(), 30),
      endDate: new Date(),
      key: 'selection',
    },
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Use custom hooks to fetch data
  const { totalRecords: totalOrdersCountFiltered, data: ordersData, loading: allOrdersLoading, error: allOrdersError } = useProductionOrdersByDate(filters);
  const { count: finishedOrdersCount, loading: finishedOrdersLoading } = useProductionCount(API_ENDPOINTS.ALL_FINISHED, 'finished');
  const { count: approvedOrdersCount, loading: approvedOrdersLoading } = useProductionCount(API_ENDPOINTS.ALL_APPROVED, 'approved');
  const { count: postedOrdersCount, loading: postedOrdersLoading } = useProductionCount(API_ENDPOINTS.ALL_POSTED, 'posted');
  const { count: globalTotalOrdersCount, loading: globalTotalOrdersLoading } = useTotalProductionCount();


  const isLoading = allOrdersLoading || finishedOrdersLoading || approvedOrdersLoading || postedOrdersLoading || globalTotalOrdersLoading;

  const handleDateChange = (ranges: any) => {
    setFilters(prev => ({ ...prev, dateRange: ranges.selection }));
  };

  // --- FIX START ---
  // Memoized count of finished and posted orders within the FILTERED date range
  const finishedOrdersCountFiltered = useMemo(() => {
    // An order is considered 'finished' if the isFinished flag is true OR if it has been posted.
    // This is to account for potential data inconsistencies where a posted order isn't marked as finished.
    return ordersData.filter(order => order.isFinished || order.IsPosted).length;
  }, [ordersData]);

  const postedOrdersCountFiltered = useMemo(() => {
    return ordersData.filter(order => order.IsPosted).length;
  }, [ordersData]);

  // Use the filtered counts for the rates
  //const pendingOrdersCount = useMemo(() => totalOrdersCountFiltered - finishedOrdersCountFiltered, [totalOrdersCountFiltered, finishedOrdersCountFiltered]);
  const completionRate = useMemo(() => totalOrdersCountFiltered > 0 ? (finishedOrdersCountFiltered / totalOrdersCountFiltered) * 100 : 0, [totalOrdersCountFiltered, finishedOrdersCountFiltered]);
  const postRate = useMemo(() => finishedOrdersCountFiltered > 0 ? (postedOrdersCountFiltered / finishedOrdersCountFiltered) * 100 : 0, [finishedOrdersCountFiltered, postedOrdersCountFiltered]);
  // --- FIX END ---

  const kpiStats = useMemo(() => {
    return [
      {
        title: 'Total Filtered Orders',
        value: totalOrdersCountFiltered,
        unit: 'orders',
        icon: FiBarChart2,
        iconColor: 'text-blue-600',
      },
      {
        title: 'Finished Orders (Total)',
        value: finishedOrdersCount,
        unit: 'orders',
        icon: FiCheckCircle,
        iconColor: 'text-green-600',
      },
      {
        title: 'Approved Orders (Total)',
        value: approvedOrdersCount,
        unit: 'orders',
        icon: FiThumbsUp,
        iconColor: 'text-indigo-600',
      },
      {
        title: 'Posted to SAP (Total)',
        value: postedOrdersCount,
        unit: 'orders',
        icon: FiArchive,
        iconColor: 'text-yellow-600',
      },
      {
        title: 'Completion Rate (Filtered)',
        value: `${completionRate.toFixed(2)}%`,
        unit: 'rate',
        icon: FiCheckSquare,
        iconColor: 'text-teal-600',
      },
      {
        title: 'SAP Post Rate (Filtered)',
        value: `${postRate.toFixed(2)}%`,
        unit: 'rate',
        icon: FiSend,
        iconColor: 'text-purple-600',
      },
    ];
  }, [totalOrdersCountFiltered, finishedOrdersCount, approvedOrdersCount, postedOrdersCount, completionRate, postRate]);

  // Memoized chart data
  const chartData = useMemo(() => {
    // Process data for the Production Volume Chart
    const dailyVolumeMap = new Map<string, number>();
    if (ordersData) {
      ordersData.forEach(order => {
        const date = format(new Date(order.ProductionDate), 'yyyy-MM-dd');
        const currentVolume = dailyVolumeMap.get(date) || 0;
        dailyVolumeMap.set(date, currentVolume + order.CompletedQuantity);
      });
    }

    const productionVolume = Array.from(dailyVolumeMap.entries()).map(([date, volume]) => ({
      date: format(new Date(date), 'MMM dd'),
      volume,
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const orderStatus = [
      { name: 'Finished', value: finishedOrdersCount, color: '#22C55E' },
      { name: 'Approved', value: approvedOrdersCount, color: '#6366F1' },
      { name: 'Posted', value: postedOrdersCount, color: '#EAB308' },
      { name: 'Pending', value: globalTotalOrdersCount - finishedOrdersCount, color: '#EF4444' }, // Using global total for pending to show all pending orders
    ];

    return {
      productionVolume,
      orderStatus,
    };
  }, [ordersData, finishedOrdersCount, approvedOrdersCount, postedOrdersCount, globalTotalOrdersCount]);

  const PIE_CHART_COLORS = ['#22C55E', '#6366F1', '#EAB308', '#EF4444'];
  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="font-bold text-sm">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300 font-sans relative">
      {isLoading && <Loader />}
      
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h4 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center animate-fade-in-down">
          <FiBarChart2 className="mr-3 text-blue-600" />
          Analytics Dashboard
        </h4>
        {/* New text indicator for global total production orders with a badge */}
        <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-sm font-medium animate-fade-in">
          <span className="text-gray-700 dark:text-gray-300">Total Orders:</span>
          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-base font-bold shadow-md">
            {globalTotalOrdersCount.toLocaleString()}
          </span>
        </div>
      </header>

      {/* Date Range Filter */}
      <div className="w-full mb-8 animate-fade-in-up">
        <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl transition-colors duration-300">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div className="relative w-full md:w-auto mb-4 md:mb-0">
              <label htmlFor="date-range" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Filter by Date Range</label>
              <button
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="w-full md:w-72 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm pl-4 pr-10 py-3 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm flex items-center justify-between text-gray-900 dark:text-gray-100 transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <span>
                  {`${format(filters.dateRange.startDate, 'MMM dd, yyyy')} - ${format(filters.dateRange.endDate, 'MMM dd, yyyy')}`}
                </span>
                <FiCalendar className="h-5 w-5 text-gray-400" />
              </button>
              {showDatePicker && (
                <div className="absolute z-20 mt-2 bg-white dark:bg-gray-800 shadow-2xl rounded-xl border border-gray-200 dark:border-gray-700 animate-fade-in origin-top-left">
                  <DateRangePicker
                    ranges={[filters.dateRange]}
                    onChange={handleDateChange}
                    months={2}
                    direction="horizontal"
                    showDateDisplay={false}
                    rangeColors={['#3B82F6']}
                  />
                  <div className="p-3 text-right border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setShowDatePicker(false)}
                        className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md"
                    >
                        Apply
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8 animate-fade-in">
        {kpiStats.slice(0, 3).map((kpi) => (
          <StatCard key={kpi.title} {...kpi} />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-8 animate-fade-in">
        {kpiStats.slice(3).map((kpi) => (
          <StatCard key={kpi.title} {...kpi} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-fade-in-up">
        <ChartCard title="Production Volume Over Time" icon={FiTrendingUp} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.productionVolume} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="volume" stroke="#3B82F6" strokeWidth={3} activeDot={{ r: 8 }} name="Total Completed Quantity" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        
        <ChartCard title="Order Status Distribution" icon={FiPieChart} className="lg:col-span-1">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.orderStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.orderStatus.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {allOrdersError && (
        <div className="p-4 bg-red-100 text-red-700 rounded-lg text-center mt-6">
          Error: {allOrdersError}
        </div>
      )}
      <Toaster richColors/>
    </div>
  );
};

export default ProductionDisplayView;

// Reusable StatCard Component
const StatCard: React.FC<KPIStat & { className?: string }> = ({ title, value, unit, icon: Icon, iconColor = 'text-blue-500', className = '' }) => {
  const valueFormatted = typeof value === 'number' ? value.toLocaleString() : value;
  
  return (
    <div className={`relative bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-2xl cursor-pointer ${className}`}>
      <div className="absolute top-0 right-0 m-4 p-2 rounded-full bg-opacity-20 z-0" style={{backgroundColor: iconColor.replace('text-', 'bg-').replace('-600', '-200')}}>
        <Icon className={`h-12 w-12 opacity-10 ${iconColor}`} />
      </div>
      <div className="flex items-center mb-2">
        <div className={`p-3 rounded-full ${iconColor.replace('text-', 'bg-').replace('-600', '-100')} dark:${iconColor.replace('text-', 'bg-').replace('-600', '-900')} z-10`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate mb-1 z-10">{title}</h3>
      <p className="text-4xl font-bold text-gray-800 dark:text-gray-100 z-10">
        {valueFormatted}
        {unit && <span className="text-lg font-medium text-gray-500 dark:text-gray-400 ml-1">{unit}</span>}
      </p>
    </div>
  );
};

// Reusable ChartCard Component
interface ChartCardProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}
const ChartCard: React.FC<ChartCardProps> = ({ title, icon: Icon, children, className }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-xl transition-colors duration-300 ${className}`}>
    <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center">
        <Icon className="h-6 w-6 text-blue-600 mr-3" />
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">{title}</h3>
      </div>
    </div>
    <div className="p-6">
      {children}
    </div>
  </div>
);
