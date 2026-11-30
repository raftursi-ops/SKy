import React from 'react';
import {
  Award,
  CableCar,
  Film,
  Flame,
  Home,
  Map as MapIcon,
  Mountain,
  Play,
  SlidersHorizontal,
  Tent,
  TramFront,
  Users,
} from 'lucide-react';
import { SettingsTab } from './SettingsModal';

interface PauseModalProps {
  onResume: () => void;
  onOpenMap: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onTeleportSummit: () => void;
  onTeleportVillage: () => void;
  onTeleportLift: () => void;
  onTeleportChairlift: () => void;
  onTeleportTelepherique: () => void;
  onTeleportHighSummit: () => void;
  onTeleportCinema: () => void;
  onTeleportSledTrack: () => void;
  onTeleportOlympicLuge: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onOpenMap,
  onOpenSettings,
  onTeleportSummit,
  onTeleportVillage,
  onTeleportLift,
  onTeleportChairlift,
  onTeleportTelepherique,
  onTeleportHighSummit,
  onTeleportCinema,
  onTeleportSledTrack,
  onTeleportOlympicLuge,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/65">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#0e1b2e] border border-white/15 rounded-2xl p-6 text-slate-100 shadow-2xl">
        <h2 className="font-display text-2xl font-bold text-white">
          Pause · Val-Blanche
        </h2>
        <p className="text-sm text-slate-300 mt-1">
          Explorez le village de Noël, le cinéma, le campement à 2 890 m, patinez sur le lac ou dévalez la piste olympique.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onResume}
              className="flex-1 py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Reprendre</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenMap();
              }}
              className="py-3 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-white font-display font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-amber-300" />
              <span>Carte</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenSettings('skin');
              }}
              className="py-3 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-white font-display font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-sky-300" />
              <span>Réglage</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenSettings('achievements');
              }}
              className="py-2.5 px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-xs font-semibold text-emerald-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5 text-emerald-300" />
              <span>Succès &amp; Trophées</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenSettings('account');
              }}
              className="py-2.5 px-2.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/30 text-xs font-semibold text-violet-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-violet-300" />
              <span>Compte &amp; Multi</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onTeleportVillage();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5 text-amber-300" />
              <span>Village</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportCinema();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-semibold text-rose-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5 text-rose-300" />
              <span>Cinéma</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportLift();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CableCar className="w-3.5 h-3.5 text-rose-300" />
              <span>Télécabine (Nord)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportChairlift();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <TramFront className="w-3.5 h-3.5 text-sky-300" />
              <span>Télésiège (Sud)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportSummit();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mountain className="w-3.5 h-3.5 text-cyan-200" />
              <span>Glacier 2 480m</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportTelepherique();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-xs font-semibold text-amber-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CableCar className="w-3.5 h-3.5 text-amber-300" />
              <span>Téléphérique</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportHighSummit();
                onResume();
              }}
              className="col-span-2 py-2 px-2.5 rounded-lg bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/40 text-xs font-semibold text-amber-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Tent className="w-3.5 h-3.5 text-amber-300" />
              <span>Campement Aiguille Blanche (2 890 m)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportSledTrack();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/35 text-xs font-semibold text-orange-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-orange-300" />
              <span>Luge Piste Bleue</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTeleportOlympicLuge();
                onResume();
              }}
              className="py-2 px-2.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-xs font-semibold text-cyan-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-cyan-300" />
              <span>Luge Olympique</span>
            </button>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs text-slate-300">
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Déplacement / Glisse</span>
            <span className="font-medium text-slate-100">WASD ou Flèches</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Marche / Skis / Snow / Patins / Luge / Fat Bike</span>
            <span className="font-medium text-slate-100">V</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Plan du domaine &amp; Quêtes</span>
            <span className="font-medium text-slate-100">N</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Parler à un habitant (PNJ)</span>
            <span className="font-medium text-slate-100">F</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Portes, armoires, lits, cinéma &amp; remontées</span>
            <span className="font-medium text-slate-100">E</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Prendre une pose / Photo avec Arthur</span>
            <span className="font-medium text-slate-100">K</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Barre raccourcis (Complet / Compact / Masqué)</span>
            <span className="font-medium text-slate-100">H</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Caméra &amp; POV 1ère personne</span>
            <span className="font-medium text-slate-100">Souris / P (Recentrer : C)</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Sauter / Figures en l’air (Flips &amp; Spins)</span>
            <span className="font-medium text-slate-100">Espace · WASD en vol</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-400">Grab aérien / Figures au sol, patins &amp; vélo</span>
            <span className="font-medium text-slate-100">R ou Maj</span>
          </div>
        </div>
      </div>
    </div>
  );
};

