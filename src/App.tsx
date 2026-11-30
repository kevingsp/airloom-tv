import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChannelNotch } from './components/ChannelNotch';
import { GuideGrid } from './components/GuideGrid';
import { HeaderBar } from './components/HeaderBar';
import { ImportPlaylistModal } from './components/ImportPlaylistModal';
import { MobileGuideList } from './components/MobileGuideList';
import { PlayerOverlay } from './components/PlayerOverlay';
import { PreviewBand } from './components/PreviewBand';
import {
  buildDemoChannels,
  createGuideWindow,
  ensureChannelPrograms,
} from './core/demoGuide';
import {
  formatTimeShort,
  getProgramAtTime,
  getTimelineX,
  isProgramAiringNow,
  moveFocusInGuide,
  resolveInitialFocus,
} from './core/guideNavigation';
import { mapKeyEventToRemoteAction, registerTvRemoteKeys } from './core/remoteKeys';
import {
  loadFavoriteIds,
  loadImportedPlaylist,
  saveFavoriteIds,
  saveImportedPlaylist,
} from './core/storage';
import type {
  Channel,
  FocusTarget,
  GuideFilter,
  ImportedPlaylist,
  Program,
  SourceView,
} from './core/types';

function useIsPhoneViewport(): boolean {
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsPhone(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isPhone;
}

export function App() {
  const isPhone = useIsPhoneViewport();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [guideWindow] = useState(() => createGuideWindow(Date.now()));

  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => loadFavoriteIds());
  const [importedPlaylist, setImportedPlaylist] = useState<ImportedPlaylist | null>(() =>
    loadImportedPlaylist(),
  );
  const [sourceView, setSourceView] = useState<SourceView>(() =>
    loadImportedPlaylist() ? 'imported' : 'demo',
  );
  const [filter, setFilter] = useState<GuideFilter>('all');

  const [focusedTarget, setFocusedTarget] = useState<FocusTarget | null>(null);
  const [activePlayerChannelId, setActivePlayerChannelId] = useState<string | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isNotchOpen, setIsNotchOpen] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const guideScrollRef = useRef<HTMLDivElement | null>(null);
  const savedScrollRef = useRef<{ left: number; top: number } | null>(null);
  const returnFocusRef = useRef<FocusTarget | null>(null);

  // Register Smart TV remote keys (e.g., Samsung Tizen) on startup.
  useEffect(() => {
    registerTvRemoteKeys();
  }, []);

  // Keep local clock and "now" line live.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const demoChannels = useMemo(
    () => buildDemoChannels(guideWindow),
    [guideWindow],
  );

  const demoPlayableChannels = useMemo(
    () => demoChannels.filter((c) => Boolean(c.streamUrl)),
    [demoChannels],
  );

  const sourceChannels = useMemo(() => {
    if (sourceView === 'imported' && importedPlaylist) {
      return importedPlaylist.channels.map((ch) =>
        ensureChannelPrograms(ch, guideWindow),
      );
    }
    return demoChannels;
  }, [demoChannels, guideWindow, importedPlaylist, sourceView]);

  const visibleChannels = useMemo(() => {
    if (filter === 'favorites') {
      return sourceChannels.filter((c) => favoriteIds.has(c.id));
    }
    return sourceChannels;
  }, [favoriteIds, filter, sourceChannels]);

  const favoriteCountInSource = useMemo(
    () => sourceChannels.filter((c) => favoriteIds.has(c.id)).length,
    [favoriteIds, sourceChannels],
  );

  // Derive a valid focus target whenever channels or filters change.
  const effectiveFocus = useMemo((): FocusTarget | null => {
    if (visibleChannels.length === 0) return null;
    if (focusedTarget) {
      const ch = visibleChannels.find((c) => c.id === focusedTarget.channelId);
      if (ch && ch.programs.some((p) => p.id === focusedTarget.programId)) {
        return focusedTarget;
      }
    }
    return resolveInitialFocus(visibleChannels, nowMs);
  }, [focusedTarget, nowMs, visibleChannels]);

  const focusedPair = useMemo((): { channel: Channel | null; program: Program | null } => {
    if (!effectiveFocus) return { channel: null, program: null };
    const channel = visibleChannels.find((c) => c.id === effectiveFocus.channelId) ?? null;
    if (!channel) return { channel: null, program: null };
    const program =
      channel.programs.find((p) => p.id === effectiveFocus.programId) ??
      channel.programs[0] ??
      null;
    return { channel, program };
  }, [effectiveFocus, visibleChannels]);

  const activePlayerChannel = useMemo(() => {
    if (!activePlayerChannelId) return null;
    return (
      sourceChannels.find((c) => c.id === activePlayerChannelId) ??
      demoChannels.find((c) => c.id === activePlayerChannelId) ??
      null
    );
  }, [activePlayerChannelId, demoChannels, sourceChannels]);

  const handleToggleFavorite = useCallback((channelId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(channelId)) {
        next.delete(channelId);
      } else {
        next.add(channelId);
      }
      saveFavoriteIds(next);
      return next;
    });
  }, []);

  const openPlayerForChannel = useCallback(
    (channel: Channel) => {
      // Save exact scroll & focus position so Escape returns right here.
      if (guideScrollRef.current) {
        savedScrollRef.current = {
          left: guideScrollRef.current.scrollLeft,
          top: guideScrollRef.current.scrollTop,
        };
      }
      returnFocusRef.current = effectiveFocus;
      setPreviewNotice(null);
      setActivePlayerChannelId(channel.id);
    },
    [effectiveFocus],
  );

  const handleClosePlayer = useCallback(() => {
    setActivePlayerChannelId(null);
    const savedTarget = returnFocusRef.current;
    const savedScroll = savedScrollRef.current;

    if (savedTarget) {
      setFocusedTarget(savedTarget);
    }

    window.requestAnimationFrame(() => {
      const scroller = guideScrollRef.current;
      if (scroller && savedScroll) {
        scroller.scrollLeft = savedScroll.left;
        scroller.scrollTop = savedScroll.top;
      }
      if (savedTarget) {
        const selector = `[data-cell-key="${CSS.escape(
          `${savedTarget.channelId}::${savedTarget.programId}`,
        )}"]`;
        const el =
          document.querySelector<HTMLElement>(selector) ??
          document.getElementById(`mobile-card-${savedTarget.channelId}`);
        el?.focus({ preventScroll: true });
      }
    });
  }, []);

  const handleFocusProgram = useCallback(
    (channel: Channel, program: Program, anchorTimeMs?: number) => {
      setPreviewNotice(null);
      setFocusedTarget({
        channelId: channel.id,
        programId: program.id,
        anchorTimeMs: anchorTimeMs ?? nowMs,
      });
    },
    [nowMs],
  );

  const handleActivateProgram = useCallback(
    (channel: Channel, program: Program) => {
      if (isProgramAiringNow(program, nowMs)) {
        openPlayerForChannel(channel);
        return;
      }

      if (program.startMs > nowMs) {
        setPreviewNotice(
          `${program.title} starts at ${formatTimeShort(program.startMs)}. Select Watch Live to tune to ${channel.name}.`,
        );
      } else {
        setPreviewNotice(
          `${program.title} has ended. Select Watch Live to tune to ${channel.name}.`,
        );
      }
    },
    [nowMs, openPlayerForChannel],
  );

  const handleJumpToNow = useCallback(() => {
    setPreviewNotice(null);
    const scroller = guideScrollRef.current;
    if (scroller) {
      const nowX = getTimelineX(nowMs, guideWindow);
      scroller.scrollTo({
        left: Math.max(0, nowX - 140),
        behavior: 'smooth',
      });
    }

    setFocusedTarget((prev) => {
      const targetChannel =
        (prev && visibleChannels.find((c) => c.id === prev.channelId)) ||
        visibleChannels[0];
      if (!targetChannel) return prev;
      const nowProg = getProgramAtTime(targetChannel, nowMs);
      if (!nowProg) return prev;
      return {
        channelId: targetChannel.id,
        programId: nowProg.id,
        anchorTimeMs: nowMs,
      };
    });
  }, [guideWindow, nowMs, visibleChannels]);

  const handleImportPlaylist = useCallback((playlist: ImportedPlaylist) => {
    setImportedPlaylist(playlist);
    saveImportedPlaylist(playlist);
    setSourceView('imported');
    setFilter('all');
    setPreviewNotice(null);
  }, []);

  const handleClearPlaylist = useCallback(() => {
    setImportedPlaylist(null);
    saveImportedPlaylist(null);
    setSourceView('demo');
    setFilter('all');
  }, []);

  const handleJumpToChannel = useCallback(
    (channel: Channel) => {
      setPreviewNotice(null);
      const targetProgram = getProgramAtTime(channel, nowMs);
      if (!targetProgram) return;
      setFocusedTarget({
        channelId: channel.id,
        programId: targetProgram.id,
        anchorTimeMs: nowMs,
      });
      const scroller = guideScrollRef.current;
      if (scroller) {
        const nowX = getTimelineX(nowMs, guideWindow);
        scroller.scrollTo({
          left: Math.max(0, nowX - 140),
          behavior: 'smooth',
        });
      }
    },
    [guideWindow, nowMs],
  );

  const isGuideActive = !activePlayerChannel && !isImportOpen && !isNotchOpen;

  // Global keyboard & TV D-pad navigation for the guide, notch, and import modal.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activePlayerChannel) return;

      const targetEl = event.target as HTMLElement | null;
      const isTextInput =
        targetEl?.tagName === 'INPUT' ||
        targetEl?.tagName === 'TEXTAREA' ||
        targetEl?.isContentEditable;

      if (!isImportOpen && !isNotchOpen && !isTextInput && event.key === '/') {
        event.preventDefault();
        setIsNotchOpen(true);
        return;
      }

      const action = mapKeyEventToRemoteAction(event);
      if (!action) return;

      if (isImportOpen) {
        if (action === 'back') {
          event.preventDefault();
          setIsImportOpen(false);
        }
        return;
      }

      if (isNotchOpen) {
        if (action === 'back') {
          event.preventDefault();
          setIsNotchOpen(false);
        }
        return;
      }

      if (isTextInput) return;

      const isOnGridCell = Boolean(
        targetEl?.closest('.guide-scroll') || targetEl?.closest('.mobile-guide-list'),
      );

      if (
        action === 'up' ||
        action === 'down' ||
        action === 'left' ||
        action === 'right'
      ) {
        if (
          (action === 'left' || action === 'right') &&
          targetEl?.closest('.top-bar')
        ) {
          return;
        }
        if (action === 'down' && targetEl?.closest('.top-bar') && effectiveFocus) {
          event.preventDefault();
          const selector = `[data-cell-key="${CSS.escape(
            `${effectiveFocus.channelId}::${effectiveFocus.programId}`,
          )}"]`;
          document.querySelector<HTMLElement>(selector)?.focus();
          return;
        }

        event.preventDefault();
        const effectiveDir =
          isPhone && (action === 'left' || action === 'right') ? null : action;
        if (!effectiveDir) return;

        setPreviewNotice(null);
        setFocusedTarget((prev) =>
          moveFocusInGuide(visibleChannels, prev ?? effectiveFocus, effectiveDir, nowMs),
        );
        return;
      }

      if (action === 'select' && isOnGridCell && focusedPair.channel && focusedPair.program) {
        event.preventDefault();
        handleActivateProgram(focusedPair.channel, focusedPair.program);
        return;
      }

      if (action === 'favorite' && focusedPair.channel) {
        event.preventDefault();
        handleToggleFavorite(focusedPair.channel.id);
        return;
      }

      if (action === 'jumpNow') {
        event.preventDefault();
        handleJumpToNow();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePlayerChannel,
    effectiveFocus,
    focusedPair.channel,
    focusedPair.program,
    handleActivateProgram,
    handleJumpToNow,
    handleToggleFavorite,
    isImportOpen,
    isNotchOpen,
    isPhone,
    nowMs,
    visibleChannels,
  ]);

  return (
    <div className="app-shell">
      <h1 className="sr-only">Airloom · Live TV Guide</h1>

      <HeaderBar
        nowMs={nowMs}
        filter={filter}
        favoriteCount={favoriteCountInSource}
        sourceView={sourceView}
        importedPlaylist={importedPlaylist}
        onFilterChange={setFilter}
        onSourceChange={(nextSource) => {
          setSourceView(nextSource);
          setPreviewNotice(null);
        }}
        onJumpToNow={handleJumpToNow}
        onOpenImport={() => setIsImportOpen(true)}
      />

      <main className="app-main">
        {visibleChannels.length === 0 ? (
          <section className="empty-guide-state" aria-label="Empty Channel View">
            <h2 className="empty-guide-title">
              {filter === 'favorites'
                ? 'No Favorites Yet'
                : 'No Channels Loaded'}
            </h2>
            <p className="empty-guide-desc">
              {filter === 'favorites'
                ? 'Star any channel to keep your favorites saved on this device.'
                : 'Import a local M3U playlist or return to the preloaded demo guide.'}
            </p>
            <div className="empty-guide-actions">
              {filter === 'favorites' && (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => setFilter('all')}
                >
                  Show All
                </button>
              )}
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setIsImportOpen(true)}
              >
                Import Playlist
              </button>
            </div>
          </section>
        ) : isPhone ? (
          <MobileGuideList
            channels={visibleChannels}
            nowMs={nowMs}
            focusedTarget={effectiveFocus}
            favoriteIds={favoriteIds}
            isActiveSurface={isGuideActive}
            onFocusProgram={handleFocusProgram}
            onActivateProgram={handleActivateProgram}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : (
          <div className="guide-workspace">
            <GuideGrid
              channels={visibleChannels}
              guideWindow={guideWindow}
              nowMs={nowMs}
              focusedTarget={effectiveFocus}
              favoriteIds={favoriteIds}
              scrollContainerRef={guideScrollRef}
              isActiveSurface={isGuideActive}
              onFocusProgram={handleFocusProgram}
              onActivateProgram={handleActivateProgram}
              onToggleFavorite={handleToggleFavorite}
            />
            <PreviewBand
              channel={focusedPair.channel}
              program={focusedPair.program}
              nowMs={nowMs}
              isFavorite={
                focusedPair.channel ? favoriteIds.has(focusedPair.channel.id) : false
              }
              notice={previewNotice}
              onWatchChannel={openPlayerForChannel}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        )}
      </main>

      {!activePlayerChannel && !isImportOpen && visibleChannels.length > 0 && (
        <ChannelNotch
          channels={visibleChannels}
          nowMs={nowMs}
          isOpen={isNotchOpen}
          onOpenChange={setIsNotchOpen}
          onJumpToChannel={handleJumpToChannel}
        />
      )}

      {activePlayerChannel && (
        <PlayerOverlay
          key={activePlayerChannel.id}
          channel={activePlayerChannel}
          allChannels={visibleChannels.length > 0 ? visibleChannels : sourceChannels}
          demoPlayableChannels={demoPlayableChannels}
          nowMs={nowMs}
          isFavorite={favoriteIds.has(activePlayerChannel.id)}
          onClose={handleClosePlayer}
          onSwitchChannel={(nextCh) => setActivePlayerChannelId(nextCh.id)}
          onToggleFavorite={handleToggleFavorite}
          onOpenImport={() => setIsImportOpen(true)}
        />
      )}

      {isImportOpen && (
        <ImportPlaylistModal
          isOpen={isImportOpen}
          existingPlaylist={importedPlaylist}
          onImport={handleImportPlaylist}
          onClearPlaylist={handleClearPlaylist}
          onClose={() => setIsImportOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
