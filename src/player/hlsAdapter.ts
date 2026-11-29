import Hls, { type ErrorData } from 'hls.js';
import type { PlaybackErrorInfo } from '../core/types';

export interface PlayerSessionCallbacks {
  onStatusChange: (status: 'loading' | 'playing' | 'paused' | 'error') => void;
  onStreamInfo: (info: string) => void;
  onError: (error: PlaybackErrorInfo) => void;
}

export interface PlayerSessionHandle {
  destroy: () => void;
}

function classifyUrlIssue(url: string): PlaybackErrorInfo | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return {
      title: 'No stream URL configured',
      detail: 'This channel does not have a playable stream address attached.',
      hint: 'Switch to a channel with demo footage or import an M3U playlist with HLS stream URLs.',
      recoverable: false,
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('rtsp://') ||
    lower.startsWith('rtmp://') ||
    lower.startsWith('udp://') ||
    lower.startsWith('mms://')
  ) {
    const proto = trimmed.split('://')[0].toUpperCase();
    return {
      title: `${proto} streams cannot play in a web browser`,
      detail: 'Web browsers require HTTP Live Streaming (HLS .m3u8) or standard HTTP video streams.',
      hint: 'Use an HLS (.m3u8) stream URL from your provider or play this feed in a native TV client.',
      recoverable: false,
    };
  }

  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    lower.startsWith('http://')
  ) {
    return {
      title: 'Blocked by browser mixed-content security',
      detail: 'This page is loaded over HTTPS, so the browser blocks insecure http:// stream URLs.',
      hint: 'Use an https:// HLS stream URL in your playlist, or run Airloom locally over HTTP.',
      recoverable: false,
    };
  }

  return null;
}

function classifyHlsError(data: ErrorData, url: string): PlaybackErrorInfo {
  const statusCode = data.response?.code;

  if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
    if (statusCode === 404 || statusCode === 410) {
      return {
        title: `Stream unavailable (HTTP ${statusCode})`,
        detail: 'The remote server reported that this playlist or media segment does not exist.',
        hint: 'Check that the channel is currently broadcasting or verify the stream URL in your M3U file.',
        recoverable: true,
      };
    }
    if (statusCode === 401 || statusCode === 403) {
      return {
        title: `Stream rejected access (HTTP ${statusCode})`,
        detail: 'The stream host denied the browser’s request (expired token, geo-block, or referer policy).',
        hint: 'Re-export a fresh M3U playlist from your provider if your stream tokens expire.',
        recoverable: true,
      };
    }
    if (statusCode === 0 || !statusCode) {
      const isCrossOrigin =
        url.startsWith('http://') || url.startsWith('https://');
      return {
        title: 'Could not reach the stream',
        detail: isCrossOrigin
          ? 'The stream server either timed out or blocked cross-origin browser playback (CORS).'
          : 'The stream manifest could not be fetched.',
        hint: 'Some IPTV hosts block browser CORS requests even when native TV apps can play them. Try Retry or choose another channel.',
        recoverable: true,
      };
    }
    return {
      title: `Network error (HTTP ${statusCode})`,
      detail: `Playback interrupted while loading ${data.details}.`,
      hint: 'Check your network connection and select Retry.',
      recoverable: true,
    };
  }

  if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
    return {
      title: 'Unsupported video or audio format',
      detail: `The browser could not decode this media stream (${data.details}).`,
      hint: 'Web playback works best with H.264 video and AAC audio inside HLS (.m3u8). Raw MPEG-TS or AC-3 audio may require a native player.',
      recoverable: true,
    };
  }

  return {
    title: 'Playback failed',
    detail: `Unexpected player error (${data.details}).`,
    hint: 'Try reloading the stream or press Escape to return to the guide.',
    recoverable: true,
  };
}

function isLikelyHlsUrl(url: string): boolean {
  const lower = url.toLowerCase().split('?')[0];
  return (
    lower.endsWith('.m3u8') ||
    lower.endsWith('.m3u') ||
    lower.includes('/hls/') ||
    lower.includes('m3u8') ||
    (!lower.endsWith('.mp4') && !lower.endsWith('.webm') && !lower.endsWith('.ogg'))
  );
}

export function attachStreamToVideo(
  video: HTMLVideoElement,
  url: string,
  options: { loop?: boolean },
  callbacks: PlayerSessionCallbacks,
): PlayerSessionHandle {
  let destroyed = false;
  let hls: Hls | null = null;
  let mediaRecoveryAttempted = false;

  const urlError = classifyUrlIssue(url);
  if (urlError) {
    callbacks.onStatusChange('error');
    callbacks.onError(urlError);
    return { destroy: () => {} };
  }

  callbacks.onStatusChange('loading');
  video.loop = Boolean(options.loop);

  const attemptPlay = () => {
    if (destroyed) return;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (destroyed) return;
        // Autoplay with audio may be blocked before user gesture; try muted fallback cleanly.
        if (!video.muted) {
          video.muted = true;
          video.play().catch(() => {
            if (!destroyed) callbacks.onStatusChange('paused');
          });
        } else {
          callbacks.onStatusChange('paused');
        }
      });
    }
  };

  const handlePlaying = () => {
    if (!destroyed) callbacks.onStatusChange('playing');
  };
  const handlePause = () => {
    if (!destroyed && !video.ended) callbacks.onStatusChange('paused');
  };
  const handleWaiting = () => {
    if (!destroyed) callbacks.onStatusChange('loading');
  };
  const handleNativeError = () => {
    if (destroyed || hls) return;
    callbacks.onStatusChange('error');
    callbacks.onError({
      title: 'Browser could not play this stream',
      detail: 'The media source returned an error or uses a codec unsupported by this browser.',
      hint: 'Verify that the URL points to a browser-compatible HLS (.m3u8) or MP4 stream.',
      recoverable: true,
    });
  };

  video.addEventListener('playing', handlePlaying);
  video.addEventListener('pause', handlePause);
  video.addEventListener('waiting', handleWaiting);
  video.addEventListener('error', handleNativeError);

  const useHls = isLikelyHlsUrl(url);

  if (useHls && Hls.isSupported()) {
    hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true,
      backBufferLength: 30,
      manifestLoadingTimeOut: 10000,
      fragLoadingTimeOut: 10000,
    });

    hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
      if (destroyed) return;
      const level = data.levels[0];
      const resolution =
        level && level.height ? `${level.height}p · HLS` : 'HLS Stream';
      callbacks.onStreamInfo(resolution);
      attemptPlay();
    });

    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (destroyed || !data.fatal) return;

      if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRecoveryAttempted && hls) {
        mediaRecoveryAttempted = true;
        hls.recoverMediaError();
        return;
      }

      callbacks.onStatusChange('error');
      callbacks.onError(classifyHlsError(data, url));
      hls?.destroy();
      hls = null;
    });

    hls.loadSource(url);
    hls.attachMedia(video);
  } else if (useHls && video.canPlayType('application/vnd.apple.mpegurl')) {
    callbacks.onStreamInfo('Native HLS');
    video.src = url;
    attemptPlay();
  } else {
    callbacks.onStreamInfo('Direct Video');
    video.src = url;
    attemptPlay();
  }

  return {
    destroy: () => {
      destroyed = true;
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('error', handleNativeError);
      if (hls) {
        hls.destroy();
        hls = null;
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
    },
  };
}
