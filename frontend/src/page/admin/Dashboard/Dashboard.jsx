import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  ShoppingBag,
  Users,
  Clock,
} from "lucide-react";

import { getPaymentMethods, getStatistics } from "@/service/AdminDashboardSerice";
import RevenueChart from "@/components/admin-components/Dashboard-components/RevenueChart";
import OrderStatus from "@/components/admin-components/Order-Components/OrderStatus";
import PaymentMethodChart from "@/components/admin-components/Dashboard-components/PaymentMethodChart";
import TopSellingProducts from "@/components/admin-components/Dashboard-components/TopSellingProducts";
import RecentOrder from "@/components/admin-components/Dashboard-components/RecentOrder";
import { getRevenue } from "@/service/AdminDashboardSerice";
import { getOrderStatus } from "@/service/AdminDashboardSerice";
import { getTopProduct } from "@/service/AdminDashboardSerice";
import { getRecentOrder } from "@/service/AdminDashboardSerice";
import { useAdminNotifications } from "@/feature/context/AdminNotificationContext";

const Dashboard = () => {
  const { latestOrderEvent } = useAdminNotifications();

  const [statistics, setStatistices] = useState({
  total_order: 0,
  total_customers: 0,
  pending_orders: 0,
  revenue: []
});

const [loading, setLoading] = useState(true);

const [revenueData, setRevenue] = useState([]);



useEffect(() => {
  const fetchRevenue = async () => {

    try{

      const response = await getRevenue();

    if(response.status === "success") {

        setRevenue(response.data);

      }

    }catch(error){

      console.log(error)

    }
  }

  fetchRevenue();
}, []);


const [orderStatus, setOrderStatus] = useState([]);

useEffect(() => {

  const fetchOrderStatus = async () => {

    try {

      const response = await getOrderStatus();

    if(response.status === "success") {
      setOrderStatus(response.data)
    }
      
    } catch (error) {

      console.log(error)
      
    }
    
  }

  fetchOrderStatus();
}, [])
useEffect(() => {
  const fetchstatistics = async () => {

    try{

      const response = await getStatistics();

      if(response.status === "success") {
        setStatistices(response.data)
      }

    }catch(error) {

      console.error("Failed to fetch dashboard statistics:", error);

    } finally {
      setLoading(false);
    }
  } 

  fetchstatistics();
}, []);


const [paymentMethodData, setPaymentMethod] = useState([]);

useEffect(() =>{

  const fetchPayment = async () => {
    try {
      const response = await getPaymentMethods();

      if(response.status === "success") {
        setPaymentMethod(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch payment methods:", error);
    }
  }

  fetchPayment();
}, []);

const [topProduct, setTopProduct] = useState([]);

useEffect(() => {

  const fetchTopProduct = async () => {
    try {
      const response = await getTopProduct();

      if (response.status === "success") {
        setTopProduct(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch top products:", error);
    }
  }

  fetchTopProduct();
}, []);

const [recentOrder, setRecentOrder] = useState([]);

useEffect(() => {
  if (!latestOrderEvent) return;

  setStatistices((current) => ({
    ...current,
    total_orders: Number(current.total_orders ?? 0) + 1,
    pending_orders:
      String(latestOrderEvent.status).toLowerCase() === "pending"
        ? Number(current.pending_orders ?? 0) + 1
        : current.pending_orders,
  }));
}, [latestOrderEvent]);

useEffect(() => {

  const fetchRecentOrder = async () => {

    try {
      const response = await getRecentOrder();

      if (response.status === "success") {
        setRecentOrder(response.data);
      }
      
    } catch (error) {
      console.log("Failed to fetch recent order", error);
    }
 
  }

  fetchRecentOrder();
}, []);
const usdRevenue = statistics.revenue.find(
  (item) => String(item.currency).toLowerCase() === "usd"
)?.total || 0;
  return (
   
      <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

    
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <TrendingUp className="text-gray-400" size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {loading ? "..." : `$${Number(usdRevenue).toFixed(2)}`}
            </h2>
            <p className="text-xs text-gray-400 mt-2">Confirmed payments</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <p className="text-sm text-gray-500">Total Orders</p>
              <ShoppingBag className="text-gray-400" size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {loading ? "..." : statistics.total_orders ?? 0}
            </h2>
            <p className="text-xs text-gray-400 mt-2">All orders</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <p className="text-sm text-gray-500">Customers</p>
              <Users className="text-gray-400" size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {loading ?"..." : statistics.total_customers}
            </h2>
            <p className="text-xs text-gray-400 mt-2">Registered users</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <p className="text-sm text-gray-500">Pending Orders</p>
              <Clock className="text-gray-400" size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {loading ? "..." : statistics.pending_orders ?? 0}
            </h2>
            <p className="text-xs text-gray-400 mt-2">Awaiting processing</p>
          </div>
        </div>

       
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border p-6 min-h-80">

         
                 <RevenueChart data={revenueData} />
          </div>

          <div className="bg-white rounded-xl border p-6 min-h-80">
          
            <OrderStatus data={orderStatus} />
          </div>
        </div>

        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border p-6 min-h-72">
            <PaymentMethodChart data={paymentMethodData} />
          </div>

          <div className="bg-white rounded-xl border p-6 min-h-72">
            <TopSellingProducts data={topProduct} />
          </div>
        </div>

       
        <div className="w-full">
          <RecentOrder data={recentOrder} />
        </div>
      </div>
  );
};

export default Dashboard;
