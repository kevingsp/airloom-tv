import type { ImportedPlaylist } from './types';

const FAVORITES_STORAGE_KEY = 'airloom.favorites.v1';
const PLAYLIST_STORAGE_KEY = 'airloom.importedPlaylist.v1';

export function loadFavoriteIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function saveFavoriteIds(ids: Set<string>): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadImportedPlaylist(): ImportedPlaylist | null {
  try {
    const raw = window.localStorage.getItem(PLAYLIST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ImportedPlaylist>;
    if (
      !parsed ||
      typeof parsed.name !== 'string' ||
      !Array.isArray(parsed.channels)
    ) {
      return null;
    }
    return {
      name: parsed.name,
      importedAtMs: typeof parsed.importedAtMs === 'number' ? parsed.importedAtMs : Date.now(),
      channels: parsed.channels,
    };
  } catch {
    return null;
  }
}

export function saveImportedPlaylist(playlist: ImportedPlaylist | null): void {
  try {
    if (!playlist) {
      window.localStorage.removeItem(PLAYLIST_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(PLAYLIST_STORAGE_KEY, JSON.stringify(playlist));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
