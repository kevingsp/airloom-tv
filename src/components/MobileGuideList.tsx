import { useEffect, useRef } from 'react';
import {
  formatTimeShort,
  getNowAndNext,
  isProgramAiringNow,
} from '../core/guideNavigation';
import type { Channel, FocusTarget, Program } from '../core/types';
import { StarIcon } from './Icons';

interface MobileGuideListProps {
  channels: Channel[];
  nowMs: number;
  focusedTarget: FocusTarget | null;
  favoriteIds: Set<string>;
  isActiveSurface: boolean;
  onFocusProgram: (channel: Channel, program: Program, anchorTimeMs?: number) => void;
  onActivateProgram: (channel: Channel, program: Program) => void;
  onToggleFavorite: (channelId: string) => void;
}

export function MobileGuideList({
  channels,
  nowMs,
  focusedTarget,
  favoriteIds,
  isActiveSurface,
  onFocusProgram,
  onActivateProgram,
  onToggleFavorite,
}: MobileGuideListProps) {
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    if (!isActiveSurface || !focusedTarget) return;
    const el = rowRefs.current.get(focusedTarget.channelId);
    if (el && document.activeElement !== el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [focusedTarget, isActiveSurface]);

  return (
    <section className="mobile-guide-list" aria-label="Now and Next Channel Guide">
      {channels.map((channel) => {
        const { now, next } = getNowAndNext(channel, nowMs);
        if (!now) return null;

        const isFav = favoriteIds.has(channel.id);
        const airingNow = isProgramAiringNow(now, nowMs);
        const progressRatio =
          airingNow && !now.isScheduleUnavailable
            ? Math.max(
                0,
                Math.min(
                  1,
                  (nowMs - now.startMs) / Math.max(1, now.endMs - now.startMs),
                ),
              )
            : 0;
        const sourceLabel = channel.isDemoFootage
          ? 'Demo Footage'
          : channel.isDemoSchedule
            ? 'Demo'
            : null;

        return (
          <article key={channel.id} className="mobile-channel-row">
            <div className="mobile-row-head">
              <div className="mobile-row-channel">
                <span className="channel-num">{channel.number}</span>
                <span className="mobile-channel-name">{channel.name}</span>
                {sourceLabel && (
                  <span className="mobile-channel-label">· {sourceLabel}</span>
                )}
              </div>

              <button
                type="button"
                className={`mobile-fav-btn ${isFav ? 'is-favorited' : ''}`}
                aria-label={
                  isFav
                    ? `Remove ${channel.name} from Favorites`
                    : `Add ${channel.name} to Favorites`
                }
                aria-pressed={isFav}
                onClick={() => onToggleFavorite(channel.id)}
              >
                <StarIcon size={17} filled={isFav} />
              </button>
            </div>

            <button
              ref={(node) => {
                if (node) rowRefs.current.set(channel.id, node);
                else rowRefs.current.delete(channel.id);
              }}
              id={`mobile-card-${channel.id}`}
              type="button"
              className="mobile-now-btn"
              onFocus={() => onFocusProgram(channel, now, nowMs)}
              onClick={() => {
                onFocusProgram(channel, now, nowMs);
                onActivateProgram(channel, now);
              }}
            >
              <div className="mobile-now-top">
                <span className="mobile-now-kicker">
                  <span className="live-dot" aria-hidden="true" />
                  Now
                </span>
                <span className="mobile-now-time">
                  {now.isScheduleUnavailable
                    ? 'Live'
                    : `${formatTimeShort(now.startMs)} – ${formatTimeShort(now.endMs)}`}
                </span>
              </div>

              <h3 className="mobile-now-title">{now.title}</h3>
              <p className="mobile-now-desc">{now.description}</p>

              {airingNow && !now.isScheduleUnavailable && (
                <span className="mobile-progress-track" aria-hidden="true">
                  <span
                    className="mobile-progress-fill"
                    style={{ width: `${Math.round(progressRatio * 100)}%` }}
                  />
                </span>
              )}
            </button>

            {next && (
              <div className="mobile-next-line">
                <span className="mobile-next-title">Next · {next.title}</span>
                <span className="mobile-next-time">{formatTimeShort(next.startMs)}</span>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
