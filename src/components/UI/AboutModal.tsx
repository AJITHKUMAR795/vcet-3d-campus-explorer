'use client';

import React from 'react';
import { X, CheckCircle2, ShieldCheck, MapPin, Globe, ExternalLink, Database } from 'lucide-react';
import campusData from '@/data/campus.json';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">
                Official Digital Twin
              </span>
              <span className="text-xs text-slate-400">v1.0.0</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Velalar College of Engineering and Technology
            </h2>
            <p className="text-xs text-slate-400">
              Thindal, Erode, Tamil Nadu 638012, India
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-4 text-xs text-slate-300 leading-relaxed">
          <div>
            <h3 className="text-sm font-semibold text-white mb-1.5">
              About VCET 3D Campus Explorer
            </h3>
            <p>
              This application is an interactive, browser-based 3D digital twin of the Velalar College of Engineering and Technology (VCET) campus. Engineered with Next.js, Three.js, React Three Fiber, and A* graph pathfinding, it enables prospective students, parents, faculty, and recruiters to explore the campus, search departments and facilities, and calculate walking routes.
            </p>
          </div>

          {/* Institutional Highlights */}
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Institutional Statistics
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400">Campus Area:</span>{' '}
                <strong className="text-white">25 Acres</strong>
              </div>
              <div>
                <span className="text-slate-400">Accreditation:</span>{' '}
                <strong className="text-emerald-400">NAAC 'A+' Grade</strong>
              </div>
              <div>
                <span className="text-slate-400">UG Programs:</span>{' '}
                <strong className="text-white">10 Departments</strong>
              </div>
              <div>
                <span className="text-slate-400">PG Programs:</span>{' '}
                <strong className="text-white">5 Specializations</strong>
              </div>
            </div>
          </div>

          {/* Geographical & Modeling Verification */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-1.5">
              Geographical Data & Verification Policy
            </h3>
            <p>
              Campus footprints, road networks, and relative orientations have been calibrated using high-resolution satellite imagery (scale bar: 1 px ≈ 0.708 m) and OpenStreetMap GIS nodes:
            </p>
            <ul className="mt-2 space-y-1.5 list-disc list-inside text-slate-400">
              <li>
                <strong className="text-emerald-300">Verified:</strong> Square Block, L-Block, VCET Canteen, Workshops, Auditorium, Sports Grounds, and the northern VCET Girls Hostel.
              </li>
              <li>
                <strong className="text-sky-300">Campus Boundaries:</strong> Vellalar Educational Trust educational institutions including VCET and VET Institute of Arts & Science are represented, with neighboring context (Vellalar College for Women and Bharathi Vidya Bhavan School) rendered as simplified footprints.
              </li>
              <li>
                <strong className="text-amber-300">Girls Hostel Road:</strong> Mapped along the verified internal north campus access spine road.
              </li>
            </ul>
          </div>

          {/* Attribution */}
          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400">
            <div className="flex items-center gap-1 mb-1">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              <span>Official Website: </span>
              <a
                href="https://www.velalarengg.ac.in/"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 underline hover:text-blue-300 inline-flex items-center gap-0.5 ml-1"
              >
                velalarengg.ac.in
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div>
              Map and spatial references derived with OpenStreetMap attribution under ODbL license.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
