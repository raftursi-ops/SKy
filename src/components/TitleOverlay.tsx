import React from 'react';

interface TitleOverlayProps {
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-8 md:p-14 pointer-events-none">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(125deg, rgba(10, 21, 38, 0.74) 0%, rgba(10, 21, 38, 0.25) 45%, rgba(10, 21, 38, 0.08) 100%)',
        }}
      />

      <div className="relative z-10 max-w-xl pt-4">
        <div className="flex items-center gap-3.5 mb-5">
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="41"
              height="41"
              rx="10"
              fill="#0F1F36"
              fillOpacity="0.9"
              stroke="#E2E8F0"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
            <path
              d="M8 31L18.5 14L24.5 23.5L29 17.5L36 31H8Z"
              fill="#F8FAFC"
            />
            <path
              d="M18.5 14L21.5 18.8L17.5 20.5L15 19.8L18.5 14Z"
              fill="#93C5FD"
            />
            <circle cx="31" cy="12" r="2.2" fill="#F59E0B" />
            <path
              d="M12 34.5L32 34.5"
              stroke="#DC2626"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-sm font-medium tracking-wide text-amber-300/95">
            Noël dans les Alpes · Monde ouvert
          </div>
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.02] text-balance">
          Val-Blanche
        </h1>

        <p className="mt-4 text-base md:text-lg text-slate-200/90 leading-relaxed max-w-md">
          Promenez-vous dans un village alpin illuminé pour Noël, visitez la chapelle et le Grand Hôtel, patinez sur le lac gelé et dévalez les pistes en ski, snowboard ou luge.
        </p>

        <div className="mt-8 pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-display font-bold text-base tracking-wide transition-colors cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
          >
            Explorer le village
          </button>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs md:text-sm text-slate-200/90 font-medium">
        <span>WASD / Flèches : Déplacement</span>
        <span aria-hidden="true" className="text-slate-400">·</span>
        <span>Souris / P : Caméra &amp; POV</span>
        <span aria-hidden="true" className="text-slate-400">·</span>
        <span>V : Marche / Skis / Snowboard / Patins / Luge</span>
        <span aria-hidden="true" className="text-slate-400">·</span>
        <span>N : Carte &amp; Quêtes</span>
        <span aria-hidden="true" className="text-slate-400">·</span>
        <span>E : Télécabine &amp; Télésiège</span>
        <span aria-hidden="true" className="text-slate-400">·</span>
        <span>Échap : Pause</span>
      </div>
    </div>
  );
};
