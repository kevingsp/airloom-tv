import {
  formatProgramTimeMeta,
  formatTimeShort,
  getNowAndNext,
  isProgramAiringNow,
} from '../core/guideNavigation';
import type { Channel, Program } from '../core/types';
import { ChannelArtwork } from './ChannelArtwork';
import { PlayIcon, StarIcon } from './Icons';

interface PreviewBandProps {
  channel: Channel | null;
  program: Program | null;
  nowMs: number;
  isFavorite: boolean;
  notice: string | null;
  onWatchChannel: (channel: Channel) => void;
  onToggleFavorite: (channelId: string) => void;
}

export function PreviewBand({
  channel,
  program,
  nowMs,
  isFavorite,
  notice,
  onWatchChannel,
  onToggleFavorite,
}: PreviewBandProps) {
  if (!channel || !program) {
    return (
      <aside className="preview-inspector" aria-label="Program Preview">
        <div className="preview-body">
          <h2 className="preview-title">No Channels in View</h2>
          <p className="preview-description">
            Switch to All Channels or import a local M3U playlist to browse live streams.
          </p>
        </div>
      </aside>
    );
  }

  const airingNow = isProgramAiringNow(program, nowMs);
  const timeMeta = formatProgramTimeMeta(program, nowMs);
  const { next: nextProgram } = getNowAndNext(channel, nowMs);

  const kickerParts = [
    program.category,
    channel.isDemoFootage
      ? 'Demo Footage'
      : program.isDemoSchedule
        ? 'Demo Schedule'
        : channel.group,
  ].filter(Boolean);

  const plateLabel = airingNow
    ? program.isScheduleUnavailable
      ? 'On Air'
      : `On Air · ${Math.max(1, Math.ceil((program.endMs - nowMs) / 60_000))}m left`
    : program.startMs > nowMs
      ? formatTimeShort(program.startMs)
      : 'Ended';

  return (
    <aside className="preview-inspector" aria-label="Program Preview">
      <div className="preview-stage">
        <ChannelArtwork channelId={channel.id} />
        <div className="preview-stage-scrim" aria-hidden="true" />
        <span className={`preview-stage-plate ${airingNow ? 'is-on-air' : ''}`}>
          {plateLabel}
        </span>
        <div className="preview-stage-title-wrap">
          <h2 className="preview-title">{program.title}</h2>
        </div>
      </div>

      <div className="preview-body">
        {kickerParts.length > 0 && (
          <p className="preview-kicker">{kickerParts.join(' · ')}</p>
        )}

        <p className="preview-time">{timeMeta}</p>

        <p className="preview-description">{program.description}</p>

        {notice && (
          <p className="inline-notice" role="status" aria-live="polite">
            <span>
              <strong>Not airing yet.</strong> {notice}
            </span>
          </p>
        )}

        <p className="preview-channel-meta">
          {channel.number} {channel.name}
          {nextProgram && !program.isScheduleUnavailable
            ? ` · Up Next: ${nextProgram.title} at ${formatTimeShort(nextProgram.startMs)}`
            : ''}
        </p>

        <div className="preview-actions">
          <button
            id="preview-watch-btn"
            type="button"
            className={`primary-btn ${!airingNow ? 'is-secondary' : ''}`}
            onClick={() => onWatchChannel(channel)}
          >
            <span className="play-glyph">
              <PlayIcon size={15} />
            </span>
            <span>{airingNow ? 'Watch' : 'Watch Live'}</span>
          </button>

          <button
            id="preview-favorite-btn"
            type="button"
            className={`ghost-btn ${isFavorite ? 'is-favorited' : ''}`}
            aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(channel.id)}
          >
            <StarIcon size={16} filled={isFavorite} />
            <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
