import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, '.data');
const PROFILES_FILE = path.resolve(DATA_DIR, 'profiles.json');

interface StoredSkin {
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  helmetColor: string;
  goggleColor: string;
  boardColor: string;
  headgear: 'helmet' | 'beanie' | 'santa';
}

interface StoredEquipment {
  skiId: string;
  snowboardId: string;
  skateId: string;
}

type StoredChaletTheme =
  | 'santa'
  | 'bakery'
  | 'hotel'
  | 'skishop'
  | 'tavern'
  | 'library'
  | 'woodcraft'
  | 'skater'
  | 'observatory'
  | 'stable'
  | 'florist'
  | 'cozy'
  | 'cinema';

type StoredLightingMood = 'warm' | 'festive' | 'aurora' | 'candle';

interface StoredChaletCustomization {
  theme: StoredChaletTheme;
  interiorColor: string;
  shutterColor: string;
  fabricColor: string;
  lightingMood: StoredLightingMood;
}

interface StoredProfile {
  pseudo: string;
  skin: StoredSkin;
  equipment: StoredEquipment;
  chaletCustomizations: Record<string, StoredChaletCustomization>;
  atmosphere: 'morning' | 'afternoon' | 'dusk';
  snowWeather: 'clear' | 'light' | 'snow' | 'blizzard';
  snowIntensity: number;
  auroraEnabled: boolean;
  autoDayNight: boolean;
  seasonalEventMode?: 'auto' | 'weekend_market' | 'night_fireworks' | 'both' | 'off';
  collectedBadges: number[];
  discoveredLandmarks: string[];
  completedQuests: string[];
  unlockedAchievements: string[];
  bestSlalomSec: number | null;
  bestSledSec: number | null;
  hotChocolatesShared: number;
  sleepCount: number;
  doorsOpened: number;
  tricksLanded: number;
  updatedAt: number;
}

interface LivePlayer {
  id: string;
  pseudo: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: string;
  crouch: number;
  speed: number;
  trick: string;
  onLiftId: string | null;
  skin: StoredSkin;
  equipment: StoredEquipment;
  updatedAt: number;
}

const DEFAULT_SKIN: StoredSkin = {
  jacketColor: '#dc382c',
  accentColor: '#f8fafc',
  pantsColor: '#1e2e44',
  helmetColor: '#f8fafc',
  goggleColor: '#f59e0b',
  boardColor: '#dc382c',
  headgear: 'helmet',
};

function sanitizePseudo(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 20);
  return cleaned.length >= 2 ? cleaned : '';
}

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

const DEFAULT_EQUIPMENT: StoredEquipment = {
  skiId: 'ski-elan-classique',
  snowboardId: 'board-poudreuse-twin',
  skateId: 'skate-lame-classique',
};

const VALID_CHALET_THEMES = new Set<StoredChaletTheme>([
  'santa',
  'bakery',
  'hotel',
  'skishop',
  'tavern',
  'library',
  'woodcraft',
  'skater',
  'observatory',
  'stable',
  'florist',
  'cozy',
  'cinema',
]);

const VALID_MODES = new Set(['walk', 'ski', 'snowboard', 'skates', 'sled', 'fatbike']);
const VALID_LIFTS = new Set(['gondola', 'chairlift', 'telepherique']);

function isValidEquipmentId(val: unknown): val is string {
  return typeof val === 'string' && /^[a-z0-9-]{3,40}$/.test(val);
}

function sanitizeEquipment(raw: unknown): StoredEquipment {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_EQUIPMENT };
  const e = raw as Record<string, unknown>;
  return {
    skiId: isValidEquipmentId(e.skiId) ? e.skiId : DEFAULT_EQUIPMENT.skiId,
    snowboardId: isValidEquipmentId(e.snowboardId)
      ? e.snowboardId
      : DEFAULT_EQUIPMENT.snowboardId,
    skateId: isValidEquipmentId(e.skateId) ? e.skateId : DEFAULT_EQUIPMENT.skateId,
  };
}

function sanitizeChaletCustomizations(
  raw: unknown
): Record<string, StoredChaletCustomization> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, StoredChaletCustomization> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  for (const [chaletId, value] of entries) {
    if (!/^[a-z0-9-]{2,48}$/.test(chaletId)) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const c = value as Record<string, unknown>;
    const theme: StoredChaletTheme =
      typeof c.theme === 'string' && VALID_CHALET_THEMES.has(c.theme as StoredChaletTheme)
        ? (c.theme as StoredChaletTheme)
        : 'cozy';
    const lightingMood: StoredLightingMood =
      c.lightingMood === 'festive' ||
      c.lightingMood === 'aurora' ||
      c.lightingMood === 'candle'
        ? c.lightingMood
        : 'warm';
    const wallHex = c.interiorColor ?? c.wallColor;
    out[chaletId] = {
      theme,
      interiorColor: isHexColor(wallHex) ? wallHex : '#f5efe4',
      shutterColor: isHexColor(c.shutterColor) ? c.shutterColor : '#166534',
      fabricColor: isHexColor(c.fabricColor) ? c.fabricColor : '#b91c1c',
      lightingMood,
    };
    if (Object.keys(out).length >= 40) break;
  }
  return out;
}

function sanitizeSkin(raw: unknown): StoredSkin {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SKIN };
  const s = raw as Record<string, unknown>;
  const headgear =
    s.headgear === 'beanie' || s.headgear === 'santa' ? s.headgear : 'helmet';
  return {
    jacketColor: isHexColor(s.jacketColor) ? s.jacketColor : DEFAULT_SKIN.jacketColor,
    accentColor: isHexColor(s.accentColor) ? s.accentColor : DEFAULT_SKIN.accentColor,
    pantsColor: isHexColor(s.pantsColor) ? s.pantsColor : DEFAULT_SKIN.pantsColor,
    helmetColor: isHexColor(s.helmetColor) ? s.helmetColor : DEFAULT_SKIN.helmetColor,
    goggleColor: isHexColor(s.goggleColor) ? s.goggleColor : DEFAULT_SKIN.goggleColor,
    boardColor: isHexColor(s.boardColor) ? s.boardColor : DEFAULT_SKIN.boardColor,
    headgear,
  };
}

function ensureDataDir(): void {
  if (!PROFILES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data storage path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadProfilesMap(): Record<string, StoredProfile> {
  try {
    ensureDataDir();
    if (!fs.existsSync(PROFILES_FILE)) return {};
    const raw = fs.readFileSync(PROFILES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, StoredProfile>;
    }
    return {};
  } catch {
    return {};
  }
}

let profilesCache: Record<string, StoredProfile> = loadProfilesMap();

function persistProfiles(): void {
  try {
    ensureDataDir();
    const tmpPath = path.resolve(DATA_DIR, 'profiles.tmp.json');
    if (!tmpPath.startsWith(DATA_DIR + path.sep)) return;
    fs.writeFileSync(tmpPath, JSON.stringify(profilesCache, null, 2), 'utf8');
    fs.renameSync(tmpPath, PROFILES_FILE);
  } catch {
    // Non-fatal in read-only sandboxes
  }
}

function clampFinite(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function sanitizeStringArray(raw: unknown, maxLen: number, maxItemLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0 && item.length <= maxItemLen) {
      seen.add(item);
      if (seen.size >= maxLen) break;
    }
  }
  return Array.from(seen);
}

function sanitizeNumberArray(raw: unknown, maxLen: number): number[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 0 && item <= 999) {
      seen.add(item);
      if (seen.size >= maxLen) break;
    }
  }
  return Array.from(seen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, playersOnline: livePlayers.size });
  });

  app.get('/api/profile/:pseudo', (req, res) => {
    const pseudo = sanitizePseudo(req.params.pseudo);
    if (!pseudo) {
      res.status(400).json({ error: 'Pseudo invalide (2 à 20 caractères alphanumériques).' });
      return;
    }
    const key = pseudo.toLowerCase();
    const profile = profilesCache[key] ?? null;
    res.json({ pseudo, profile });
  });

  app.put('/api/profile/:pseudo', (req, res) => {
    const pseudo = sanitizePseudo(req.params.pseudo);
    if (!pseudo) {
      res.status(400).json({ error: 'Pseudo invalide (2 à 20 caractères alphanumériques).' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const atmosphere =
      body.atmosphere === 'morning' || body.atmosphere === 'dusk'
        ? body.atmosphere
        : 'afternoon';
    const snowWeather =
      body.snowWeather === 'clear' ||
      body.snowWeather === 'snow' ||
      body.snowWeather === 'blizzard'
        ? body.snowWeather
        : 'light';

    const seasonalEventMode =
      body.seasonalEventMode === 'weekend_market' ||
      body.seasonalEventMode === 'night_fireworks' ||
      body.seasonalEventMode === 'both' ||
      body.seasonalEventMode === 'off'
        ? body.seasonalEventMode
        : 'auto';

    const profile: StoredProfile = {
      pseudo,
      skin: sanitizeSkin(body.skin),
      equipment: sanitizeEquipment(body.equipment),
      chaletCustomizations: sanitizeChaletCustomizations(body.chaletCustomizations),
      atmosphere,
      snowWeather,
      snowIntensity: clampFinite(body.snowIntensity, 0, 1, 0.28),
      auroraEnabled: typeof body.auroraEnabled === 'boolean' ? body.auroraEnabled : true,
      autoDayNight: typeof body.autoDayNight === 'boolean' ? body.autoDayNight : true,
      seasonalEventMode,
      collectedBadges: sanitizeNumberArray(body.collectedBadges, 50),
      discoveredLandmarks: sanitizeStringArray(body.discoveredLandmarks, 30, 48),
      completedQuests: sanitizeStringArray(body.completedQuests, 40, 48),
      unlockedAchievements: sanitizeStringArray(body.unlockedAchievements, 50, 48),
      bestSlalomSec:
        typeof body.bestSlalomSec === 'number' && Number.isFinite(body.bestSlalomSec)
          ? Math.max(5, Math.min(999, Number(body.bestSlalomSec.toFixed(1))))
          : null,
      bestSledSec:
        typeof body.bestSledSec === 'number' && Number.isFinite(body.bestSledSec)
          ? Math.max(5, Math.min(999, Number(body.bestSledSec.toFixed(1))))
          : null,
      hotChocolatesShared: Math.round(clampFinite(body.hotChocolatesShared, 0, 9999, 0)),
      sleepCount: Math.round(clampFinite(body.sleepCount, 0, 9999, 0)),
      doorsOpened: Math.round(clampFinite(body.doorsOpened, 0, 9999, 0)),
      tricksLanded: Math.round(clampFinite(body.tricksLanded, 0, 9999, 0)),
      updatedAt: Date.now(),
    };

    profilesCache[pseudo.toLowerCase()] = profile;
    persistProfiles();
    res.json({ ok: true, profile });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });
  const livePlayers = new Map<string, LivePlayer>();
  const socketToId = new WeakMap<WebSocket, string>();

  const broadcastJson = (payload: unknown, exceptSocket?: WebSocket) => {
    const serialized = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client !== exceptSocket && client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  };

  wss.on('connection', (ws) => {
    const clientId = crypto.randomUUID().slice(0, 12);
    socketToId.set(ws, clientId);

    ws.send(
      JSON.stringify({
        type: 'welcome',
        id: clientId,
        players: Array.from(livePlayers.values()),
      })
    );

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as Record<string, unknown>;
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'join') {
          const pseudo = sanitizePseudo(msg.pseudo) || `Skieur-${clientId.slice(0, 4)}`;
          const player: LivePlayer = {
            id: clientId,
            pseudo,
            x: clampFinite(msg.x, -900, 900, 0),
            y: clampFinite(msg.y, -20, 400, 10.6),
            z: clampFinite(msg.z, -900, 950, 274),
            yaw: clampFinite(msg.yaw, -100, 100, 0),
            mode: typeof msg.mode === 'string' && VALID_MODES.has(msg.mode) ? msg.mode : 'walk',
            crouch: clampFinite(msg.crouch, 0, 1, 0),
            speed: clampFinite(msg.speed, 0, 120, 0),
            trick: typeof msg.trick === 'string' ? msg.trick.slice(0, 40) : '',
            onLiftId:
              typeof msg.onLiftId === 'string' && VALID_LIFTS.has(msg.onLiftId)
                ? msg.onLiftId
                : null,
            skin: sanitizeSkin(msg.skin),
            equipment: sanitizeEquipment(msg.equipment),
            updatedAt: Date.now(),
          };
          livePlayers.set(clientId, player);
          broadcastJson({ type: 'players', players: Array.from(livePlayers.values()) });
        } else if (msg.type === 'state') {
          const existing = livePlayers.get(clientId);
          if (!existing) return;
          existing.x = clampFinite(msg.x, -900, 900, existing.x);
          existing.y = clampFinite(msg.y, -20, 400, existing.y);
          existing.z = clampFinite(msg.z, -900, 950, existing.z);
          existing.yaw = clampFinite(msg.yaw, -100, 100, existing.yaw);
          existing.mode =
            typeof msg.mode === 'string' && VALID_MODES.has(msg.mode)
              ? msg.mode
              : existing.mode;
          existing.crouch = clampFinite(msg.crouch, 0, 1, 0);
          existing.speed = clampFinite(msg.speed, 0, 120, 0);
          existing.trick = typeof msg.trick === 'string' ? msg.trick.slice(0, 40) : '';
          existing.onLiftId =
            typeof msg.onLiftId === 'string' && VALID_LIFTS.has(msg.onLiftId)
              ? msg.onLiftId
              : null;
          existing.updatedAt = Date.now();
        } else if (msg.type === 'skin') {
          const existing = livePlayers.get(clientId);
          if (!existing) return;
          existing.skin = sanitizeSkin(msg.skin);
          existing.updatedAt = Date.now();
          broadcastJson({ type: 'players', players: Array.from(livePlayers.values()) });
        } else if (msg.type === 'equipment') {
          const existing = livePlayers.get(clientId);
          if (!existing) return;
          existing.equipment = sanitizeEquipment(msg.equipment);
          existing.updatedAt = Date.now();
          broadcastJson({ type: 'players', players: Array.from(livePlayers.values()) });
        } else if (msg.type === 'chat') {
          const existing = livePlayers.get(clientId);
          const text =
            typeof msg.text === 'string' ? msg.text.trim().slice(0, 140) : '';
          if (!text) return;
          broadcastJson({
            type: 'chat',
            id: clientId,
            pseudo: existing?.pseudo ?? `Skieur-${clientId.slice(0, 4)}`,
            text,
            ts: Date.now(),
          });
        }
      } catch {
        // Ignore malformed packets
      }
    });

    ws.on('close', () => {
      const id = socketToId.get(ws);
      if (id && livePlayers.delete(id)) {
        broadcastJson({ type: 'players', players: Array.from(livePlayers.values()) });
      }
    });
  });

  // Periodic room state sync (~15 Hz) & stale disconnect cleanup
  setInterval(() => {
    const now = Date.now();
    for (const [id, p] of livePlayers.entries()) {
      if (now - p.updatedAt > 45000) {
        livePlayers.delete(id);
      }
    }
    if (livePlayers.size > 0 && wss.clients.size > 0) {
      broadcastJson({ type: 'players', players: Array.from(livePlayers.values()) });
    }
  }, 66);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  server.listen(PORT, HOST, () => {
    console.log(`Val-Blanche server listening on http://${HOST}:${PORT}`);
  });
}

void startServer();
