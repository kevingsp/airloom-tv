export type ChannelSource = 'demo' | 'imported';

export interface Program {
  id: string;
  channelId: string;
  title: string;
  description: string;
  startMs: number;
  endMs: number;
  category?: string;
  isDemoSchedule: boolean;
  /** True when this block represents missing EPG data ("Schedule unavailable"). */
  isScheduleUnavailable?: boolean;
}

export interface Channel {
  id: string;
  number: string;
  name: string;
  shortCode: string;
  group?: string;
  logoUrl?: string;
  streamUrl?: string;
  source: ChannelSource;
  /** True when the channel's playable stream is bundled demo footage. */
  isDemoFootage: boolean;
  /** True when the channel ships with preloaded demo EPG schedules. */
  isDemoSchedule: boolean;
  programs: Program[];
}

export interface GuideWindow {
  startMs: number;
  endMs: number;
  slotDurationMs: number;
}

export interface FocusTarget {
  channelId: string;
  programId: string;
  anchorTimeMs: number;
}

export interface ImportedPlaylist {
  name: string;
  importedAtMs: number;
  channels: Channel[];
}

export type GuideFilter = 'all' | 'favorites';
export type SourceView = 'demo' | 'imported';

export interface PlaybackErrorInfo {
  title: string;
  detail: string;
  hint: string;
  recoverable: boolean;
}
