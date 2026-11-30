import React, { useMemo } from 'react';
import {
  CableCar,
  CheckCircle2,
  Circle,
  Compass,
  Film,
  Flame,
  Home,
  Mountain,
  Tent,
  TramFront,
  X,
} from 'lucide-react';
import {
  CHAIRLIFT_BOTTOM,
  CHAIRLIFT_TOP,
  CINEMA_POS,
  COLLECTIBLES,
  getBluePisteX,
  getOlympicLugeSample,
  getPowderBowlX,
  getRedPisteX,
  getSouthPisteX,
  getUpperGlacierPisteX,
  GONDOLA_BOTTOM,
  GONDOLA_TOP,
  LANDMARKS,
  OLYMPIC_LUGE_FINISH,
  OLYMPIC_LUGE_START,
  PHOTOGRAPHER_POS,
  SLED_FINISH,
  SLED_START,
  SUMMIT_CAMP_POS,
  TELEPHERIQUE_BOTTOM,
  TELEPHERIQUE_TOP,
  VILLAGE_CENTER,
} from '../game/terrain';
import { GameHudSnapshot } from '../game/types';

interface ResortMapModalProps {
  hud: GameHudSnapshot;
  onClose: () => void;
  onTeleportVillage: () => void;
  onTeleportLift: () => void;
  onTeleportChairlift: () => void;
  onTeleportTelepherique: () => void;
  onTeleportHighSummit: () => void;
  onTeleportCinema: () => void;
  onTeleportSledTrack: () => void;
  onTeleportOlympicLuge: () => void;
  onTeleportSummit: () => void;
}

const WORLD_MIN_X = -320;
const WORLD_MAX_X = 320;
const WORLD_MIN_Z = -820;
const WORLD_MAX_Z = 795;
const SVG_W = WORLD_MAX_X - WORLD_MIN_X;
const SVG_H = WORLD_MAX_Z - WORLD_MIN_Z;

function toSvg(x: number, z: number): [number, number] {
  return [x - WORLD_MIN_X, z - WORLD_MIN_Z];
}

function buildPistePath(
  fn: (z: number) => number,
  startZ = -400,
  endZ = 190
): string {
  const pts: string[] = [];
  for (let z = startZ; z <= endZ; z += 20) {
    const [sx, sz] = toSvg(fn(z), z);
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sz.toFixed(1)}`);
  }
  return pts.join(' ');
}

function buildOlympicLugePath(): string {
  const pts: string[] = [];
  for (let i = 0; i <= 25; i++) {
    const t = i / 25;
    const s = getOlympicLugeSample(t);
    const [sx, sz] = toSvg(s.x, s.z);
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sz.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const ResortMapModal: React.FC<ResortMapModalProps> = ({
  hud,
  onClose,
  onTeleportVillage,
  onTeleportLift,
  onTeleportChairlift,
  onTeleportTelepherique,
  onTeleportHighSummit,
  onTeleportCinema,
  onTeleportSledTrack,
  onTeleportOlympicLuge,
  onTeleportSummit,
}) => {
  const collectedSet = useMemo(
    () => new Set(hud.collectedBadgeIds),
    [hud.collectedBadgeIds]
  );

  const bluePath = useMemo(() => buildPistePath(getBluePisteX), []);
  const redPath = useMemo(() => buildPistePath(getRedPisteX), []);
  const powderPath = useMemo(() => buildPistePath(getPowderBowlX), []);
  const southPath = useMemo(() => buildPistePath(getSouthPisteX, 435, 745), []);
  const upperGlacierPath = useMemo(
    () => buildPistePath(getUpperGlacierPisteX, -755, -415),
    []
  );
  const olympicLugePath = useMemo(() => buildOlympicLugePath(), []);

  const [px, pz] = toSvg(hud.playerX, hud.playerZ);
  const playerDeg = (-hud.compassAngleRad * 180) / Math.PI + 180;

  const [gbx, gbz] = toSvg(GONDOLA_BOTTOM.x, GONDOLA_BOTTOM.z);
  const [gtx, gtz] = toSvg(GONDOLA_TOP.x, GONDOLA_TOP.z);
  const [tbx, tbz] = toSvg(TELEPHERIQUE_BOTTOM.x, TELEPHERIQUE_BOTTOM.z);
  const [ttx, ttz] = toSvg(TELEPHERIQUE_TOP.x, TELEPHERIQUE_TOP.z);
  const [cbx, cbz] = toSvg(CHAIRLIFT_BOTTOM.x, CHAIRLIFT_BOTTOM.z);
  const [ctx, ctz] = toSvg(CHAIRLIFT_TOP.x, CHAIRLIFT_TOP.z);
  const [vx, vz] = toSvg(VILLAGE_CENTER.x, VILLAGE_CENTER.z);
  const [lx, lz] = toSvg(118, 325);
  const [renX, renZ] = toSvg(116, 382);
  const [chapX, chapZ] = toSvg(-56, 336);
  const [hotelX, hotelZ] = toSvg(36, 344);
  const [cinX, cinZ] = toSvg(CINEMA_POS.x, CINEMA_POS.z);
  const [artX, artZ] = toSvg(PHOTOGRAPHER_POS.x, PHOTOGRAPHER_POS.z);
  const [campX, campZ] = toSvg(SUMMIT_CAMP_POS.x, SUMMIT_CAMP_POS.z);
  const [ssx, ssz] = toSvg(SLED_START.x, SLED_START.z);
  const [sfx, sfz] = toSvg(SLED_FINISH.x, SLED_FINISH.z);
  const [osx, osz] = toSvg(OLYMPIC_LUGE_START.x, OLYMPIC_LUGE_START.z);
  const [ofx, ofz] = toSvg(OLYMPIC_LUGE_FINISH.x, OLYMPIC_LUGE_FINISH.z);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 md:p-6 bg-slate-950/75">
      <div className="w-full max-w-5xl max-h-[92vh] bg-[#0e1b2e] border border-white/15 rounded-2xl shadow-2xl text-slate-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-lg md:text-xl font-bold text-white leading-tight">
                Plan de Val-Blanche &amp; Quêtes de Noël
              </h2>
              <p className="text-xs text-slate-400">
                Cliquez sur un accès rapide pour vous téléporter · Touche N ou Échap pour fermer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la carte"
            className="w-9 h-9 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4 p-4 md:p-5 overflow-y-auto">
          {/* Interactive SVG Resort Map */}
          <div className="bg-[#091322] border border-white/10 rounded-xl p-3 flex flex-col items-center">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full max-h-[62vh] h-auto rounded-lg select-none"
              style={{ background: 'linear-gradient(180deg, #0f1e36 0%, #162e4d 55%, #0f1f36 100%)' }}
            >
              {/* Altitude contour hints */}
              <ellipse cx={SVG_W * 0.48} cy={100} rx={260} ry={85} fill="#1f3d66" opacity="0.5" />
              <ellipse cx={SVG_W * 0.5} cy={430} rx={265} ry={95} fill="#1b3559" opacity="0.45" />
              <ellipse cx={SVG_W * 0.5} cy={660} rx={265} ry={130} fill="#172d4c" opacity="0.35" />
              <ellipse cx={SVG_W * 0.5} cy={SVG_H - 125} rx={245} ry={95} fill="#1b3559" opacity="0.42" />

              {/* Piste Trails */}
              <path d={upperGlacierPath} fill="none" stroke="#60a5fa" strokeWidth="9" strokeLinecap="round" opacity="0.6" />
              <path d={bluePath} fill="none" stroke="#38bdf8" strokeWidth="9" strokeLinecap="round" opacity="0.6" />
              <path d={olympicLugePath} fill="none" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" opacity="0.82" />
              <circle cx={ssx} cy={ssz} r={7} fill="#ea580c" stroke="#fff" strokeWidth="1.5" />
              <circle cx={sfx} cy={sfz} r={6} fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              <text x={ssx - 8} y={ssz - 12} textAnchor="middle" fill="#fdba74" fontSize="13" fontWeight="700">
                Départ Luge
              </text>

              <circle cx={osx} cy={osz} r={7} fill="#06b6d4" stroke="#fff" strokeWidth="1.5" />
              <circle cx={ofx} cy={ofz} r={6} fill="#22d3ee" stroke="#fff" strokeWidth="1.5" />
              <text x={osx} y={osz - 12} textAnchor="middle" fill="#a5f3fc" fontSize="13" fontWeight="700">
                Luge Olymp.
              </text>

              <path d={redPath} fill="none" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" opacity="0.65" />
              <path d={southPath} fill="none" stroke="#38bdf8" strokeWidth="9" strokeLinecap="round" opacity="0.65" />
              <path
                d={powderPath}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="7"
                strokeDasharray="10 8"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Village Plaza & Street Grid */}
              <rect x={vx - 115} y={vz - 75} width={230} height={155} rx={22} fill="#1f324a" stroke="#475569" strokeWidth="2" />
              <line x1={vx - 105} y1={vz} x2={vx + 105} y2={vz} stroke="#94a3b8" strokeWidth="5" opacity="0.5" />
              <line x1={vx - 95} y1={vz - 60} x2={vx + 95} y2={vz - 60} stroke="#94a3b8" strokeWidth="4" opacity="0.45" />
              <line x1={vx - 95} y1={vz + 60} x2={vx + 95} y2={vz + 60} stroke="#94a3b8" strokeWidth="4" opacity="0.45" />
              <line x1={vx} y1={vz - 95} x2={vx} y2={vz + 85} stroke="#94a3b8" strokeWidth="6" opacity="0.55" />
              <circle cx={vx} cy={vz} r={24} fill="#334155" stroke="#fbbf24" strokeWidth="2" />

              {/* Arthur Photographer Marker */}
              <circle cx={artX} cy={artZ} r={5.5} fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />

              {/* Frozen Lake & Reindeer Paddock */}
              <ellipse cx={lx} cy={lz} rx={36} ry={27} fill="#38bdf8" fillOpacity="0.45" stroke="#bae6fd" strokeWidth="2" />
              <text x={lx} y={lz + 4} textAnchor="middle" fill="#e0f2fe" fontSize="13" fontWeight="700">
                Lac Gelé
              </text>
              <rect x={renX - 18} y={renZ - 12} width={36} height={24} rx={6} fill="#78350f" fillOpacity="0.55" stroke="#fbbf24" strokeWidth="1.5" />
              <text x={renX} y={renZ + 23} textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
                Enclos Rennes
              </text>

              {/* Chapel, Cinema & Grand Hotel */}
              <rect x={chapX - 8} y={chapZ - 8} width={16} height={16} rx={3} fill="#a78bfa" stroke="#fff" strokeWidth="1.5" />
              <text x={chapX} y={chapZ + 22} textAnchor="middle" fill="#ddd6fe" fontSize="12" fontWeight="600">
                Chapelle
              </text>
              <rect x={cinX - 9} y={cinZ - 8} width={18} height={16} rx={3} fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
              <text x={cinX - 8} y={cinZ - 14} textAnchor="middle" fill="#fecdd3" fontSize="12" fontWeight="700">
                Cinéma
              </text>
              <rect x={hotelX - 10} y={hotelZ - 8} width={20} height={16} rx={3} fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              <text x={hotelX} y={hotelZ + 22} textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="600">
                Grand Hôtel
              </text>

              {/* North Gondola Line */}
              <line x1={gbx} y1={gbz} x2={gtx} y2={gtz} stroke="#fb7185" strokeWidth="4.5" strokeDasharray="10 5" />
              <circle cx={gbx} cy={gbz} r={9} fill="#e11d48" stroke="#fff" strokeWidth="2" />
              <circle cx={gtx} cy={gtz} r={9} fill="#e11d48" stroke="#fff" strokeWidth="2" />
              <text x={gbx + 12} y={gbz + 4} fill="#fecdd3" fontSize="13" fontWeight="700">
                Télécabine (Nord)
              </text>
              <text x={gtx + 12} y={gtz + 4} fill="#fecdd3" fontSize="13" fontWeight="700">
                Glacier 2 480 m
              </text>

              {/* High Summit Téléphérique Line */}
              <line x1={tbx} y1={tbz} x2={ttx} y2={ttz} stroke="#fbbf24" strokeWidth="5" strokeDasharray="12 6" />
              <circle cx={tbx} cy={tbz} r={8.5} fill="#d97706" stroke="#fff" strokeWidth="2" />
              <circle cx={ttx} cy={ttz} r={10} fill="#f59e0b" stroke="#fff" strokeWidth="2" />
              <text x={tbx - 14} y={tbz + 4} textAnchor="end" fill="#fde68a" fontSize="13" fontWeight="700">
                Téléphérique
              </text>
              <text x={ttx + 14} y={ttz + 4} fill="#fef08a" fontSize="14" fontWeight="700">
                Aiguille Blanche 2 890 m
              </text>

              {/* Summit Camp */}
              <polygon points={`${campX},${campZ - 11} ${campX - 10},${campZ + 8} ${campX + 10},${campZ + 8}`} fill="#fb923c" stroke="#fff" strokeWidth="1.5" />
              <text x={campX - 12} y={campZ + 22} textAnchor="middle" fill="#fed7aa" fontSize="12" fontWeight="700">
                Campement
              </text>

              {/* Opposite South Chairlift Line */}
              <line x1={cbx} y1={cbz} x2={ctx} y2={ctz} stroke="#38bdf8" strokeWidth="4.5" strokeDasharray="10 5" />
              <circle cx={cbx} cy={cbz} r={9} fill="#0284c7" stroke="#fff" strokeWidth="2" />
              <circle cx={ctx} cy={ctz} r={9} fill="#0284c7" stroke="#fff" strokeWidth="2" />
              <text x={cbx + 12} y={cbz + 4} textAnchor="start" fill="#bae6fd" fontSize="13" fontWeight="700">
                Télésiège (Sud)
              </text>
              <text x={ctx + 12} y={ctz + 4} textAnchor="start" fill="#bae6fd" fontSize="13" fontWeight="700">
                Crête Mélèzes (Sud)
              </text>

              {/* Landmarks subtle labels */}
              {LANDMARKS.map((lm) => {
                const [mx, mz] = toSvg(lm.x, lm.z);
                return <circle key={lm.id} cx={mx} cy={mz} r={4} fill="#ffffff" opacity="0.35" />;
              })}

              {/* 15 Collectible Golden Badges */}
              {COLLECTIBLES.map((b) => {
                const [bx, bz] = toSvg(b.x, b.z);
                const got = collectedSet.has(b.id);
                return (
                  <circle
                    key={b.id}
                    cx={bx}
                    cy={bz}
                    r={got ? 5 : 4.5}
                    fill={got ? '#fbbf24' : '#0f172a'}
                    stroke="#fbbf24"
                    strokeWidth={got ? 1.5 : 2}
                    opacity={got ? 0.95 : 0.75}
                  />
                );
              })}

              {/* Active Quest Target Ring */}
              {hud.activeQuest && (() => {
                const [qx, qz] = toSvg(hud.activeQuest.targetX, hud.activeQuest.targetZ);
                return (
                  <g>
                    <circle cx={qx} cy={qz} r={17} fill="none" stroke="#34d399" strokeWidth="3" strokeDasharray="5 4" />
                    <circle cx={qx} cy={qz} r={6} fill="#34d399" />
                  </g>
                );
              })()}

              {/* Live Player Arrow */}
              <g transform={`translate(${px.toFixed(1)}, ${pz.toFixed(1)}) rotate(${playerDeg.toFixed(1)})`}>
                <circle cx={0} cy={0} r={11} fill="#10b981" fillOpacity="0.28" />
                <polygon points="0,-11 8,9 0,4 -8,9" fill="#34d399" stroke="#06281e" strokeWidth="2" />
              </g>
            </svg>

            {/* Map Legend */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded bg-sky-400 inline-block" /> Pistes &amp; Luge
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded bg-cyan-400 inline-block" /> Luge Olympique
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded bg-amber-400 inline-block" /> Téléphérique 2 890m
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Insignes ({hud.badgesCollected}/{hud.totalBadges})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Vous &amp; Quête
              </span>
            </div>
          </div>

          {/* Right Column: Fast Travel & Quests */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#091322] border border-white/10 rounded-xl p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Accès rapides (Téléportation)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTeleportVillage();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Village · Place</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportCinema();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-semibold text-rose-100 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Film className="w-4 h-4 text-rose-300 shrink-0" />
                  <span>Cinéma Flocon d’Or</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportLift();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CableCar className="w-4 h-4 text-rose-300 shrink-0" />
                  <span>Télécabine (Nord)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportChairlift();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <TramFront className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>Télésiège (Sud)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportSummit();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Mountain className="w-4 h-4 text-cyan-200 shrink-0" />
                  <span>Glacier (2 480 m)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportTelepherique();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-xs font-semibold text-amber-100 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CableCar className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Téléphérique</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportHighSummit();
                    onClose();
                  }}
                  className="col-span-2 px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-semibold text-amber-100 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Tent className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Campement Aiguille Blanche (2 890 m)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportSledTrack();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-orange-500/18 hover:bg-orange-500/30 border border-orange-400/35 text-xs font-semibold text-orange-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4 text-orange-300 shrink-0" />
                  <span>Luge Piste Bleue</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTeleportOlympicLuge();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-cyan-500/18 hover:bg-cyan-500/30 border border-cyan-400/35 text-xs font-semibold text-cyan-100 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>Luge Olympique</span>
                </button>
              </div>
            </div>

            <div className="bg-[#091322] border border-white/10 rounded-xl p-4 flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Quêtes de Val-Blanche
                </h3>
                <span className="text-xs font-mono-tabular font-semibold text-emerald-300">
                  {hud.quests.filter((q) => q.completed).length}/{hud.quests.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {hud.quests.map((q) => {
                  const isActive = hud.activeQuest?.id === q.id;
                  return (
                    <div
                      key={q.id}
                      className={`p-2.5 rounded-lg border text-xs ${
                        q.completed
                          ? 'bg-emerald-950/35 border-emerald-500/25 text-slate-300'
                          : isActive
                          ? 'bg-sky-950/45 border-emerald-400/45 text-white'
                          : 'bg-white/4 border-white/8 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span className="flex items-center gap-2">
                          {q.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-300' : 'text-slate-500'}`} />
                          )}
                          <span className={q.completed ? 'line-through opacity-75' : ''}>{q.title}</span>
                        </span>
                        <span className="text-[11px] text-amber-300/90 shrink-0">{q.locationLabel}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 pl-6 leading-relaxed">
                        {q.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
