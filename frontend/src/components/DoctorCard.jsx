import React from 'react';
import { Star, Clock, MapPin, DollarSign, Award, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DoctorCard = ({ doctor }) => {
  const avatar = doctor.user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.full_name)}&background=0d9488&color=fff&size=150`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 p-5 flex flex-col justify-between group">
      <div>
        {/* Top bar: Avatar & Info */}
        <div className="flex items-start space-x-4">
          <img
            src={avatar}
            alt={doctor.full_name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-100 shadow-xs group-hover:scale-105 transition-transform"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 bg-teal-50 rounded-full border border-teal-100">
                {doctor.specialty}
              </span>
              <div className="flex items-center space-x-1 text-amber-500 text-xs font-semibold">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{doctor.average_rating}</span>
                <span className="text-slate-400 font-normal">({doctor.total_reviews})</span>
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-900 mt-1 truncate group-hover:text-teal-700 transition-colors">
              {doctor.full_name}
            </h3>

            <p className="text-xs text-slate-500 mt-0.5 flex items-center truncate">
              <Award className="w-3.5 h-3.5 text-slate-400 mr-1 flex-shrink-0" />
              <span>{doctor.experience_years} years exp</span>
              {doctor.hospital_affiliation && (
                <>
                  <span className="mx-1.5">•</span>
                  <span className="truncate">{doctor.hospital_affiliation}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Bio excerpt */}
        {doctor.bio && (
          <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
            {doctor.bio}
          </p>
        )}

        {/* Meta details */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-500">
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

      {/* Bottom action */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Consultation</span>
          <span className="text-base font-bold text-slate-900">
            ${doctor.consultation_fee}
          </span>
        </div>

        <Link
          to={`/doctors/${doctor.id}`}
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition-all flex items-center space-x-1.5"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Book Slot</span>
        </Link>
      </div>
    </div>
  );
};
