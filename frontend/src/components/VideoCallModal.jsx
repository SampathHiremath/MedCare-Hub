import React, { useState } from 'react';
import { Video, ExternalLink, Copy, Check, X, ShieldAlert } from 'lucide-react';

export const VideoCallModal = ({ isOpen, onClose, meetingLink, appointment }) => {
  const [copied, setCopied] = useState(false);
  const [inFrame, setInFrame] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(meetingLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fade-in">
      <div className={`bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 w-full ${inFrame ? 'max-w-5xl h-[85vh] flex flex-col' : 'max-w-md'}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-teal-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Video className="w-4 h-4 text-teal-200" />
            </div>
            <div>
              <h3 className="text-base font-semibold">Telehealth Consultation Room</h3>
              <p className="text-xs text-teal-200">
                {appointment?.doctor_name ? `With ${appointment.doctor_name}` : 'Virtual Medical Room'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {inFrame ? (
          <div className="flex-1 w-full bg-slate-950 flex flex-col">
            <div className="bg-slate-900 px-4 py-2 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center text-teal-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-2"></span>
                Encrypted WebRTC Telehealth Stream Active
              </span>
              <button
                onClick={() => setInFrame(false)}
                className="hover:text-white underline text-[11px]"
              >
                Switch to Link View
              </button>
            </div>
            <iframe
              src={meetingLink}
              allow="camera; microphone; fullscreen; display-capture"
              className="flex-1 w-full h-full border-0"
              title="Jitsi Video Consultation"
            />
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Video className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-bold text-slate-800">Ready for Consultation?</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Connect directly with your clinician over secure high-definition video with end-to-end encryption.
              </p>
            </div>

            {/* Link box */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-between text-xs font-mono text-slate-700">
              <span className="truncate max-w-[240px]">{meetingLink}</span>
              <button
                onClick={handleCopy}
                className="ml-2 px-2.5 py-1.5 bg-white border border-slate-300 rounded-md hover:bg-slate-100 flex items-center space-x-1 font-sans text-xs font-medium text-slate-700 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Launch options */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setInFrame(true)}
                className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium text-xs shadow-sm hover:shadow transition-all flex items-center justify-center space-x-1.5"
              >
                <Video className="w-4 h-4" />
                <span>Launch in App</span>
              </button>

              <a
                href={meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-medium text-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open in New Tab</span>
              </a>
            </div>

            <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 flex items-start space-x-2.5 text-[11px] text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p>
                Please ensure your camera and microphone permissions are enabled in your browser prior to connecting.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
