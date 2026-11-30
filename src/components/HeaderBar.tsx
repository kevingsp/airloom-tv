import { formatTimeShort } from '../core/guideNavigation';
import type { GuideFilter, ImportedPlaylist, SourceView } from '../core/types';
import { AirloomMark } from './AirloomMark';

interface HeaderBarProps {
  nowMs: number;
  filter: GuideFilter;
  favoriteCount: number;
  sourceView: SourceView;
  importedPlaylist: ImportedPlaylist | null;
  onFilterChange: (filter: GuideFilter) => void;
  onSourceChange: (source: SourceView) => void;
  onJumpToNow: () => void;
  onOpenImport: () => void;
}

function formatDateCompact(ms: number): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(ms));
}

export function HeaderBar({
  nowMs,
  filter,
  favoriteCount,
  sourceView,
  importedPlaylist,
  onFilterChange,
  onSourceChange,
  onJumpToNow,
  onOpenImport,
}: HeaderBarProps) {
  return (
    <header className="top-bar" aria-label="Airloom Navigation">
      <div className="top-bar-left">
        <AirloomMark size={28} showWordmark />
      </div>

      <nav className="top-bar-center" aria-label="Guide Views">
        {importedPlaylist && (
          <>
            <button
              id="source-imported-btn"
              type="button"
              className={`nav-tab ${sourceView === 'imported' && filter === 'all' ? 'is-active' : ''}`}
              aria-pressed={sourceView === 'imported' && filter === 'all'}
              onClick={() => {
                onSourceChange('imported');
                onFilterChange('all');
              }}
              title={importedPlaylist.name}
            >
              <span className="nav-label-truncate">{importedPlaylist.name}</span>
              <span className="nav-tab-count">{importedPlaylist.channels.length}</span>
            </button>
            <button
              id="source-demo-btn"
              type="button"
              className={`nav-tab ${sourceView === 'demo' && filter === 'all' ? 'is-active' : ''}`}
              aria-pressed={sourceView === 'demo' && filter === 'all'}
              onClick={() => {
                onSourceChange('demo');
                onFilterChange('all');
              }}
            >
              Demo
            </button>
          </>
        )}

        {!importedPlaylist && (
          <button
            id="filter-all-btn"
            type="button"
            className={`nav-tab ${filter === 'all' ? 'is-active' : ''}`}
            aria-pressed={filter === 'all'}
            onClick={() => onFilterChange('all')}
          >
            All Channels
          </button>
        )}

        <button
          id="filter-favorites-btn"
          type="button"
          className={`nav-tab ${filter === 'favorites' ? 'is-active' : ''}`}
          aria-pressed={filter === 'favorites'}
          onClick={() => onFilterChange('favorites')}
        >
          <span>Favorites</span>
          {favoriteCount > 0 && <span className="nav-tab-count">{favoriteCount}</span>}
        </button>
      </nav>

      <div className="top-bar-right">
        <div className="top-bar-datetime desktop-only" aria-label="Current Local Date and Time">
          <span className="top-bar-date">{formatDateCompact(nowMs)}</span>
          <span className="top-bar-clock">{formatTimeShort(nowMs)}</span>
        </div>

        <button
          id="jump-now-btn"
          type="button"
          className="ghost-btn is-quiet desktop-only"
          onClick={onJumpToNow}
          title="Jump to Now (N)"
        >
          Now
        </button>

        <button
          id="import-m3u-btn"
          type="button"
          className="ghost-btn"
          onClick={onOpenImport}
        >
          {importedPlaylist ? 'Playlist' : 'Import'}
        </button>
      </div>
    </header>
  );
}
