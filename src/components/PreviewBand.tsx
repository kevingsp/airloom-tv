import { formatProgramTimeMeta, isProgramAiringNow } from '../core/guideNavigation';
import type { Channel, Program } from '../core/types';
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
      <section className="preview-band" aria-label="Program Preview">
        <div className="preview-content">
          <h2 className="preview-title">No Channels in View</h2>
          <p className="preview-description">
            Switch to All channels or import a local M3U playlist to browse live streams.
          </p>
        </div>
      </section>
    );
  }

  const airingNow = isProgramAiringNow(program, nowMs);
  const timeMeta = formatProgramTimeMeta(program, nowMs);
  const sourceTag = channel.isDemoFootage
    ? 'Demo Footage'
    : program.isDemoSchedule
      ? 'Demo Schedule'
      : channel.group || null;

  return (
    <section className="preview-band" aria-label="Program Preview">
      <div className="preview-content">
        <p className="preview-meta-line">
          <span>
            {channel.number} · {channel.name}
          </span>
          <span className="preview-meta-dot" aria-hidden="true">·</span>
          {airingNow ? (
            <span className="live-status">
              <span className="live-dot" aria-hidden="true" />
              On Now
            </span>
          ) : program.startMs > nowMs ? (
            <span>Up Next</span>
          ) : (
            <span>Earlier</span>
          )}
          {sourceTag && (
            <>
              <span className="preview-meta-dot" aria-hidden="true">·</span>
              <span>{sourceTag}</span>
            </>
          )}
        </p>

        <h2 className="preview-title">{program.title}</h2>

        <p className="preview-time">
          {timeMeta}
          {program.category ? ` · ${program.category}` : ''}
        </p>

        <p className="preview-description">{program.description}</p>

        {notice && (
          <p className="preview-notice" role="status" aria-live="polite">
            {notice}
          </p>
        )}
      </div>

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
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite(channel.id)}
        >
          <StarIcon size={15} filled={isFavorite} />
          <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
        </button>
      </div>
    </section>
  );
}
