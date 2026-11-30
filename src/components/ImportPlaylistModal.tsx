import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { buildSampleM3uText, parseM3uPlaylist } from '../core/m3uParser';
import type { Channel, ImportedPlaylist } from '../core/types';
import { CloseIcon } from './Icons';

interface ImportPlaylistModalProps {
  isOpen: boolean;
  existingPlaylist: ImportedPlaylist | null;
  onImport: (playlist: ImportedPlaylist) => void;
  onClearPlaylist: () => void;
  onClose: () => void;
}

export function ImportPlaylistModal({
  isOpen,
  existingPlaylist,
  onImport,
  onClearPlaylist,
  onClose,
}: ImportPlaylistModalProps) {
  const [pasteText, setPasteText] = useState('');
  const [playlistName, setPlaylistName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => closeBtnRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  if (!isOpen) return null;

  const commitParsedChannels = (channels: Channel[], parseWarnings: string[], name: string) => {
    if (channels.length === 0) {
      setErrorMessage(parseWarnings[0] ?? 'No valid channels were found in that playlist.');
      setWarnings(parseWarnings.slice(1));
      return;
    }

    onImport({
      name: name.trim() || 'My Playlist',
      importedAtMs: Date.now(),
      channels,
    });
    setPasteText('');
    setPlaylistName('');
    setErrorMessage(null);
    setWarnings([]);
    onClose();
  };

  const handleFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseM3uPlaylist(text);
      const cleanName = file.name.replace(/\.(m3u8?|txt)$/i, '') || 'Imported Playlist';
      commitParsedChannels(result.channels, result.warnings, playlistName || cleanName);
    } catch {
      setErrorMessage('Could not read the selected file. Choose a plain text .m3u or .m3u8 file.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handlePasteSubmit = () => {
    if (!pasteText.trim()) {
      setErrorMessage('Paste M3U playlist lines below or select a local file.');
      return;
    }
    const result = parseM3uPlaylist(pasteText);
    commitParsedChannels(result.channels, result.warnings, playlistName || 'My Playlist');
  };

  const handleDownloadSample = () => {
    const text = buildSampleM3uText(window.location.origin);
    const blob = new Blob([text], { type: 'audio/x-mpegurl;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'airloom-sample.m3u';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="import-modal-title" className="modal-title">
              Import Playlist
            </h2>
            <p className="modal-subtitle">
              Playlist contents and stream URLs stay local to this browser.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            id="import-modal-close"
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {existingPlaylist && (
          <div className="current-playlist-bar">
            <div>
              <p className="current-playlist-name">{existingPlaylist.name}</p>
              <p className="current-playlist-meta">
                Saved locally · {existingPlaylist.channels.length}
              </p>
            </div>
            <button
              id="clear-playlist-btn"
              type="button"
              className="ghost-btn is-danger"
              onClick={() => {
                onClearPlaylist();
                onClose();
              }}
            >
              Remove
            </button>
          </div>
        )}

        <div
          className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <p className="dropzone-title">Local M3U File</p>
          <p className="dropzone-hint">
            Drop an .m3u or .m3u8 file here. Channels without guide data show “Schedule unavailable.”
          </p>
          <div className="dropzone-actions">
            <button
              id="choose-m3u-file-btn"
              type="button"
              className="primary-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose File
            </button>
            <button
              id="download-sample-m3u-btn"
              type="button"
              className="ghost-btn"
              onClick={handleDownloadSample}
            >
              Download Sample
            </button>
          </div>
          <input
            ref={fileInputRef}
            id="m3u-file-input"
            type="file"
            accept=".m3u,.m3u8,audio/x-mpegurl,application/vnd.apple.mpegurl,text/plain"
            className="sr-only"
            onChange={handleFileChange}
          />
        </div>

        <div className="modal-divider">
          <span>Or Paste M3U</span>
        </div>

        <div className="form-field">
          <label htmlFor="playlist-name-input" className="field-label">
            Playlist Name
          </label>
          <input
            id="playlist-name-input"
            type="text"
            className="text-input"
            placeholder="Living Room"
            value={playlistName}
            onChange={(e) => setPlaylistName(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="playlist-paste-input" className="field-label">
            M3U Text
          </label>
          <textarea
            id="playlist-paste-input"
            className="text-area"
            rows={4}
            placeholder={'#EXTM3U\n#EXTINF:-1 tvg-chno="1",Channel Name\nhttps://example.com/live/stream.m3u8'}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
        </div>

        {errorMessage && (
          <p className="inline-notice is-error" role="alert">
            <span>
              <strong>Import failed.</strong> {errorMessage}
            </span>
          </p>
        )}

        {warnings.length > 0 && (
          <ul className="form-warnings">
            {warnings.slice(0, 3).map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        )}

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            id="import-paste-submit-btn"
            type="button"
            className="primary-btn"
            onClick={handlePasteSubmit}
          >
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
