import React from 'react'
import { useEffect } from 'react';
import echo from "../../service/echo/echo"
const Dashboard = () => {

  useEffect(() => {
    const channel = echo.private('admin.orders');

    channel.subscribed(() => {
        console.log('✅ Successfully subscribed to admin.orders');
    });

    channel.error((error) => {
        console.error('❌ Private channel authentication failed:', error);
    });

    return () => {
        echo.leave('admin.orders');
    };
}, []);

console.log(
    'Admin token exists:',
    Boolean(localStorage.getItem('admin_token'))
);
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard