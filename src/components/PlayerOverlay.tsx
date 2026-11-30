import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatProgramTimeMeta, getNowAndNext } from '../core/guideNavigation';
import { mapKeyEventToRemoteAction } from '../core/remoteKeys';
import type { Channel, PlaybackErrorInfo } from '../core/types';
import { attachStreamToVideo } from '../player/hlsAdapter';
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FullscreenIcon,
  PauseIcon,
  PlayIcon,
  StarIcon,
  VolumeIcon,
} from './Icons';

interface PlayerOverlayProps {
  channel: Channel;
  allChannels: Channel[];
  demoPlayableChannels: Channel[];
  nowMs: number;
  isFavorite: boolean;
  onClose: () => void;
  onSwitchChannel: (channel: Channel) => void;
  onToggleFavorite: (channelId: string) => void;
  onOpenImport: () => void;
}

export function PlayerOverlay({
  channel,
  allChannels,
  demoPlayableChannels,
  nowMs,
  isFavorite,
  onClose,
  onSwitchChannel,
  onToggleFavorite,
  onOpenImport,
}: PlayerOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const initialNoStreamError: PlaybackErrorInfo | null = channel.streamUrl
    ? null
    : {
        title: 'No Stream Attached',
        detail: `${channel.name} carries a preloaded demo schedule only.`,
        hint: 'Watch Demo Footage on Meridian News or Fieldwork, or import your own M3U playlist.',
        recoverable: false,
      };

  const [status, setStatus] = useState<'loading' | 'playing' | 'paused' | 'error'>(
    channel.streamUrl ? 'loading' : 'error',
  );
  const [streamInfo, setStreamInfo] = useState<string>('');
  const [errorInfo, setErrorInfo] = useState<PlaybackErrorInfo | null>(initialNoStreamError);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [osdVisible, setOsdVisible] = useState(true);
  const [retryToken, setRetryToken] = useState(0);

  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);

  const { now: currentProgram } = getNowAndNext(channel, nowMs);

  const scheduleOsdHide = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setOsdVisible(false);
    }, 3600);
  }, []);

  const revealOsd = useCallback(() => {
    setOsdVisible(true);
    scheduleOsdHide();
  }, [scheduleOsdHide]);

  useEffect(() => {
    scheduleOsdHide();
    backBtnRef.current?.focus();
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [scheduleOsdHide]);

  useEffect(() => {
    const video = videoRef.current;
    if (!channel.streamUrl || !video) return;

    video.volume = volumeRef.current;
    video.muted = mutedRef.current;

    const session = attachStreamToVideo(
      video,
      channel.streamUrl,
      { loop: channel.isDemoFootage },
      {
        onStatusChange: (nextStatus) => {
          setStatus(nextStatus);
          if (videoRef.current) {
            mutedRef.current = videoRef.current.muted;
            setMuted(videoRef.current.muted);
          }
        },
        onStreamInfo: (info) => setStreamInfo(info),
        onError: (err) => setErrorInfo(err),
      },
    );

    return () => {
      session.destroy();
    };
  }, [channel.streamUrl, channel.isDemoFootage, retryToken]);

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video || !channel.streamUrl || errorInfo) return;
    revealOsd();
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }, [channel.streamUrl, errorInfo, revealOsd]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    revealOsd();
    if (!video) return;
    video.muted = !video.muted;
    mutedRef.current = video.muted;
    setMuted(video.muted);
  }, [revealOsd]);

  const handleVolumeChange = (nextVol: number) => {
    const video = videoRef.current;
    volumeRef.current = nextVol;
    setVolume(nextVol);
    if (video) {
      video.volume = nextVol;
      video.muted = nextVol === 0;
      mutedRef.current = video.muted;
      setMuted(video.muted);
    }
    revealOsd();
  };

  const zapChannel = useCallback(
    (delta: number) => {
      if (allChannels.length <= 1) return;
      const idx = allChannels.findIndex((c) => c.id === channel.id);
      if (idx === -1) return;
      const nextIdx = (idx + delta + allChannels.length) % allChannels.length;
      revealOsd();
      onSwitchChannel(allChannels[nextIdx]);
    },
    [allChannels, channel.id, onSwitchChannel, revealOsd],
  );

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    revealOsd();
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (typeof el.requestFullscreen === 'function') {
      void el.requestFullscreen();
    }
  }, [revealOsd]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const action = mapKeyEventToRemoteAction(event);
      if (!action) return;

      if (action === 'back') {
        event.preventDefault();
        event.stopPropagation();
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        }
        onClose();
        return;
      }

      if (action === 'playPause') {
        const activeTag = document.activeElement?.tagName;
        if (event.code === 'Space' && (activeTag === 'BUTTON' || activeTag === 'INPUT')) {
          return;
        }
        event.preventDefault();
        togglePlayPause();
        return;
      }

      if (action === 'play') {
        event.preventDefault();
        if (videoRef.current?.paused) void videoRef.current.play();
        revealOsd();
        return;
      }

      if (action === 'pause') {
        event.preventDefault();
        videoRef.current?.pause();
        revealOsd();
        return;
      }

      if (action === 'mute') {
        event.preventDefault();
        toggleMute();
        return;
      }

      if (action === 'channelUp') {
        event.preventDefault();
        zapChannel(-1);
        return;
      }

      if (action === 'channelDown') {
        event.preventDefault();
        zapChannel(1);
        return;
      }

      if (action === 'favorite') {
        event.preventDefault();
        revealOsd();
        onToggleFavorite(channel.id);
        return;
      }

      if (action === 'fullscreen') {
        event.preventDefault();
        toggleFullscreen();
        return;
      }

      revealOsd();
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    channel.id,
    onClose,
    onToggleFavorite,
    revealOsd,
    toggleFullscreen,
    toggleMute,
    togglePlayPause,
    zapChannel,
  ]);

  const showOsd = osdVisible || status !== 'playing' || Boolean(errorInfo);

  return (
    <div
      ref={containerRef}
      className="player-screen"
      role="dialog"
      aria-modal="true"
      aria-label={`Watching ${channel.name}`}
      onMouseMove={revealOsd}
      onTouchStart={revealOsd}
    >
      <video
        ref={videoRef}
        className="player-video"
        playsInline
        onClick={togglePlayPause}
      />

      {status === 'loading' && !errorInfo && (
        <div className="player-center-state" role="status" aria-live="polite">
          <div className="player-spinner" aria-hidden="true" />
          <p className="player-state-title">Tuning {channel.name}</p>
        </div>
      )}

      {errorInfo && (
        <div className="player-error-backdrop">
          <div className="player-error-card" role="alert">
            <h2 className="player-error-title">{errorInfo.title}</h2>
            <p className="player-error-detail">{errorInfo.detail}</p>
            <p className="player-error-hint">{errorInfo.hint}</p>

            <div className="player-error-actions">
              {errorInfo.recoverable && (
                <button
                  id="player-retry-btn"
                  type="button"
                  className="primary-btn"
                  onClick={() => {
                    setErrorInfo(null);
                    setStreamInfo('');
                    setStatus('loading');
                    setRetryToken((t) => t + 1);
                  }}
                >
                  Retry
                </button>
              )}

              {!channel.streamUrl &&
                demoPlayableChannels.map((demoCh) => (
                  <button
                    key={demoCh.id}
                    type="button"
                    className="primary-btn"
                    onClick={() => onSwitchChannel(demoCh)}
                  >
                    <span className="play-glyph">
                      <PlayIcon size={15} />
                    </span>
                    <span>{demoCh.name}</span>
                  </button>
                ))}

              {!channel.streamUrl && (
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    onClose();
                    onOpenImport();
                  }}
                >
                  Import Playlist
                </button>
              )}

              <button
                id="player-error-back-btn"
                type="button"
                className="ghost-btn"
                onClick={onClose}
              >
                Guide
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`player-osd ${showOsd ? 'is-visible' : ''}`}>
        <div className="player-osd-top">
          <button
            ref={backBtnRef}
            id="player-back-guide-btn"
            type="button"
            className="osd-back-btn"
            onClick={onClose}
          >
            <ArrowLeftIcon size={17} />
            <span>Guide</span>
          </button>

          <div className="player-channel-banner">
            <div className="player-banner-meta">
              <span className="player-channel-num">{channel.number}</span>
              <span className="player-channel-name">{channel.name}</span>
              <span className="player-stream-info">
                · {channel.isDemoFootage ? 'Demo Footage' : 'Live'}
                {streamInfo ? ` · ${streamInfo}` : ''}
              </span>
            </div>
            <p className="player-program-line">
              {currentProgram
                ? `${currentProgram.title} · ${formatProgramTimeMeta(currentProgram, nowMs)}`
                : 'Schedule unavailable'}
            </p>
          </div>

          <button
            id="player-favorite-btn"
            type="button"
            className={`osd-icon-btn ${isFavorite ? 'is-favorited' : ''}`}
            aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(channel.id)}
          >
            <StarIcon size={18} filled={isFavorite} />
          </button>
        </div>

        <div className="player-osd-bottom">
          <div className="player-controls-group">
            <button
              id="player-playpause-btn"
              type="button"
              className="osd-icon-btn"
              aria-label={status === 'playing' ? 'Pause' : 'Play'}
              disabled={!channel.streamUrl || Boolean(errorInfo)}
              onClick={togglePlayPause}
            >
              {status === 'playing' ? (
                <PauseIcon size={18} />
              ) : (
                <span className="play-glyph">
                  <PlayIcon size={18} />
                </span>
              )}
            </button>

            <button
              id="player-mute-btn"
              type="button"
              className="osd-icon-btn"
              aria-label={muted ? 'Unmute' : 'Mute'}
              onClick={toggleMute}
            >
              <VolumeIcon size={18} muted={muted} />
            </button>

            <input
              id="player-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              aria-label="Volume"
              className="player-volume-slider"
              style={
                {
                  '--slider-pct': `${Math.round((muted ? 0 : volume) * 100)}%`,
                } as CSSProperties
              }
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
            />

            {muted && status === 'playing' && (
              <button
                type="button"
                className="osd-unmute-hint"
                onClick={toggleMute}
              >
                Unmute
              </button>
            )}
          </div>

          <div className="player-controls-group">
            {allChannels.length > 1 && (
              <div className="osd-channel-rocker" role="group" aria-label="Change Channel">
                <button
                  id="player-ch-prev-btn"
                  type="button"
                  className="osd-icon-btn"
                  aria-label="Previous Channel"
                  onClick={() => zapChannel(-1)}
                >
                  <ChevronUpIcon size={18} />
                </button>
                <span className="osd-rocker-label">CH</span>
                <button
                  id="player-ch-next-btn"
                  type="button"
                  className="osd-icon-btn"
                  aria-label="Next Channel"
                  onClick={() => zapChannel(1)}
                >
                  <ChevronDownIcon size={18} />
                </button>
              </div>
            )}

            <button
              id="player-fullscreen-btn"
              type="button"
              className="osd-icon-btn"
              aria-label="Toggle Fullscreen"
              onClick={toggleFullscreen}
            >
              <FullscreenIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
