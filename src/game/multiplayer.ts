import { DEFAULT_EQUIPPED_GEAR } from './equipment';
import { DEFAULT_SKIN_CONFIG } from './skins';
import {
  AccountProfile,
  AtmospherePreset,
  ChatMessage,
  EquippedGear,
  LiftId,
  MovementMode,
  RemotePlayerState,
  SkinConfig,
  SnowWeatherPreset,
} from './types';

const STORAGE_LAST_PSEUDO = 'val_blanche_last_pseudo';
const STORAGE_PROFILE_PREFIX = 'val_blanche_profile_';

export function normalizePseudo(raw: string): string {
  return raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 20);
}

export function getSavedPseudo(): string {
  try {
    const saved = localStorage.getItem(STORAGE_LAST_PSEUDO);
    if (saved) {
      const clean = normalizePseudo(saved);
      if (clean.length >= 2) return clean;
    }
    const generated = `Rider${Math.floor(100 + Math.random() * 900)}`;
    localStorage.setItem(STORAGE_LAST_PSEUDO, generated);
    return generated;
  } catch {
    return 'Rider101';
  }
}

export function setSavedPseudo(pseudo: string): void {
  try {
    localStorage.setItem(STORAGE_LAST_PSEUDO, pseudo);
  } catch {
    // Ignore storage restriction
  }
}

export function createEmptyProfile(pseudo: string): AccountProfile {
  return {
    pseudo,
    skin: { ...DEFAULT_SKIN_CONFIG },
    equipment: { ...DEFAULT_EQUIPPED_GEAR },
    chaletCustomizations: {},
    atmosphere: 'afternoon' as AtmospherePreset,
    snowWeather: 'light' as SnowWeatherPreset,
    snowIntensity: 0.28,
    auroraEnabled: true,
    autoDayNight: true,
    seasonalEventMode: 'auto',
    collectedBadges: [],
    discoveredLandmarks: [],
    completedQuests: [],
    unlockedAchievements: [],
    bestSlalomSec: null,
    bestSledSec: null,
    hotChocolatesShared: 0,
    sleepCount: 0,
    doorsOpened: 0,
    tricksLanded: 0,
    updatedAt: Date.now(),
  };
}

function normalizeLoadedProfile(
  raw: Partial<AccountProfile>,
  pseudo: string
): AccountProfile {
  const base = createEmptyProfile(pseudo);
  return {
    ...base,
    ...raw,
    pseudo,
    skin: raw.skin ? { ...base.skin, ...raw.skin } : base.skin,
    equipment: raw.equipment ? { ...base.equipment, ...raw.equipment } : base.equipment,
    chaletCustomizations:
      raw.chaletCustomizations && typeof raw.chaletCustomizations === 'object'
        ? raw.chaletCustomizations
        : {},
  };
}

export async function loadAccountProfile(pseudo: string): Promise<AccountProfile> {
  const clean = normalizePseudo(pseudo) || 'Rider101';
  setSavedPseudo(clean);

  try {
    const res = await fetch(`/api/profile/${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = (await res.json()) as { profile?: Partial<AccountProfile> | null };
      if (data.profile) {
        const normalized = normalizeLoadedProfile(data.profile, clean);
        try {
          localStorage.setItem(
            `${STORAGE_PROFILE_PREFIX}${clean.toLowerCase()}`,
            JSON.stringify(normalized)
          );
        } catch {
          // Ignore
        }
        return normalized;
      }
    }
  } catch {
    // Fallback cleanly to localStorage below
  }

  try {
    const localRaw = localStorage.getItem(`${STORAGE_PROFILE_PREFIX}${clean.toLowerCase()}`);
    if (localRaw) {
      const parsed = JSON.parse(localRaw) as Partial<AccountProfile>;
      return normalizeLoadedProfile(parsed, clean);
    }
  } catch {
    // Ignore malformed cache
  }

  return createEmptyProfile(clean);
}

export async function saveAccountProfile(profile: AccountProfile): Promise<boolean> {
  const clean = normalizePseudo(profile.pseudo);
  if (clean.length < 2) return false;
  const payload: AccountProfile = {
    ...profile,
    pseudo: clean,
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(
      `${STORAGE_PROFILE_PREFIX}${clean.toLowerCase()}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore
  }

  try {
    const res = await fetch(`/api/profile/${encodeURIComponent(clean)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export type ConnectionStatus = 'connecting' | 'connected' | 'offline';

export class AlpineMultiplayerClient {
  private ws: WebSocket | null = null;
  private selfId: string | null = null;
  private pseudo: string;
  private skin: SkinConfig;
  private equipment: EquippedGear;
  private status: ConnectionStatus = 'offline';
  private closedByUser = false;
  private reconnectTimer = 0;

  private onPlayersUpdate: (players: RemotePlayerState[], selfId: string | null) => void;
  private onChatMessage: (msg: ChatMessage) => void;
  private onStatusChange: (status: ConnectionStatus) => void;

  private lastPose: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: MovementMode;
    crouch: number;
    speed: number;
    trick: string;
    onLiftId: LiftId | null;
  } = {
    x: 0,
    y: 10.6,
    z: 274,
    yaw: 0,
    mode: 'walk',
    crouch: 0,
    speed: 0,
    trick: '',
    onLiftId: null,
  };

  constructor(
    pseudo: string,
    skin: SkinConfig,
    callbacks: {
      onPlayersUpdate: (players: RemotePlayerState[], selfId: string | null) => void;
      onChatMessage: (msg: ChatMessage) => void;
      onStatusChange: (status: ConnectionStatus) => void;
    },
    equipment: EquippedGear = DEFAULT_EQUIPPED_GEAR
  ) {
    this.pseudo = pseudo;
    this.skin = { ...skin };
    this.equipment = { ...equipment };
    this.onPlayersUpdate = callbacks.onPlayersUpdate;
    this.onChatMessage = callbacks.onChatMessage;
    this.onStatusChange = callbacks.onStatusChange;
    this.connect();
  }

  public connect(): void {
    if (this.closedByUser) return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    try {
      this.status = 'connecting';
      this.onStatusChange('connecting');
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${proto}//${window.location.host}/ws`;
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.status = 'connected';
        this.onStatusChange('connected');
        this.sendJoin();
      };

      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(String(ev.data)) as Record<string, unknown>;
          if (data.type === 'welcome') {
            this.selfId = typeof data.id === 'string' ? data.id : null;
            const list = Array.isArray(data.players)
              ? (data.players as RemotePlayerState[])
              : [];
            this.onPlayersUpdate(
              list.filter((p) => p.id !== this.selfId),
              this.selfId
            );
          } else if (data.type === 'players') {
            const list = Array.isArray(data.players)
              ? (data.players as RemotePlayerState[])
              : [];
            this.onPlayersUpdate(
              list.filter((p) => p.id !== this.selfId),
              this.selfId
            );
          } else if (data.type === 'chat') {
            if (typeof data.text === 'string' && typeof data.pseudo === 'string') {
              this.onChatMessage({
                id: typeof data.id === 'string' ? data.id : String(Date.now()),
                pseudo: data.pseudo,
                text: data.text,
                ts: typeof data.ts === 'number' ? data.ts : Date.now(),
              });
            }
          }
        } catch {
          // Ignore malformed packet
        }
      };

      ws.onerror = () => {
        this.status = 'offline';
        this.onStatusChange('offline');
      };

      ws.onclose = () => {
        this.ws = null;
        this.status = 'offline';
        this.onStatusChange('offline');
        if (!this.closedByUser) {
          window.clearTimeout(this.reconnectTimer);
          this.reconnectTimer = window.setTimeout(() => this.connect(), 3500);
        }
      };
    } catch {
      this.status = 'offline';
      this.onStatusChange('offline');
    }
  }

  private sendJoin(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: 'join',
        pseudo: this.pseudo,
        skin: this.skin,
        equipment: this.equipment,
        ...this.lastPose,
      })
    );
  }

  public updateIdentity(
    pseudo: string,
    skin: SkinConfig,
    equipment?: EquippedGear
  ): void {
    this.pseudo = pseudo;
    this.skin = { ...skin };
    if (equipment) {
      this.equipment = { ...equipment };
    }
    this.sendJoin();
  }

  public updateSkin(skin: SkinConfig): void {
    this.skin = { ...skin };
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'skin', skin: this.skin }));
    }
  }

  public updateEquipment(equipment: EquippedGear): void {
    this.equipment = { ...equipment };
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'equipment', equipment: this.equipment }));
    }
  }

  public sendPose(pose: typeof this.lastPose): void {
    this.lastPose = pose;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'state', ...pose }));
    }
  }

  public sendChat(text: string): void {
    const clean = text.trim().slice(0, 140);
    if (!clean || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'chat', text: clean }));
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public dispose(): void {
    this.closedByUser = true;
    window.clearTimeout(this.reconnectTimer);
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // Ignore
      }
      this.ws = null;
    }
  }
}
