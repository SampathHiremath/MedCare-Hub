import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, Calendar, ShieldCheck, LogOut, Stethoscope, Menu, X } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isDoctor, isAdmin, isPatient, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const homePath = isDoctor ? '/doctor/dashboard' : isAdmin ? '/admin/dashboard' : '/';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={homePath} className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-slate-900">
              Med<span className="text-teal-600">Care</span> Hub
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-2">
            {!isDoctor && (
              <Link
                to="/doctors"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-teal-600 hover:bg-slate-50 rounded-lg flex items-center space-x-1.5"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Find Doctors</span>
              </Link>
            )}

            {isAuthenticated && isPatient && (
              <Link
                to="/patient/dashboard"
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-teal-600 hover:bg-slate-50 rounded-lg flex items-center space-x-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>My Appointments</span>
              </Link>
            )}

            {isAuthenticated && isDoctor && (
              <Link
                to="/doctor/dashboard"
                className="px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg flex items-center space-x-1.5"
              >
                <Activity className="w-4 h-4" />
                <span>Doctor Portal</span>
              </Link>
            )}

            {isAuthenticated && isAdmin && (
              <Link
                to="/admin/dashboard"
                className="px-3 py-2 text-sm font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 flex items-center space-x-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel</span>
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-800">
                    {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-teal-600">{user?.role}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg">
                  Log in
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg">
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2">
          {!isDoctor && (
            <Link to="/doctors" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-slate-700">
              Find Doctors
            </Link>
          )}
          {isAuthenticated && isPatient && (
            <Link to="/patient/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-slate-700">
              My Appointments
            </Link>
          )}
          {isAuthenticated && isDoctor && (
            <Link to="/doctor/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-teal-700">
              Doctor Portal
            </Link>
          )}
          {isAuthenticated && isAdmin && (
            <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-amber-700">
              Admin Panel
            </Link>
          )}
          <div className="pt-2 border-t border-slate-100">
            {isAuthenticated ? (
              <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-sm font-medium text-red-600">
                Log out ({user?.username})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 text-sm border rounded-lg">
                  Log in
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 text-sm text-white bg-teal-600 rounded-lg">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
