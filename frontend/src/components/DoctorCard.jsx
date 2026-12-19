import React from 'react';
import { Clock, MapPin, Award, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DoctorCard = ({ doctor }) => {
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    doctor.full_name
  )}&background=0d9488&color=fff&size=150`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start space-x-4">
          <img
            src={avatar}
            alt={doctor.full_name}
            className="w-14 h-14 rounded-xl object-cover border border-teal-100"
          />
          <div className="flex-1 min-w-0">
            <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 bg-teal-50 rounded-full border border-teal-100">
              {doctor.specialty}
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1 truncate">
              {doctor.full_name}
            </h3>
            <p className="text-xs text-slate-500 flex items-center mt-0.5">
              <Award className="w-3.5 h-3.5 mr-1 text-slate-400" />
              {doctor.experience_years} years experience
            </p>
          </div>
        </div>

        {doctor.bio && (
          <p className="text-xs text-slate-600 mt-3 line-clamp-2">{doctor.bio}</p>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center">
            <Clock className="w-3.5 h-3.5 text-teal-600 mr-1.5" />
            <span>{doctor.slot_duration_minutes} min slots</span>
          </div>
          {doctor.clinic_address && (
            <div className="flex items-center truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
              <span className="truncate">{doctor.clinic_address}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">Consultation Fee</span>
          <span className="text-base font-bold text-slate-900">₹{doctor.consultation_fee}</span>
        </div>

        <Link
          to={`/doctors/${doctor.id}`}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Book Slot</span>
        </Link>
      </div>
    </div>
  );
};
