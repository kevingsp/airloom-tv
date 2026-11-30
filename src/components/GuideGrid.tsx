import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  PIXELS_PER_HALF_HOUR,
  formatTimeShort,
  getTimelineX,
  isProgramAiringNow,
} from '../core/guideNavigation';
import type { Channel, FocusTarget, GuideWindow, Program } from '../core/types';
import { StarIcon } from './Icons';

interface GuideGridProps {
  channels: Channel[];
  guideWindow: GuideWindow;
  nowMs: number;
  focusedTarget: FocusTarget | null;
  favoriteIds: Set<string>;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  isActiveSurface: boolean;
  onFocusProgram: (channel: Channel, program: Program, anchorTimeMs?: number) => void;
  onActivateProgram: (channel: Channel, program: Program) => void;
  onToggleFavorite: (channelId: string) => void;
}

export function GuideGrid({
  channels,
  guideWindow,
  nowMs,
  focusedTarget,
  favoriteIds,
  scrollContainerRef,
  isActiveSurface,
  onFocusProgram,
  onActivateProgram,
  onToggleFavorite,
}: GuideGridProps) {
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const didInitialCenterRef = useRef(false);

  const timeSlots = useMemo(() => {
    const slots: number[] = [];
    for (
      let t = guideWindow.startMs;
      t < guideWindow.endMs;
      t += guideWindow.slotDurationMs
    ) {
      slots.push(t);
    }
    return slots;
  }, [guideWindow]);

  const totalTimelineWidth = timeSlots.length * PIXELS_PER_HALF_HOUR;
  const nowOffsetPx = Math.max(
    0,
    Math.min(totalTimelineWidth, getTimelineX(nowMs, guideWindow)),
  );

  useEffect(() => {
    if (didInitialCenterRef.current) return;
    const scroller = scrollContainerRef.current;
    if (!scroller) return;
    didInitialCenterRef.current = true;
    scroller.scrollLeft = Math.max(0, nowOffsetPx - 140);
  }, [nowOffsetPx, scrollContainerRef]);

  useEffect(() => {
    if (!isActiveSurface || !focusedTarget) return;
    const key = `${focusedTarget.channelId}::${focusedTarget.programId}`;
    const el = cellRefs.current.get(key);
    if (!el) return;

    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
    }
    el.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }, [focusedTarget, isActiveSurface]);

  const setCellRef = (key: string, node: HTMLButtonElement | null) => {
    if (node) {
      cellRefs.current.set(key, node);
    } else {
      cellRefs.current.delete(key);
    }
  };

  return (
    <div
      ref={scrollContainerRef}
      className="guide-scroll"
      role="grid"
      aria-label="Channel Program Guide"
    >
      <div
        className="guide-canvas"
        style={{ width: `calc(var(--channel-col-width) + ${totalTimelineWidth}px)` }}
      >
        <div className="guide-header-row" role="row">
          <div className="guide-corner-cell" role="columnheader">
            <span className="guide-corner-label">Channels</span>
          </div>

          <div
            className="guide-time-axis"
            style={{ width: `${totalTimelineWidth}px` }}
          >
            {timeSlots.map((slotMs) => (
              <div
                key={slotMs}
                className="guide-time-slot"
                style={{ width: `${PIXELS_PER_HALF_HOUR}px` }}
                role="columnheader"
              >
                <span className="guide-time-label">{formatTimeShort(slotMs)}</span>
              </div>
            ))}

            <div
              className="now-header-marker"
              style={{ left: `${nowOffsetPx}px` }}
              aria-hidden="true"
            >
              <span className="now-header-pip" />
            </div>
          </div>
        </div>

        <div className="guide-body">
          <div
            className="now-line"
            style={{ left: `calc(var(--channel-col-width) + ${nowOffsetPx}px)` }}
            aria-hidden="true"
          />

          {channels.map((channel) => {
            const isFav = favoriteIds.has(channel.id);
            const isChannelFocused = focusedTarget?.channelId === channel.id;
            const channelSub = channel.isDemoFootage
              ? 'Demo Footage'
              : channel.isDemoSchedule
                ? 'Demo Schedule'
                : channel.group || '';

            return (
              <div
                key={channel.id}
                className={`guide-row ${isChannelFocused ? 'is-row-active' : ''}`}
                role="row"
              >
                <div className="channel-cell" role="rowheader">
                  <span className="channel-num-badge">{channel.number}</span>

                  <div className="channel-identity">
                    <span className="channel-name" title={channel.name}>
                      {channel.name}
                    </span>
                    {channelSub && <span className="channel-sub">{channelSub}</span>}
                  </div>

                  <button
                    type="button"
                    className={`channel-fav-btn ${isFav ? 'is-favorited' : ''}`}
                    aria-label={
                      isFav
                        ? `Remove ${channel.name} from Favorites`
                        : `Add ${channel.name} to Favorites`
                    }
                    aria-pressed={isFav}
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(channel.id);
                    }}
                  >
                    <StarIcon size={15} filled={isFav} />
                  </button>
                </div>

                <div
                  className="program-track"
                  style={{ width: `${totalTimelineWidth}px` }}
                >
                  {channel.programs.map((program) => {
                    const clampedStart = Math.max(program.startMs, guideWindow.startMs);
                    const clampedEnd = Math.min(program.endMs, guideWindow.endMs);
                    const leftPx = getTimelineX(clampedStart, guideWindow);
                    const widthPx = Math.max(
                      72,
                      getTimelineX(clampedEnd, guideWindow) - leftPx,
                    );

                    const cellKey = `${channel.id}::${program.id}`;
                    const isFocused =
                      focusedTarget?.channelId === channel.id &&
                      focusedTarget?.programId === program.id;
                    const airingNow = isProgramAiringNow(program, nowMs);
                    const isEnded = !program.isScheduleUnavailable && program.endMs <= nowMs;

                    // Exact elapsed pixel width up to the "now" line (Ref 4 signature detail)
                    const elapsedPx =
                      airingNow && !program.isScheduleUnavailable
                        ? Math.max(0, Math.min(widthPx, nowOffsetPx - leftPx))
                        : 0;

                    return (
                      <div
                        key={program.id}
                        className="program-slot-wrap"
                        style={{
                          left: `${leftPx}px`,
                          width: `${widthPx}px`,
                        }}
                        role="gridcell"
                      >
                        <button
                          ref={(node) => setCellRef(cellKey, node)}
                          id={`cell-${channel.id}-${program.id}`}
                          data-cell-key={cellKey}
                          type="button"
                          tabIndex={isFocused ? 0 : -1}
                          className={[
                            'program-cell',
                            isFocused ? 'is-focused' : '',
                            airingNow ? 'is-airing' : '',
                            isEnded ? 'is-ended' : '',
                            program.isScheduleUnavailable ? 'is-unavailable' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          aria-label={`${channel.name}, ${program.title}, ${
                            program.isScheduleUnavailable
                              ? 'Schedule unavailable'
                              : `${formatTimeShort(program.startMs)} to ${formatTimeShort(program.endMs)}`
                          }${airingNow ? ', On Now' : ''}`}
                          onFocus={() => {
                            const anchor = program.isScheduleUnavailable
                              ? nowMs
                              : airingNow
                                ? nowMs
                                : (program.startMs + program.endMs) / 2;
                            onFocusProgram(channel, program, anchor);
                          }}
                          onClick={() => {
                            if (isFocused && airingNow) {
                              onActivateProgram(channel, program);
                            } else {
                              const anchor = program.isScheduleUnavailable
                                ? nowMs
                                : airingNow
                                  ? nowMs
                                  : (program.startMs + program.endMs) / 2;
                              onFocusProgram(channel, program, anchor);
                            }
                          }}
                          onDoubleClick={() => {
                            onActivateProgram(channel, program);
                          }}
                        >
                          {elapsedPx > 0 && (
                            <span
                              className="program-elapsed-fill"
                              style={{ width: `${elapsedPx}px` }}
                              aria-hidden="true"
                            />
                          )}

                          <div className="program-cell-content">
                            <div className="program-cell-top">
                              <span className="program-cell-title">{program.title}</span>
                              {channel.isDemoFootage && airingNow && (
                                <span className="program-cell-badge">Demo</span>
                              )}
                            </div>
                            <span className="program-cell-meta">
                              {program.isScheduleUnavailable
                                ? 'Live Stream'
                                : `${formatTimeShort(program.startMs)} – ${formatTimeShort(program.endMs)}`}
                            </span>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
