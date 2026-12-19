import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { doctorApi } from '../api/client';
import { DoctorCard } from '../components/DoctorCard';
import { Search, Stethoscope } from 'lucide-react';

export const DoctorsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentSpecialty = searchParams.get('specialty') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentOrdering = searchParams.get('ordering') || '';
  const [searchInput, setSearchInput] = useState(currentSearch);

  useEffect(() => {
    doctorApi.getSpecialties().then((res) => setSpecialties(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { approved: 'true' };
    if (currentSpecialty) params.specialty = currentSpecialty;
    if (currentSearch) params.search = currentSearch;
    if (currentOrdering) params.ordering = currentOrdering;

    doctorApi
      .getDoctors(params)
      .then((res) => setDoctors(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [currentSpecialty, currentSearch, currentOrdering]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput);
  };

  const handleClear = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Find a Doctor</h1>
        <p className="text-xs text-slate-500 mt-1">Browse approved doctors and choose a time slot</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search doctor name, specialty, city, or village..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-9 pr-20 py-2.5 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 px-3 py-1 bg-teal-600 text-white rounded-lg text-xs font-medium"
          >
            Search
          </button>
        </form>

        <select
          value={currentSpecialty}
          onChange={(e) => updateParam('specialty', e.target.value)}
          className="px-3 py-2.5 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="">All Specialties</option>
          {specialties.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={currentOrdering}
          onChange={(e) => updateParam('ordering', e.target.value)}
          className="px-3 py-2.5 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="">Sort: Newest</option>
          <option value="fee_asc">Fee: Low to High</option>
          <option value="fee_desc">Fee: High to Low</option>
          <option value="experience">Most Experienced</option>
        </select>
      </div>

      {(currentSpecialty || currentSearch || currentOrdering) && (
        <button onClick={handleClear} className="text-xs font-semibold text-red-600 hover:underline">
          Clear all filters
        </button>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Stethoscope className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No doctors found</p>
          <p className="text-xs text-slate-500">Try clearing your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
};
