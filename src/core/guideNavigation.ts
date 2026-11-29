import type { Channel, FocusTarget, GuideWindow, Program } from './types';

export const PIXELS_PER_HALF_HOUR = 260;

export function getTimelineX(timeMs: number, guideWindow: GuideWindow): number {
  const elapsedMs = timeMs - guideWindow.startMs;
  return (elapsedMs / guideWindow.slotDurationMs) * PIXELS_PER_HALF_HOUR;
}

export function isProgramAiringNow(program: Program, nowMs: number): boolean {
  if (program.isScheduleUnavailable) return true;
  return program.startMs <= nowMs && nowMs < program.endMs;
}

export function getProgramAtTime(channel: Channel, timeMs: number): Program | null {
  if (channel.programs.length === 0) return null;

  const exact = channel.programs.find((p) => p.startMs <= timeMs && timeMs < p.endMs);
  if (exact) return exact;

  // Pick nearest program by midpoint distance
  let best = channel.programs[0];
  let bestDist = Infinity;
  for (const p of channel.programs) {
    const mid = (p.startMs + p.endMs) / 2;
    const dist = Math.abs(mid - timeMs);
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}

export function getNowAndNext(
  channel: Channel,
  nowMs: number,
): { now: Program | null; next: Program | null } {
  if (channel.programs.length === 0) {
    return { now: null, next: null };
  }

  const nowIndex = channel.programs.findIndex((p) => isProgramAiringNow(p, nowMs));
  if (nowIndex !== -1) {
    const nowProg = channel.programs[nowIndex];
    const nextProg = nowProg.isScheduleUnavailable ? null : (channel.programs[nowIndex + 1] ?? null);
    return { now: nowProg, next: nextProg };
  }

  const upcoming = channel.programs.find((p) => p.startMs >= nowMs) ?? null;
  return { now: channel.programs[0] ?? null, next: upcoming };
}

export function resolveInitialFocus(channels: Channel[], nowMs: number): FocusTarget | null {
  const firstChannel = channels[0];
  if (!firstChannel) return null;
  const program = getProgramAtTime(firstChannel, nowMs);
  if (!program) return null;
  return {
    channelId: firstChannel.id,
    programId: program.id,
    anchorTimeMs: nowMs,
  };
}

export function moveFocusInGuide(
  channels: Channel[],
  current: FocusTarget | null,
  direction: 'up' | 'down' | 'left' | 'right',
  nowMs: number,
): FocusTarget | null {
  if (channels.length === 0) return null;
  if (!current) return resolveInitialFocus(channels, nowMs);

  const chIdx = channels.findIndex((c) => c.id === current.channelId);
  if (chIdx === -1) return resolveInitialFocus(channels, nowMs);

  const channel = channels[chIdx];
  const progIdx = channel.programs.findIndex((p) => p.id === current.programId);
  const safeProgIdx = progIdx === -1 ? 0 : progIdx;

  if (direction === 'left' || direction === 'right') {
    const nextProgIdx =
      direction === 'left'
        ? Math.max(0, safeProgIdx - 1)
        : Math.min(channel.programs.length - 1, safeProgIdx + 1);
    const nextProg = channel.programs[nextProgIdx];
    if (!nextProg) return current;
    const anchor = Math.max(nextProg.startMs + 60_000, Math.min(nextProg.endMs - 60_000, (nextProg.startMs + nextProg.endMs) / 2));
    return {
      channelId: channel.id,
      programId: nextProg.id,
      anchorTimeMs: nextProg.isScheduleUnavailable ? nowMs : anchor,
    };
  }

  const nextChIdx =
    direction === 'up'
      ? Math.max(0, chIdx - 1)
      : Math.min(channels.length - 1, chIdx + 1);
  const nextChannel = channels[nextChIdx];
  if (!nextChannel) return current;

  const targetProgram = getProgramAtTime(nextChannel, current.anchorTimeMs);
  if (!targetProgram) return current;

  return {
    channelId: nextChannel.id,
    programId: targetProgram.id,
    anchorTimeMs: current.anchorTimeMs,
  };
}

export function formatTimeShort(ms: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatProgramTimeMeta(program: Program, nowMs: number): string {
  if (program.isScheduleUnavailable) {
    return 'Live stream · Schedule unavailable';
  }
  const range = `${formatTimeShort(program.startMs)} – ${formatTimeShort(program.endMs)}`;
  if (isProgramAiringNow(program, nowMs)) {
    const remainingMin = Math.max(1, Math.ceil((program.endMs - nowMs) / 60_000));
    return `${range} · ${remainingMin} min left`;
  }
  if (program.startMs > nowMs) {
    const durationMin = Math.max(1, Math.round((program.endMs - program.startMs) / 60_000));
    return `${range} · ${durationMin} min`;
  }
  return `${range} · Ended`;
}
