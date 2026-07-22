import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../admin/AdminLayout'

export default function AdminDashboard() {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (!token) {
      navigate('/admin', { replace: true })
      return
    }

    // Basic JWT expiry check (decode payload without verification)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('admin_token')
        navigate('/admin', { replace: true })
      }
    } catch {
      localStorage.removeItem('admin_token')
      navigate('/admin', { replace: true })
    }
  }, [navigate])

  return <AdminLayout />
}
