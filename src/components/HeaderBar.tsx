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
        <span className="top-bar-clock" aria-label="Current Local Time">
          {formatTimeShort(nowMs)}
        </span>
      </div>

      <nav className="top-bar-controls" aria-label="Guide Controls">
        {importedPlaylist && (
          <>
            <div className="nav-tabs" role="group" aria-label="Channel Source">
              <button
                id="source-imported-btn"
                type="button"
                className={`nav-tab ${sourceView === 'imported' ? 'is-active' : ''}`}
                aria-pressed={sourceView === 'imported'}
                onClick={() => onSourceChange('imported')}
                title={importedPlaylist.name}
              >
                <span className="nav-label-truncate">{importedPlaylist.name}</span>
                <span className="nav-tab-count">{importedPlaylist.channels.length}</span>
              </button>
              <button
                id="source-demo-btn"
                type="button"
                className={`nav-tab ${sourceView === 'demo' ? 'is-active' : ''}`}
                aria-pressed={sourceView === 'demo'}
                onClick={() => onSourceChange('demo')}
              >
                Demo
              </button>
            </div>
            <span className="top-bar-sep desktop-only" aria-hidden="true" />
          </>
        )}

        <div className="nav-tabs" role="group" aria-label="Channel Filter">
          <button
            id="filter-all-btn"
            type="button"
            className={`nav-tab ${filter === 'all' ? 'is-active' : ''}`}
            aria-pressed={filter === 'all'}
            onClick={() => onFilterChange('all')}
          >
            All
          </button>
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
        </div>

        <span className="top-bar-sep desktop-only" aria-hidden="true" />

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
      </nav>
    </header>
  );
}
