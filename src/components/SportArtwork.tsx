import { useState } from 'react';
import { SportProgram } from '../data/sports';

interface SportArtworkProps {
  sport: SportProgram;
  className?: string;
}

function CourtDiagram({ sportId }: { sportId: SportProgram['id'] }) {
  if (sportId === 'cricket') {
    return (
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        aria-hidden="true"
        fill="none"
      >
        <rect width="320" height="240" fill="#183623" />
        <ellipse cx="160" cy="120" rx="136" ry="96" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.5" />
        <ellipse cx="160" cy="120" rx="82" ry="56" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="5 5" />
        <rect x="145" y="70" width="30" height="100" fill="#C2A375" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="138" y1="84" x2="182" y2="84" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
        <line x1="138" y1="156" x2="182" y2="156" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="154" cy="84" r="1.5" fill="#FFFFFF" />
        <circle cx="160" cy="84" r="1.5" fill="#FFFFFF" />
        <circle cx="166" cy="84" r="1.5" fill="#FFFFFF" />
        <circle cx="154" cy="156" r="1.5" fill="#FFFFFF" />
        <circle cx="160" cy="156" r="1.5" fill="#FFFFFF" />
        <circle cx="166" cy="156" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (sportId === 'swimming') {
    return (
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        aria-hidden="true"
        fill="none"
      >
        <rect width="320" height="240" fill="#0F3E4E" />
        {[38, 80, 122, 164, 206].map((y) => (
          <g key={y}>
            <line x1="0" y1={y} x2="320" y2={y} stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="8 6" />
          </g>
        ))}
        {[59, 101, 143, 185].map((y) => (
          <g key={y}>
            <line x1="28" y1={y} x2="292" y2={y} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2.5" />
            <line x1="28" y1={y - 10} x2="28" y2={y + 10} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2.5" />
            <line x1="292" y1={y - 10} x2="292" y2={y + 10} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2.5" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-full"
      aria-hidden="true"
      fill="none"
    >
      <rect width="320" height="240" fill="#232B3A" />
      <rect x="24" y="24" width="272" height="192" stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="1.5" />
      <line x1="56" y1="24" x2="56" y2="216" stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="1.5" />
      <line x1="264" y1="24" x2="264" y2="216" stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="1.5" />
      <line x1="160" y1="24" x2="160" y2="216" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
      <line x1="112" y1="24" x2="112" y2="216" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="6 6" />
      <line x1="208" y1="24" x2="208" y2="216" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="6 6" />
      <line x1="24" y1="62" x2="296" y2="62" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />
      <line x1="24" y1="178" x2="296" y2="178" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />
      <line x1="50" y1="108" x2="62" y2="108" stroke="#D9480F" strokeWidth="2.5" />
      <line x1="50" y1="132" x2="62" y2="132" stroke="#D9480F" strokeWidth="2.5" />
      <line x1="258" y1="108" x2="270" y2="108" stroke="#D9480F" strokeWidth="2.5" />
      <line x1="258" y1="132" x2="270" y2="132" stroke="#D9480F" strokeWidth="2.5" />
    </svg>
  );
}

export function SportArtwork({ sport, className = '' }: SportArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (sport.imagePath && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-200 ${className}`}>
        <img
          src={sport.imagePath}
          alt={`${sport.name} athletic conditioning training`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <CourtDiagram sportId={sport.id} />
      <div
        className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
