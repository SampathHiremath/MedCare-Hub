import React, { useState } from 'react';
import { Calendar, Download, ExternalLink, X, Check } from 'lucide-react';
import { appointmentApi } from '../api/client';

export const CalendarExportModal = ({ isOpen, onClose, appointment }) => {
  const [googleLoading, setGoogleLoading] = useState(false);

  if (!isOpen || !appointment) return null;

  const handleGoogleCalendar = async () => {
    try {
      setGoogleLoading(true);
      const res = await appointmentApi.getGoogleCalendarUrl(appointment.id);
      if (res.data?.url) {
        window.open(res.data.url, '_blank', 'noopener,noreferrer');
      }
    } catch (e) {
      alert("Failed to generate Google Calendar link");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleDownloadIcs = () => {
    const url = appointmentApi.downloadIcsUrl(appointment.id);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `appointment_${appointment.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-slate-800 text-sm">Add to Calendar</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <p className="font-semibold text-slate-700">{appointment.doctor_name}</p>
            <p>{appointment.doctor_specialty}</p>
            <p className="mt-1 font-mono text-teal-700">{appointment.date} @ {appointment.start_time}</p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={handleGoogleCalendar}
              disabled={googleLoading}
              className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:border-teal-500 hover:bg-teal-50/50 rounded-xl text-slate-700 font-medium text-xs flex items-center justify-between transition-all"
            >
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                Google Calendar
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={handleDownloadIcs}
              className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium text-xs flex items-center justify-between shadow-sm transition-all"
            >
              <span className="flex items-center">
                <Download className="w-4 h-4 mr-2" />
                Download .ICS File (Apple / Outlook)
              </span>
              <Calendar className="w-3.5 h-3.5 text-teal-200" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
