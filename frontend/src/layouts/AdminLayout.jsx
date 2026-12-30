import React, { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import AdminSideBar from '../components/admin-components/AdminSideBar'
import AdminNavbar from '../components/admin-components/AdminNavbar'
import { useAuth } from '../feature/context/AuthContext'
import AdminNotificationProvider from '@/feature/context/AdminNotificationContext'
const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const { adminToken, adminUser } = useAuth()
  const role = String(adminUser?.role ?? '').toLowerCase()

  const ADMIN_ROLES = ['super_admin', 'admin', 'staff'];


  if (!adminToken) {
    
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (!ADMIN_ROLES.includes(role)) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <AdminNotificationProvider>
    <div className='flex min-h-dvh bg-gray-50 font-sans'>

      <AdminSideBar isOpen={isOpen} setIsOpen={setIsOpen} />

      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-label="Close admin navigation"
        />
      )}

      <div className='flex min-w-0 flex-1 flex-col lg:ml-64'>
        <AdminNavbar isOpen={isOpen} setIsOpen={setIsOpen} />

        <main className='flex-1 p-4 lg:p-6'>
          <Outlet />
        </main>
      </div>
    </div>
    </AdminNotificationProvider>
  )
}

export default AdminLayout

