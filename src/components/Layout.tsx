import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, Users, Home, Settings, LogOut, BarChart3, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  // Don't show layout on auth pages or landing page
  if (location.pathname.startsWith('/auth') || location.pathname === '/') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/dashboard" className="flex items-center space-x-3 group">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg group-hover:shadow-lg transition-shadow">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Quotemate AI
                </h1>
                <p className="text-xs text-slate-500 -mt-1">Let your customers talk. Let AI quote. Let you win.</p>
              </div>
            </Link>
            
            <div className="flex items-center space-x-4">
              {user && (
                <>
                  <div className="flex items-center space-x-2">
                    {user.role === 'customer' ? (
                      <>
                        <Link
                          to="/dashboard"
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                            location.pathname === '/dashboard'
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Home className="h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/services"
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                            location.pathname === '/services'
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Users className="h-4 w-4" />
                          <span>Services</span>
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/dashboard"
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                            location.pathname === '/dashboard'
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <BarChart3 className="h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/agency/setup"
                          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                            location.pathname === '/agency/setup'
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Settings className="h-4 w-4" />
                          <span>Settings</span>
                        </Link>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-3 border-l border-slate-200 pl-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};