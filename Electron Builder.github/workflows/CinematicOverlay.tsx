import React from 'react';
import { SkipForward } from 'lucide-react';

interface CinematicOverlayProps {
  caption: string;
  onSkip: () => void;
}

export const CinematicOverlay: React.FC<CinematicOverlayProps> = ({ caption, onSkip }) => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between">
      {/* Subtle letterbox bars */}
      <div className="h-12 md:h-16 bg-slate-950/90 border-b border-white/10 flex items-center justify-between px-6">
        <div className="text-xs font-medium tracking-wider uppercase text-amber-300/90">
          Survol de Val-Blanche · Noël dans les Alpes
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="pointer-events-auto px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Passer l’intro (Espace)</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="px-6 pb-8 md:pb-12 pt-4 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent flex flex-col items-center text-center">
        <p className="font-display text-lg md:text-2xl font-bold text-white max-w-2xl leading-snug">
          {caption || 'Bienvenue à Val-Blanche · Noël dans les Alpes'}
        </p>
      </div>
    </div>
  );
};
