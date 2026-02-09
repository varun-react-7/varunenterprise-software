// ============================================
// Main Layout Component with Navigation
// ============================================

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUserRole, useLogout } from '../hooks/useAuth';
import { HomeIcon, UsersIcon, BoxIcon, MoneyIcon, FolderIcon, LogoutIcon, MenuIcon, XIcon } from './Icons';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: role } = useUserRole();
  const logout = useLogout();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logout.mutateAsync();
    navigate('/login');
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: HomeIcon },
    { path: '/customers', label: 'Customers', icon: UsersIcon },
    { path: '/sales', label: 'Sales', icon: BoxIcon },
    { path: '/products', label: 'Products', icon: BoxIcon },
    { path: '/categories', label: 'Categories', icon: FolderIcon },
  ];

  if (role === 'owner') {
    navItems.push({ path: '/expenses', label: 'Expenses', icon: MoneyIcon });
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Top Bar - Only visible on mobile */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-12 bg-orange-900 z-[50] flex items-center px-4 shadow-md">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-8 h-8 text-white hover:bg-orange-800 rounded flex items-center justify-center transition-colors"
          title="Toggle Menu"
        >
          {sidebarOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[45] lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar - Hardware & Tools Shop Theme */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-orange-900 text-white flex flex-col z-[50] transform transition-transform duration-300 ease-in-out lg:rounded-r-xl ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-orange-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                <span className="text-orange-900 font-bold text-lg">V</span>
              </div>
              <h1 className="text-xl font-bold">Varun Enterprise</h1>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={closeSidebar}
              className="lg:hidden w-8 h-8 text-white hover:bg-orange-800 rounded flex items-center justify-center transition-colors"
              title="Close Menu"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-orange-200 mt-1">{role === 'owner' ? 'Owner' : 'Manager'}</p>
        </div>

        {/* Company Selector */}
        {/* <div className="p-4 border-b border-orange-800">
          <button className="w-full bg-orange-700 hover:bg-orange-600 rounded-lg px-4 py-3 flex items-center gap-3 transition-colors">
            <BuildingIcon className="w-5 h-5" />
            <span className="font-medium">Varun Enterprise</span>
          </button>
        </div> */}

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto scrollbar-hide">
          <h2 className="text-xs font-semibold text-orange-300 uppercase tracking-wider mb-3 px-2">
            Navigation
          </h2>
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-orange-700 text-white'
                      : 'text-orange-200 hover:bg-orange-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Logout Button at Bottom */}
        <div className="p-4 border-t border-orange-800">
          <button
            onClick={handleLogout}
            className="w-full relative overflow-hidden flex items-center gap-3 px-3 py-2.5 rounded-lg text-orange-200 hover:bg-orange-800 hover:text-white transition-all duration-300 cursor-pointer animate-pulse-subtle group"
            title="Logout"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            {/* Icon with continuous animation */}
            <LogoutIcon className="w-5 h-5 animate-logout-icon transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-110 relative z-10" />
            <span className="font-medium relative z-10">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 mt-12 lg:mt-0 bg-white min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
}

