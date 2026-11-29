export type RemoteAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'select'
  | 'back'
  | 'playPause'
  | 'play'
  | 'pause'
  | 'mute'
  | 'channelUp'
  | 'channelDown'
  | 'favorite'
  | 'jumpNow'
  | 'fullscreen';

/**
 * Normalizes desktop keyboard events alongside Smart TV remote key codes
 * (Samsung Tizen, Android TV / Google TV, WebOS, and browser media keys).
 */
export function mapKeyEventToRemoteAction(event: KeyboardEvent): RemoteAction | null {
  const { key, code, keyCode } = event;

  // Samsung Tizen Back (10009), Android TV Back, standard Escape
  if (
    key === 'Escape' ||
    key === 'BrowserBack' ||
    key === 'GoBack' ||
    key === 'XF86Back' ||
    keyCode === 10009 ||
    keyCode === 461 // LG WebOS Back
  ) {
    return 'back';
  }

  if (key === 'ArrowUp' || key === 'Up' || keyCode === 38) return 'up';
  if (key === 'ArrowDown' || key === 'Down' || keyCode === 40) return 'down';
  if (key === 'ArrowLeft' || key === 'Left' || keyCode === 37) return 'left';
  if (key === 'ArrowRight' || key === 'Right' || keyCode === 39) return 'right';

  // Enter / D-pad center / OK
  if (key === 'Enter' || key === 'Select' || keyCode === 13 || keyCode === 23) {
    return 'select';
  }

  // TV media transport keys
  if (key === 'MediaPlayPause' || keyCode === 10252 || code === 'Space') {
    return 'playPause';
  }
  if (key === 'MediaPlay' || keyCode === 415) return 'play';
  if (key === 'MediaPause' || keyCode === 19) return 'pause';
  if (key === 'AudioVolumeMute' || key === 'm' || key === 'M') return 'mute';

  // TV channel rocker keys (Tizen 427/428, Android TV ChannelUp/Down, PageUp/Down)
  if (key === 'ChannelUp' || key === 'PageUp' || key === ']' || keyCode === 427) {
    return 'channelUp';
  }
  if (key === 'ChannelDown' || key === 'PageDown' || key === '[' || keyCode === 428) {
    return 'channelDown';
  }

  // Living-room / desktop shortcuts (and Tizen Red button 403 for favorite)
  if (key === 'f' || key === 'F' || keyCode === 403) return 'favorite';
  if (key === 'n' || key === 'N') return 'jumpNow';
  if (key === 'z' || key === 'Z') return 'fullscreen';

  return null;
}

/**
 * Registers Samsung Tizen remote keys when running inside a Tizen TV Web Engine.
 * Safely no-ops in standard desktop and mobile browsers.
 */
export function registerTvRemoteKeys(): void {
  const win = window as unknown as {
    tizen?: {
      tvinputdevice?: {
        registerKeyBatch?: (keys: string[]) => void;
        registerKey?: (key: string) => void;
      };
    };
  };

  const tvInput = win.tizen?.tvinputdevice;
  if (!tvInput) return;

  const keys = [
    'MediaPlayPause',
    'MediaPlay',
    'MediaPause',
    'ChannelUp',
    'ChannelDown',
    'ColorF0Red',
  ];

  try {
    if (typeof tvInput.registerKeyBatch === 'function') {
      tvInput.registerKeyBatch(keys);
    } else if (typeof tvInput.registerKey === 'function') {
      for (const k of keys) tvInput.registerKey(k);
    }
  } catch {
    // Ignore on platforms where selective keys are unsupported
  }
}
