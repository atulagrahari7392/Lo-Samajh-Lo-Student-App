import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ExternalLink,
  FileText,
  Bookmark,
  Share2,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { Material } from '../../types';
import { api } from '../../services/api';
import { BACKEND_ORIGIN } from '../../config/env';
import { useScreenProtection } from '../../utils/screenProtection';
import {
  buildEbookActionUrl,
  parsePdfSource,
  isProtectedPdfMaterial,
  isInteractiveEbookMaterial,
  resolveMaterialFileUrl,
  triggerMaterialDownload,
} from '../../utils/materialViewer';

interface PdfReaderModalProps {
  material: Material | null;
  isOpen: boolean;
  onClose: () => void;
  onBookmarkToggle?: (materialId: string) => void;
}

export const PdfReaderModal: React.FC<PdfReaderModalProps> = ({
  material,
  isOpen,
  onClose,
  onBookmarkToggle,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [copied, setCopied] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(material?.isBookmarked || false);

  useEffect(() => {
    if (material) {
      setIsBookmarked(!!material.isBookmarked);
      setZoomLevel(100);
      // Track view
      api.materials.incrementView(material.id).catch(() => {});
    }
  }, [material]);

  const isProtectedPdf = isProtectedPdfMaterial(material);
  useScreenProtection(Boolean(isOpen && isProtectedPdf));

  useEffect(() => {
    document.body.classList.toggle('reader-modal-open', isOpen);
    return () => {
      document.body.classList.remove('reader-modal-open');
    };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !material) return null;

  const handleDownload = async () => {
    await triggerMaterialDownload(material, () => api.materials.incrementDownload(material.id));
  };

  const handleShare = () => {
    const url = `${BACKEND_ORIGIN}/study-materials/${material.slug || material.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBookmark = async () => {
    try {
      const res = await api.materials.toggleBookmark(material.id);
      if (res.success) {
        setIsBookmarked(res.isBookmarked);
        if (onBookmarkToggle) onBookmarkToggle(material.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Determine PDF Viewer URL / Interactive E-Book mode
  const isInteractiveEbook = isInteractiveEbookMaterial(material);
  const resolvedFileUrl = resolveMaterialFileUrl(material);
  const pdfSource = parsePdfSource(resolvedFileUrl);
  const viewerUrl = isInteractiveEbook ? resolvedFileUrl : pdfSource.previewUrl;

  const totalPages = material.pageCount && material.pageCount > 0 ? material.pageCount : 1;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col h-[100dvh] w-full bg-slate-950 text-white overflow-hidden animate-in fade-in duration-150">
      {/* Top Control Bar with Safe-Area Top Inset */}
      <header
        className="shrink-0 bg-slate-900 border-b border-slate-800"
        style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          {/* Left: Icon + Truncated PDF Title */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#6C63FF]/20 border border-[#6C63FF]/30 flex items-center justify-center text-[#8f88ff] shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <h2 className="flex-1 min-w-0 truncate text-sm sm:text-base font-bold text-white">
              {material.title}
            </h2>
          </div>

          {/* Right: Crisp Non-Overlapping Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Zoom Controls (Desktop only) */}
            <div className="hidden md:flex items-center gap-1 bg-slate-800 rounded-xl px-2 py-1 border border-slate-700">
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.max(50, prev - 15))}
                className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-700 transition"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-slate-200 px-1 min-w-[3rem] text-center">
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel(prev => Math.min(200, prev + 15))}
                className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-700 transition"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(100)}
                className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-700 transition ml-0.5"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Bookmark */}
            <button
              type="button"
              onClick={handleBookmark}
              className={`w-9 h-9 sm:w-auto sm:px-2.5 rounded-xl border transition flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 ${
                isBookmarked
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
              }`}
              title={isBookmarked ? 'Saved to Library' : 'Save / Bookmark'}
              aria-label="Bookmark"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            {/* Share */}
            <button
              type="button"
              onClick={handleShare}
              className="w-9 h-9 sm:w-auto sm:px-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:text-white hover:bg-slate-700 transition flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
              title="Share Link"
              aria-label="Share"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
            </button>

            {/* Download OR Protected View-Only Badge */}
            {isProtectedPdf ? (
              <span
                className="px-2.5 h-9 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold text-[11px] flex items-center gap-1 shrink-0"
                title="Protected View-Only"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Protected View-Only</span>
                <span className="sm:hidden">View-Only</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleDownload}
                className="w-9 h-9 sm:w-auto sm:px-3 rounded-xl bg-gradient-to-r from-[#6C63FF] to-indigo-600 text-white font-bold text-xs shadow-sm hover:brightness-110 transition flex items-center justify-center gap-1.5 shrink-0"
                title="Download PDF"
                aria-label="Download"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </button>
            )}

            {/* Close X */}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 transition flex items-center justify-center shrink-0"
              title="Close (Esc)"
              aria-label="Close reader"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Document Frame */}
      <div className="flex-1 min-h-0 w-full bg-slate-950 overflow-auto flex flex-col">
        {isInteractiveEbook ? (
          material.fullContent ? (
            <div
              className="w-full max-w-4xl mx-auto my-2 sm:my-4 bg-white text-slate-900 rounded-xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-transform duration-150 origin-top"
              style={{ transform: `scale(${zoomLevel / 100})` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-indigo-50/90 border-b border-indigo-100 text-xs">
                <span className="font-semibold text-indigo-800">
                  Interactive Digital E-Book • Online Reading Mode
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={buildEbookActionUrl(resolvedFileUrl, 'print=1')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Save / Print PDF
                  </a>
                  <a
                    href={buildEbookActionUrl(resolvedFileUrl, 'download=1')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-lg bg-white text-slate-700 border border-slate-300 font-semibold hover:bg-slate-100 transition-colors"
                  >
                    Download Offline HTML
                  </a>
                </div>
              </div>
              <div
                className="p-4 sm:p-8 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: material.fullContent }}
              />
            </div>
          ) : (
            <iframe
              src={resolvedFileUrl}
              title={material.title}
              className="w-full flex-1 h-full border-none bg-white"
            />
          )
        ) : (
          <div
            className="relative w-full flex-1 min-h-0 flex flex-col transition-transform duration-150 origin-top"
            style={{ transform: `scale(${zoomLevel / 100})` }}
          >
            <iframe
              src={viewerUrl}
              title={material.title}
              className="w-full flex-1 h-full border-none bg-white"
              allow="fullscreen"
            />
            {isProtectedPdf && pdfSource.isGoogleDrive && (
              <div
                onClick={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onContextMenu={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, width: '64px', height: '64px', zIndex: 20 }}
                title="Protected View-Only: External Pop-out Disabled"
              />
            )}
          </div>
        )}
      </div>

      {/* Bottom Safe-Area Footer */}
      <footer
        className="shrink-0 bg-slate-900 border-t border-slate-800 px-3 py-2.5 flex items-center justify-between gap-3"
        style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
      >
        <span className="text-xs font-medium text-slate-300 truncate min-w-0">
          Page 1 / {totalPages} • {isInteractiveEbook ? 'E-Book' : material.fileType || 'PDF'}
        </span>
        {isProtectedPdf ? (
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold text-xs inline-flex items-center gap-1.5 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Protected View-Only</span>
          </span>
        ) : (
          <a
            href={pdfSource.downloadUrl || resolvedFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-[#6C63FF] hover:bg-[#584fd4] text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 transition active:scale-95"
          >
            <span>Open PDF</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </footer>
    </div>
  );
};
