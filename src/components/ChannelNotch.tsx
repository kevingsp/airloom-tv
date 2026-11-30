import { useEffect, useMemo, useRef, useState } from 'react';
import { getNowAndNext } from '../core/guideNavigation';
import type { Channel } from '../core/types';
import { CloseIcon, SearchIcon } from './Icons';

interface ChannelNotchProps {
  channels: Channel[];
  nowMs: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onJumpToChannel: (channel: Channel) => void;
}

/**
 * Bottom-docked quick channel jump bar inspired by designs.here's notch toolbar.
 * Stays compact at rest and expands in place on tap or `/`, keeping top chrome calm
 * while making large imported M3U playlists fast to navigate.
 */
export function ChannelNotch({
  channels,
  nowMs,
  isOpen,
  onOpenChange,
  onJumpToChannel,
}: ChannelNotchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = channels.map((channel) => {
      const { now } = getNowAndNext(channel, nowMs);
      return { channel, nowTitle: now?.title ?? 'Schedule unavailable' };
    });

    if (!q) return list.slice(0, 8);

    return list
      .filter(({ channel, nowTitle }) => {
        return (
          channel.name.toLowerCase().includes(q) ||
          channel.number.toLowerCase().includes(q) ||
          (channel.group?.toLowerCase().includes(q) ?? false) ||
          nowTitle.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [channels, nowMs, query]);

  const safeIndex = Math.min(activeIndex, Math.max(0, matches.length - 1));

  const closeNotch = () => {
    setQuery('');
    setActiveIndex(0);
    onOpenChange(false);
  };

  const selectChannel = (channel: Channel) => {
    onJumpToChannel(channel);
    closeNotch();
  };

  if (channels.length === 0) return null;

  return (
    <>
      {isOpen && (
        <div
          className="notch-backdrop"
          role="presentation"
          onClick={closeNotch}
        />
      )}

      <div className={`channel-notch-wrap ${isOpen ? 'is-open' : ''}`}>
        {isOpen && (
          <div
            id="channel-notch-results"
            className="notch-results"
            role="listbox"
            aria-label="Matching Channels"
          >
            {matches.length === 0 ? (
              <p className="notch-empty">No matching channels.</p>
            ) : (
              matches.map(({ channel, nowTitle }, index) => {
                const isSelected = index === safeIndex;
                return (
                  <button
                    key={channel.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`notch-result-row ${isSelected ? 'is-selected' : ''}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectChannel(channel)}
                  >
                    <span className="notch-result-num">{channel.number}</span>
                    <span className="notch-result-main">
                      <span className="notch-result-name">{channel.name}</span>
                      <span className="notch-result-now">{nowTitle}</span>
                    </span>
                    {channel.group && (
                      <span className="notch-result-group">{channel.group}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}

        <div className="notch-bar" role="toolbar" aria-label="Quick Channel Jump">
          {!isOpen ? (
            <button
              id="open-channel-notch-btn"
              type="button"
              className="notch-trigger"
              onClick={() => onOpenChange(true)}
            >
              <SearchIcon size={14} />
              <span>Jump to Channel</span>
              <span className="notch-slash" aria-hidden="true">/</span>
            </button>
          ) : (
            <div className="notch-field">
              <SearchIcon size={15} />
              <input
                ref={inputRef}
                id="channel-notch-input"
                type="text"
                className="notch-input"
                placeholder="Channel, number, or show..."
                aria-label="Jump to Channel"
                role="combobox"
                aria-expanded="true"
                aria-controls="channel-notch-results"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    closeNotch();
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      matches.length ? (prev + 1) % matches.length : 0,
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      matches.length ? (prev - 1 + matches.length) % matches.length : 0,
                    );
                  } else if (e.key === 'Enter' && matches[safeIndex]) {
                    e.preventDefault();
                    selectChannel(matches[safeIndex].channel);
                  }
                }}
              />
              <button
                type="button"
                className="notch-close-btn"
                aria-label="Close Channel Jump"
                onClick={closeNotch}
              >
                <CloseIcon size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
