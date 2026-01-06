
import React, { useState, useEffect } from 'react';
import {  Routes, Route, Link, useNavigate, useLocation, NavLink, BrowserRouter } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, QrCode, LogOut, LogIn, Menu, X, Plus, Info, Home as HomeIcon, Scan } from 'lucide-react';
import { storageService } from './services/storageService';
import { Admin } from './types';

// Admin Pages
import AdminLogin from './pages/Admin/Login';
import Dashboard from './pages/Admin/Dashboard';
import EventManagement from './pages/Admin/EventManagement';
import ParticipantList from './pages/Admin/ParticipantList';
import Scanner from './pages/Admin/Scanner';

// Public Pages
import Home from './pages/Public/Home';
import EventDetails from './pages/Public/EventDetails';
import Register from './pages/Public/Register';
import Success from './pages/Public/Success';

const useAdmin = () => {
  const [admin, setAdmin] = useState<Admin | null>(storageService.getAdminSession());
  const navigate = useNavigate();

  const handleLogout = () => {
    storageService.clearAdminSession();
    setAdmin(null);
    navigate('/');
  };

  const handleLogin = (adminData: Admin) => {
    setAdmin(adminData);
  };

  return { admin, handleLogin, handleLogout };
};

const Navbar = ({ admin, onLogout }: { admin: Admin | null, onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">E</div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">EventTrack Pro</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-4">
            {admin?.isAuthenticated ? (
              <>
                <NavLink to="/admin/dashboard" className={({isActive}) => `px-3 py-2 text-sm font-medium flex items-center gap-2 transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}>
                  <LayoutDashboard size={18} /> Dashboard
                </NavLink>
                <NavLink to="/admin/events" className={({isActive}) => `px-3 py-2 text-sm font-medium flex items-center gap-2 transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'}`}>
                  <Calendar size={18} /> Events
                </NavLink>
                <Link to="/admin/scanner" className="bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95">
                  <QrCode size={18} /> Scan Attendance
                </Link>
                <button onClick={onLogout} className="text-slate-600 hover:text-red-600 px-3 py-2 text-sm font-medium flex items-center gap-2 transition-colors">
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <Link to="/admin/login" className="text-slate-600 hover:text-indigo-600 px-3 py-2 text-sm font-medium flex items-center gap-2">
                <LogIn size={18} /> Admin Panel
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 p-2 rounded-xl hover:bg-slate-50 transition-colors">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white border-t px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top duration-300">
          {admin?.isAuthenticated ? (
            <>
              <div className="py-2 px-3 mb-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Admin Control</p>
              </div>
              <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-base font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                <LayoutDashboard size={20} /> Dashboard
              </Link>
              <Link to="/admin/events" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-base font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                <Calendar size={20} /> Event Management
              </Link>
              <Link to="/admin/scanner" className="flex items-center gap-3 px-4 py-4 rounded-2xl text-base font-bold text-white bg-indigo-600 shadow-lg shadow-indigo-100 active:scale-[0.98] transition-all">
                <QrCode size={20} /> Scan Attendance
              </Link>
              <div className="pt-4 mt-4 border-t border-slate-100">
                <button onClick={onLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-base font-semibold text-red-600 hover:bg-red-50 transition-all">
                  <LogOut size={20} /> Sign Out
                </button>
              </div>
            </>
          ) : (
            <Link to="/admin/login" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-base font-semibold text-slate-700 hover:bg-indigo-50 transition-all">
              <LogIn size={20} /> Admin Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

const AdminBottomNav = () => {
  const location = useLocation();
  
  return (
    <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm">
      <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-[2rem] p-2 flex items-center justify-between shadow-2xl">
        <NavLink 
          to="/admin/dashboard" 
          className={({isActive}) => `flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all ${isActive ? 'text-indigo-400' : 'text-slate-400'}`}
        >
          <LayoutDashboard size={20} />
          <span className="text-[10px] font-bold mt-1">Status</span>
        </NavLink>
        
        <Link 
          to="/admin/scanner" 
          className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-500/40 -mt-8 border-4 border-slate-900 active:scale-90 transition-all"
        >
          <Scan size={28} />
        </Link>
        
        <NavLink 
          to="/admin/events" 
          className={({isActive}) => `flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all ${isActive ? 'text-indigo-400' : 'text-slate-400'}`}
        >
          <Calendar size={20} />
          <span className="text-[10px] font-bold mt-1">Events</span>
        </NavLink>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children, admin, onLogin }: { children?: React.ReactNode, admin: Admin | null, onLogin: (a: Admin) => void }) => {
  if (!admin?.isAuthenticated) {
    return <AdminLogin setAdmin={onLogin} />;
  }
  return <>{children}</>;
};

function AppRoutes() {
  const { admin, handleLogin, handleLogout } = useAdmin();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar admin={admin} onLogout={handleLogout} />
      
      <main className="flex-grow pb-24 md:pb-0">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route path="/register/:eventId" element={<Register />} />
          <Route path="/registration-success" element={<Success />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin setAdmin={handleLogin} />} />
          <Route 
            path="/admin/dashboard" 
            element={<ProtectedRoute admin={admin} onLogin={handleLogin}><Dashboard /></ProtectedRoute>} 
          />
          <Route 
            path="/admin/events" 
            element={<ProtectedRoute admin={admin} onLogin={handleLogin}><EventManagement /></ProtectedRoute>} 
          />
          <Route 
            path="/admin/events/participants" 
            element={<ProtectedRoute admin={admin} onLogin={handleLogin}><ParticipantList /></ProtectedRoute>} 
          />
          <Route 
            path="/admin/scanner" 
            element={<ProtectedRoute admin={admin} onLogin={handleLogin}><Scanner /></ProtectedRoute>} 
          />
          
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {/* Admin Quick Access for Mobile */}
      {admin?.isAuthenticated && <AdminBottomNav />}

      <footer className="bg-white border-t py-10 text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center text-slate-500 font-bold text-[10px]">E</div>
              <span className="font-bold text-slate-900">EventTrack Pro</span>
            </div>
            <p>© {new Date().getFullYear()} All rights reserved.</p>
            <div className="flex gap-6">
              <span className="hover:text-indigo-600 cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-indigo-600 cursor-pointer transition-colors">Privacy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
