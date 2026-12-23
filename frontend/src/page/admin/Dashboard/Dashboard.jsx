import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  ShoppingBag,
  Users,
  Clock,
} from "lucide-react";

import { getStatistics } from "@/service/AdminDashboardSerice";


const Dashboard = () => {

  const [statistics, setStatistices] = useState({
  total_order: 0,
  total_customers: 0,
  pending_orders: 0,
  revenue: []
});

const [loading, setLoading] = useState(true);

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

const usdRevenue = statistics.revenue.find(
  (item) => item.currency === "usd"
)?.total || 0;
  return (
    <div>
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
            
            <p className="text-xs text-gray-400 mt-2">Confirmed payments</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="flex justify-between">
              <p className="text-sm text-gray-500">Total Orders</p>
              <ShoppingBag className="text-gray-400" size={20} />
            </div>
            <h2 className="text-2xl font-bold mt-3">
              {loading ? "..." : `$${Number(usdRevenue).toFixed(2)}`}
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
            <h2 className="text-2xl font-bold mt-3"> {loading ? "..." : statistics.total_orders}</h2>
            <p className="text-xs text-gray-400 mt-2">Awaiting processing</p>
          </div>
        </div>

       
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-white rounded-xl border p-6 min-h-80">
            <h2 className="font-semibold text-gray-900">Revenue Overview</h2>
            <p className="text-sm text-gray-400 mt-1">
              Your store revenue performance
            </p>
            <div className="flex items-center justify-center h-56 text-gray-400 text-sm">
              Revenue chart will appear here
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 min-h-80">
            <h2 className="font-semibold text-gray-900">Order Status</h2>
            <div className="flex items-center justify-center h-56 text-gray-400 text-sm">
              Order chart will appear here
            </div>
          </div>
        </div>

        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border p-6 min-h-72">
            <h2 className="font-semibold text-gray-900">Payment Methods</h2>
            <div className="flex items-center justify-center h-52 text-gray-400 text-sm">
              Payment chart will appear here
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 min-h-72">
            <h2 className="font-semibold text-gray-900">
              Top Selling Products
            </h2>
            <div className="flex items-center justify-center h-52 text-gray-400 text-sm">
              Product chart will appear here
            </div>
          </div>
        </div>

       
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <div className="py-12 text-center text-sm text-gray-400">
            Recent orders will appear here
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
