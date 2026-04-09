import { FC, useState, useEffect, useRef } from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux'
import { logout } from '@/store/slices/authSlice'
import { setNotifications } from '@/store/slices/notificationSlice'
import { notificationService } from '@/services'
import { showToast } from '@/components/common/UI'
import { markAsRead, markAllAsRead as markAllAsReadAction } from '@/store/slices/notificationSlice'
import { Menu, X, LogOut, Home, Pill, Package, FileText, User, Bell } from 'lucide-react'

const Layout: FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector(state => state.auth)
  const { unreadCount, notifications } = useAppSelector(state => state.notification)
  const [showNotifications, setShowNotifications] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const lastNotificationIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!user) return

    // Request browser notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    const fetchNotifications = async () => {
      try {
        const data = await notificationService.getNotifications()
        dispatch(setNotifications(data))
        
        const unreadNotifs = data.filter((n: any) => !n.isRead)
        if (unreadNotifs.length > 0) {
          const latest = unreadNotifs[0] // Sorted desc by Date
          // If this is a new notification and created within the last 5 minutes
          if (lastNotificationIdRef.current !== latest.id) {
            lastNotificationIdRef.current = latest.id
            const createdAt = new Date(latest.createdAt).getTime()
            const now = new Date().getTime()
            if (now - createdAt < 300000) { // 5 minutes tolerance
              // In-app Toast
              showToast({ message: latest.message || 'You have a new notification!', type: 'info' })
              
              // Browser OS Notification
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(latest.title || 'MediAlarm', {
                  body: latest.message,
                  icon: '/vite.svg'
                })
              }
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err)
      }
    }

    // Initial fetch
    fetchNotifications()
    
    // Poll fast for alarm-like responsiveness (every 10 seconds)
    const intervalId = setInterval(fetchNotifications, 10000)
    return () => clearInterval(intervalId)
  }, [user, dispatch])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const navigationItems = [
    { label: 'Dashboard', path: '/', icon: Home },
    { label: 'Medicines', path: '/medicines', icon: Pill },
    { label: 'Stock Tracker', path: '/stock', icon: Package },
    { label: 'Reports', path: '/reports', icon: FileText },
    { label: 'Profile', path: '/profile', icon: User },
  ]

  return (
    <div className="flex h-screen bg-transparent text-slate-800 font-sans tracking-tight">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-white/40 backdrop-blur-3xl shadow-glass border-r border-white/60 transition-all duration-500 ease-out hidden md:flex flex-col z-20`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/40">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-blue-700 to-cyan-400 rounded-2xl shadow-neon flex items-center justify-center">
              <Pill className="text-white" size={26} strokeWidth={2.5} />
            </div>
            {sidebarOpen && <span className="font-extrabold text-slate-800 tracking-tight text-xl">MediAlarm</span>}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-3 mt-4">
          {navigationItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-4 px-4 py-3.5 rounded-2xl text-slate-600 hover:bg-white/60 hover:shadow-sm hover:text-blue-700 transition-all duration-300 font-semibold group"
            >
              <item.icon size={22} className="text-blue-500 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} />
              {sidebarOpen && <span className="tracking-wide">{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 mb-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-slate-600 hover:bg-red-500/10 hover:text-red-500 hover:shadow-sm transition-all duration-300 font-semibold group"
          >
            <LogOut size={22} className="text-red-400 group-hover:scale-110 transition-transform duration-300" strokeWidth={2} />
            {sidebarOpen && <span className="tracking-wide">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10 w-full">
        {/* Top Bar */}
        <div className="bg-white/30 backdrop-blur-2xl shadow-sm border-b border-white/50 px-8 py-5 flex items-center justify-between z-20 transition-all duration-300">
          <div className="flex items-center gap-5">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden text-slate-700 hover:bg-white/60 p-2.5 rounded-2xl transition-all hover:shadow-sm"
            >
              {sidebarOpen ? <X size={26} strokeWidth={2.5}/> : <Menu size={26} strokeWidth={2.5}/>}
            </button>
            <h1 className="text-3xl font-black tracking-tight text-black">Smart Health Assistant</h1>
          </div>

          <div className="flex items-center gap-6">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-3 text-slate-600 hover:bg-white/60 hover:shadow-sm rounded-2xl transition-all duration-300 bg-white/40 backdrop-blur-md"
              >
              <Bell size={22} strokeWidth={2}/>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-tr from-rose-500 to-red-400 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

              {/* Dropdown overlay */}
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <div className="absolute right-0 mt-3 w-80 bg-white/90 backdrop-blur-3xl border border-white/60 rounded-2xl shadow-xl z-50 overflow-hidden text-left">
                    <div className="p-4 border-b border-white/50 flex justify-between items-center bg-white/40">
                      <h3 className="font-bold text-gray-800">Notifications</h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={async () => {
                            await notificationService.markAllAsRead(user?.id || '');
                            dispatch(markAllAsReadAction());
                          }}
                          className="text-xs text-blue-600 font-semibold hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto p-2">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-gray-500 font-medium">No notifications</div>
                      ) : (
                        notifications.map((n: any) => (
                          <div 
                            key={n.id} 
                            onClick={async () => {
                              if (!n.isRead) {
                                await notificationService.markAsRead(n.id);
                                dispatch(markAsRead(n.id));
                              }
                            }}
                            className={`p-3 hover:bg-white/60 rounded-xl cursor-pointer transition-colors mb-1 ${!n.isRead ? 'bg-blue-50/50' : ''}`}
                          >
                            <div className="flex justify-between mb-1 gap-2">
                              <h4 className={`text-sm ${!n.isRead ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>{n.title}</h4>
                              <span className="text-[10px] text-gray-400 whitespace-nowrap">{new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-xs text-gray-600 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Info */}
            <div className="hidden sm:flex items-center gap-4 pl-6 border-l-2 border-slate-200/50">
              <div className="text-right">
                <p className="font-extrabold text-slate-700 tracking-tight">{user?.name}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{user?.email}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl shadow-neon flex items-center justify-center text-white font-black text-xl border-2 border-white/50">
                {user?.name.charAt(0)}
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6 md:p-10 scroll-smooth">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default Layout
