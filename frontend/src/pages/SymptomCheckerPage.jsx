import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../api/client';
import { 
  Sparkles, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle, 
  HelpCircle, 
  ShieldCheck, 
  Activity, 
  Stethoscope 
} from 'lucide-react';

export const SymptomCheckerPage = () => {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const presets = [
    {
      title: "Cardiac Warning",
      text: "Chest pain radiating to my left arm, rapid heart palpitations, and mild dizziness",
      spec: "Cardiology"
    },
    {
      title: "Dermatology Flare",
      text: "Intense itchy red hives and blistering rash on both hands after gardening",
      spec: "Dermatology"
    },
    {
      title: "Neurology Episode",
      text: "Throbbing migraine headache behind my eyes, light sensitivity, and nausea for 3 days",
      spec: "Neurology"
    },
    {
      title: "Respiratory Distress",
      text: "Persistent hacking cough with wheezing and shortness of breath during night time",
      spec: "Pulmonology"
    },
    {
      title: "Gastrointestinal",
      text: "Severe burning stomach acid reflux, indigestion, and bloating after meals",
      spec: "Gastroenterology"
    },
    {
      title: "Pediatric Concern",
      text: "Toddler has a high fever with persistent irritability and dry cough",
      spec: "Pediatrics"
    }
  ];

  const handleAnalyze = async (textToUse) => {
    const text = textToUse || symptoms;
    if (!text.trim()) return;

    try {
      setLoading(true);
      const res = await aiApi.checkSymptoms(text);
      setResult(res.data);
    } catch (err) {
      alert("Failed to analyze symptoms. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-purple-300 animate-pulse" />
          <span>Clinical Natural Language Processing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          AI Symptom-to-Specialty Triage
        </h1>
        <p className="text-xs sm:text-sm text-purple-100 max-w-2xl leading-relaxed">
          Describe your symptoms in natural everyday language. Our triage engine identifies relevant clinical clusters, categorizes urgency level, and suggests the appropriate medical specialty.
        </p>
      </div>

      {/* Input & Presets */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
            Quick Interactive Prompts (Click to Test)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSymptoms(p.text);
                  handleAnalyze(p.text);
                }}
                className="p-3 text-left rounded-2xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all group"
              >
                <div className="text-xs font-bold text-slate-900 group-hover:text-purple-700">
                  {p.title}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  {p.text}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-800 block">
            Or type your symptoms directly:
          </label>
          <textarea
            rows="3"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g. Sharp pain in the left side of my chest that worsens when taking a deep breath..."
            className="w-full text-sm p-4 border border-slate-300 rounded-2xl focus:ring-2 focus:ring-purple-500 outline-none resize-none"
          />

          <button
            onClick={() => handleAnalyze()}
            disabled={loading || !symptoms.trim()}
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Evaluate Symptoms & Recommend Doctors</span>
              </>
            )}
          </button>
        </div>

        {/* Results Card */}
        {result && (
          <div className="pt-6 border-t border-slate-100 space-y-6 animate-fade-in">
            {/* Urgency Classification */}
            <div
              className={`p-5 rounded-2xl flex items-start space-x-3.5 ${
                result.urgency_level === 'EMERGENCY'
                  ? 'bg-red-50 border-2 border-red-200 text-red-950'
                  : result.urgency_level === 'URGENT'
                  ? 'bg-amber-50 border border-amber-200 text-amber-950'
                  : 'bg-teal-50 border border-teal-200 text-teal-950'
              }`}
            >
              <AlertTriangle className={`w-6 h-6 flex-shrink-0 mt-0.5 ${
                result.urgency_level === 'EMERGENCY'
                  ? 'text-red-600'
                  : result.urgency_level === 'URGENT'
                  ? 'text-amber-600'
                  : 'text-teal-600'
              }`} />
              <div>
                <h4 className="font-extrabold text-sm">{result.urgency_title}</h4>
                <p className="text-xs mt-1 leading-relaxed">{result.urgency_description}</p>
              </div>
            </div>

            {/* Specialty Recommendation */}
            <div className="bg-gradient-to-br from-slate-50 via-purple-50/20 to-teal-50/30 p-6 rounded-3xl border border-purple-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Primary Medical Match
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {result.primary_specialty}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    {result.confidence}% Match Confidence
                  </span>
                  <span>•</span>
                  <span>Detected Symptoms: {result.matched_symptoms.join(', ')}</span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/doctors?specialty=${encodeURIComponent(result.primary_specialty)}`)}
                className="px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl font-bold text-xs shadow-sm hover:shadow transition-all flex items-center space-x-2 whitespace-nowrap self-start md:self-center"
              >
                <span>Book {result.primary_specialty} Doctor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Questions to ask */}
            {result.suggested_questions?.length > 0 && (
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center text-xs font-bold text-slate-800">
                  <HelpCircle className="w-4 h-4 text-purple-600 mr-2" />
                  Recommended Questions to Ask Your Doctor During Consultation:
                </div>
                <ul className="space-y-2 text-xs text-slate-600 pl-6 list-disc">
                  {result.suggested_questions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Medical Disclaimer */}
            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-xs text-slate-500 leading-relaxed">
              <strong className="text-slate-700">Official Disclaimer: </strong>
              {result.disclaimer}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
