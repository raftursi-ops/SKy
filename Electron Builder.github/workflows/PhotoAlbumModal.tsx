import React, { useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Home,
  Maximize2,
  Trash2,
  X,
} from 'lucide-react';
import { PoseId, SessionPhoto } from '../game/types';

interface PhotoAlbumModalProps {
  photos: SessionPhoto[];
  onDeletePhoto: (id: string) => void;
  onClose: () => void;
  onTeleportVillage?: () => void;
}

const POSE_LABELS: Record<PoseId, string> = {
  peace: 'Signe de Paix',
  ski_pro: 'Posture Skieur Pro',
  wave: 'Grand Salut',
  celebrate: 'Pose Victoire',
};

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const PhotoAlbumModal: React.FC<PhotoAlbumModalProps> = ({
  photos,
  onDeletePhoto,
  onClose,
  onTeleportVillage,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selectedPhoto =
    selectedIndex !== null && photos[selectedIndex] ? photos[selectedIndex] : null;

  const handleDelete = (id: string, idx: number) => {
    onDeletePhoto(id);
    if (selectedIndex !== null) {
      if (photos.length <= 1) {
        setSelectedIndex(null);
      } else if (idx <= selectedIndex) {
        setSelectedIndex(Math.max(0, selectedIndex - 1));
      }
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 md:p-6 bg-slate-950/80">
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#0e1b2e] border border-white/15 rounded-2xl shadow-2xl text-slate-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg md:text-xl font-bold text-white truncate">
                Clichés d’Arthur · Album de Session
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {photos.length}{' '}
                {photos.length > 1 ? 'photos capturées' : 'photo capturée'} · Approchez Arthur
                sur la Place de Noël et appuyez sur K
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l’album photo"
            className="w-9 h-9 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
          {photos.length === 0 ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 bg-[#091322] border border-white/10 rounded-xl">
              <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300 mb-3">
                <Camera className="w-7 h-7" />
              </div>
              <h3 className="font-display text-base font-bold text-white">
                Aucun cliché pris lors de cette session
              </h3>
              <p className="text-xs text-slate-300 max-w-md mt-1.5 leading-relaxed">
                Retrouvez Arthur, le photographe du village, près du Grand Sapin sur la Place de
                Noël et appuyez sur <strong className="text-amber-300">K</strong> (ou cliquez sur
                une pose) pour immortaliser votre séjour !
              </p>
              {onTeleportVillage && (
                <button
                  type="button"
                  onClick={() => {
                    onTeleportVillage();
                    onClose();
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-4 h-4" />
                  <span>Rejoindre la Place de Noël</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="bg-[#091322] border border-white/12 rounded-xl overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-video bg-slate-950 overflow-hidden">
                    <img
                      src={photo.dataUrl}
                      alt={`Cliché Val-Blanche · ${photo.locationName}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-label="Agrandir ce cliché"
                      className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/35 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                    >
                      <span className="px-3 py-1.5 rounded-lg bg-[#0d192b]/90 border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5">
                        <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                        <span>Agrandir</span>
                      </span>
                    </button>
                    {photo.poseId && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0d192b]/88 border border-amber-300/40 text-[10px] font-semibold text-amber-200">
                        {POSE_LABELS[photo.poseId]}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {photo.locationName}
                      </div>
                      <div className="text-[11px] font-mono-tabular text-slate-400">
                        {formatTime(photo.capturedAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={photo.dataUrl}
                        download={`val-blanche-${photo.id}.jpg`}
                        title="Télécharger en JPEG"
                        className="w-8 h-8 rounded-lg bg-white/8 hover:bg-sky-500/25 border border-white/10 flex items-center justify-center text-sky-200 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(photo.id, idx)}
                        title="Supprimer ce cliché"
                        className="w-8 h-8 rounded-lg bg-white/8 hover:bg-rose-500/25 border border-white/10 flex items-center justify-center text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Zoom */}
      {selectedPhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/92"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="w-full max-w-4xl bg-[#0e1b2e] border border-white/20 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video bg-black">
              <img
                src={selectedPhoto.dataUrl}
                alt={`Cliché agrandi · ${selectedPhoto.locationName}`}
                className="w-full h-full object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)
                    }
                    aria-label="Photo précédente"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0d192b]/90 border border-white/20 text-white flex items-center justify-center hover:bg-[#162742] cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
                    aria-label="Photo suivante"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0d192b]/90 border border-white/20 text-white flex items-center justify-center hover:bg-[#162742] cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Fermer l’agrandissement"
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#0d192b]/90 border border-white/20 text-white flex items-center justify-center hover:bg-[#162742] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-bold text-white">{selectedPhoto.locationName}</span>
                {selectedPhoto.poseId && (
                  <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/35 text-amber-200 font-semibold">
                    {POSE_LABELS[selectedPhoto.poseId]}
                  </span>
                )}
                <span className="font-mono-tabular text-slate-400">
                  {formatTime(selectedPhoto.capturedAt)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selectedPhoto.dataUrl}
                  download={`val-blanche-${selectedPhoto.id}.jpg`}
                  className="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleDelete(selectedPhoto.id, selectedIndex)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/35 text-rose-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
