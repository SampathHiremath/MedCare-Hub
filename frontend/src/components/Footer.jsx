import React from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Footer = () => {
  const { isAuthenticated, isDoctor, isPatient, isAdmin } = useAuth();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
            <Activity className="w-4 h-4" />
          </div>
          <span className="font-bold text-white">MedCare Hub</span>
        </div>

        <div className="flex items-center space-x-6 text-xs">
          {!isDoctor && (
            <Link to="/doctors" className="hover:text-teal-400">Doctors</Link>
          )}
          {isPatient && (
            <Link to="/patient/dashboard" className="hover:text-teal-400">My Appointments</Link>
          )}
          {isDoctor && (
            <Link to="/doctor/dashboard" className="hover:text-teal-400">Doctor Portal</Link>
          )}
          {isAdmin && (
            <Link to="/admin/dashboard" className="hover:text-teal-400">Admin Panel</Link>
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" className="hover:text-teal-400">Login</Link>
              <Link to="/register" className="hover:text-teal-400">Register</Link>
            </>
          )}
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} MedCare Hub — Serving Cities &amp; Villages Across India
        </p>
      </div>
    </footer>
  );
};
