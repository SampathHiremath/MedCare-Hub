import React from 'react';
import { Activity, Shield, Clock, Heart, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Med<span className="text-teal-400">Care</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Enterprise medical appointment booking system with concurrency-safe slot allocation, automated reminders, and AI-assisted clinical triage.
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-500">
              <span className="inline-flex items-center text-teal-400 font-medium">
                <Shield className="w-3.5 h-3.5 mr-1" /> Concurrency Safe
              </span>
              <span>•</span>
              <span className="inline-flex items-center text-teal-400 font-medium">
                <Clock className="w-3.5 h-3.5 mr-1" /> Automated Reminders
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Patient Portal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/doctors" className="hover:text-teal-400 transition-colors">
                  Find Verified Doctors
                </Link>
              </li>
              <li>
                <Link to="/symptom-checker" className="hover:text-teal-400 transition-colors">
                  AI Symptom Checker
                </Link>
              </li>
              <li>
                <Link to="/patient/dashboard" className="hover:text-teal-400 transition-colors">
                  Manage Appointments
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  Patient Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Doctors & Practitioners */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">For Practitioners</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  Join as Doctor
                </Link>
              </li>
              <li>
                <Link to="/doctor/dashboard" className="hover:text-teal-400 transition-colors">
                  Doctor Schedule Manager
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">
                  Telehealth Portal
                </Link>
              </li>
              <li>
                <span className="text-xs text-slate-500 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                  Admin Verification Required
                </span>
              </li>
            </ul>
          </div>

          {/* Architecture / Disclaimer */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Portfolio Highlights</h4>
            <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/60 text-xs text-slate-400 space-y-2">
              <p>
                <strong className="text-teal-400">Stack:</strong> Django 6 + DRF, React 18, PostgreSQL/SQLite, Celery + Redis, Docker.
              </p>
              <p>
                <strong className="text-teal-400">Security:</strong> JWT Auth, row-level DB locks (`select_for_update`), RFC 5545 calendar export.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} MedCare Full-Stack System. Dummy patient data utilized for demonstration.</p>
          <p className="mt-2 sm:mt-0 flex items-center">
            Built with <Heart className="w-3.5 h-3.5 text-red-500 mx-1" /> for Python Full Stack Portfolio
          </p>
        </div>
      </div>
    </footer>
  );
};
