import type { Channel } from './types';

export interface M3uParseResult {
  channels: Channel[];
  warnings: string[];
}

function makeShortCode(name: string, index: number): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0] + (words[2]?.[0] ?? words[1][1] ?? '')).toUpperCase().slice(0, 3);
  }
  if (words.length === 1 && words[0].length >= 2) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return `CH${index + 1}`;
}

function stableChannelId(name: string, url: string, tvgId?: string): string {
  const seed = (tvgId && tvgId.trim()) || `${name.trim().toLowerCase()}|${url.trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `m3u-${(hash >>> 0).toString(36)}`;
}

function parseAttributes(extinfHeader: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null = attrRegex.exec(extinfHeader);
  while (match !== null) {
    attrs[match[1].toLowerCase()] = match[2].trim();
    match = attrRegex.exec(extinfHeader);
  }
  return attrs;
}

/**
 * Splits `#EXTINF:-1 attr="val, with comma",Channel Name` safely on the comma
 * outside double-quoted attribute values.
 */
function splitExtInfLine(line: string): { meta: string; displayName: string } {
  let inQuotes = false;
  let splitIndex = -1;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      splitIndex = i;
      break;
    }
  }
  if (splitIndex === -1) {
    return { meta: line, displayName: '' };
  }
  return {
    meta: line.slice(0, splitIndex),
    displayName: line.slice(splitIndex + 1).trim(),
  };
}

function isLikelyStreamUrl(line: string): boolean {
  return (
    line.startsWith('http://') ||
    line.startsWith('https://') ||
    line.startsWith('/') ||
    line.startsWith('rtsp://') ||
    line.startsWith('rtmp://') ||
    line.startsWith('udp://')
  );
}

/**
 * Parses a standard #EXTM3U / #EXTINF playlist completely locally in memory.
 */
export function parseM3uPlaylist(content: string): M3uParseResult {
  const warnings: string[] = [];
  const channels: Channel[] = [];
  const seenIds = new Map<string, number>();

  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');

  let pendingMeta: {
    name: string;
    tvgId?: string;
    tvgLogo?: string;
    tvgChno?: string;
    group?: string;
  } | null = null;
  let pendingGroup: string | undefined;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    if (line.startsWith('#EXTM3U')) {
      continue;
    }

    if (line.startsWith('#EXTINF:')) {
      const { meta, displayName } = splitExtInfLine(line.slice('#EXTINF:'.length));
      const attrs = parseAttributes(meta);
      const resolvedName = displayName || attrs['tvg-name'] || `Channel ${channels.length + 1}`;
      pendingMeta = {
        name: resolvedName,
        tvgId: attrs['tvg-id'] || undefined,
        tvgLogo: attrs['tvg-logo'] || undefined,
        tvgChno: attrs['tvg-chno'] || attrs['channel-id'] || undefined,
        group: attrs['group-title'] || pendingGroup,
      };
      pendingGroup = undefined;
      continue;
    }

    if (line.startsWith('#EXTGRP:')) {
      const grp = line.slice('#EXTGRP:'.length).trim();
      if (pendingMeta) {
        pendingMeta.group = grp || pendingMeta.group;
      } else {
        pendingGroup = grp || undefined;
      }
      continue;
    }

    if (line.startsWith('#')) {
      continue;
    }

    if (!isLikelyStreamUrl(line)) {
      warnings.push(`Skipped unrecognized line ${i + 1}: "${line.slice(0, 60)}"`);
      pendingMeta = null;
      continue;
    }

    const index = channels.length;
    const name = pendingMeta?.name || `Channel ${index + 1}`;
    const baseId = stableChannelId(name, line, pendingMeta?.tvgId);
    const seenCount = seenIds.get(baseId) ?? 0;
    seenIds.set(baseId, seenCount + 1);
    const id = seenCount === 0 ? baseId : `${baseId}-${seenCount + 1}`;

    channels.push({
      id,
      number: pendingMeta?.tvgChno || String(201 + index),
      name,
      shortCode: makeShortCode(name, index),
      group: pendingMeta?.group,
      logoUrl: pendingMeta?.tvgLogo,
      streamUrl: line,
      source: 'imported',
      isDemoFootage: line.startsWith('/demo/'),
      isDemoSchedule: false,
      programs: [],
    });

    pendingMeta = null;
  }

  if (channels.length === 0) {
    warnings.push('No playable stream entries were found. Check that the file uses #EXTINF entries followed by stream URLs.');
  }

  return { channels, warnings };
}

/**
 * Builds a small local sample .m3u playlist users can download to try M3U import immediately.
 * References Airloom's bundled demo HLS streams plus one intentionally offline stream to test error handling.
 */
export function buildSampleM3uText(origin: string): string {
  const cleanOrigin = origin.replace(/\/$/, '');
  return [
    '#EXTM3U',
    '#EXTINF:-1 tvg-chno="201" tvg-id="sample.meridian" group-title="Demo HLS",Meridian Studio Feed (Sample HLS)',
    `${cleanOrigin}/demo/meridian/stream.m3u8`,
    '#EXTINF:-1 tvg-chno="202" tvg-id="sample.fieldwork" group-title="Demo HLS",Fieldwork Coastal Feed (Sample HLS)',
    `${cleanOrigin}/demo/fieldwork/stream.m3u8`,
    '#EXTINF:-1 tvg-chno="203" tvg-id="sample.offline" group-title="Diagnostics",Offline Stream Test (Error Preview)',
    `${cleanOrigin}/demo/does-not-exist/stream.m3u8`,
    '',
  ].join('\n');
}
