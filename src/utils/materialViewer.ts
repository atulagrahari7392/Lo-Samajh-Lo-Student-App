import { Material } from '../types';
import { API_URL, BACKEND_ORIGIN, resolveBackendUrl } from '../config/env';

/**
 * Determines whether a study material is a platform-generated interactive HTML E-Book
 * (served via `/api/materials/view/:slug` or inline HTML `fullContent`) rather than a raw PDF binary.
 */
export function isInteractiveEbookMaterial(
  material: Pick<Material, 'fileUrl' | 'fullContent' | 'materialType'>
): boolean {
  const url = (material.fileUrl || '').trim();
  if (url.includes('/api/materials/view/')) {
    return true;
  }
  const hasHtmlBody = Boolean(
    material.fullContent &&
      /(?:class="ebook-document"|<div[\s>]|<h1[\s>]|<section[\s>])/i.test(material.fullContent)
  );
  if (
    hasHtmlBody &&
    !url.toLowerCase().endsWith('.pdf') &&
    !url.includes('drive.google.com') &&
    !url.includes('/uploads/')
  ) {
    return true;
  }
  return Boolean(
    material.materialType === 'E_BOOK' &&
      material.fullContent &&
      !url.toLowerCase().endsWith('.pdf')
  );
}

/**
 * Resolves the viewable URL for a study material against the live Render backend.
 */
export function resolveMaterialFileUrl(
  material: Pick<Material, 'id' | 'slug' | 'fileUrl' | 'fullContent' | 'materialType'>
): string {
  const rawUrl = (material.fileUrl || '').trim();

  if (rawUrl.startsWith('/api/') || rawUrl.startsWith('/uploads/')) {
    return resolveBackendUrl(rawUrl);
  }
  if (!rawUrl && isInteractiveEbookMaterial(material)) {
    return `${API_URL}/materials/view/${encodeURIComponent(material.slug || material.id)}`;
  }
  return rawUrl;
}

/**
 * Appends query parameters to an E-Book view URL (e.g. `print=1` or `download=1`).
 */
export function buildEbookActionUrl(
  baseViewUrl: string,
  queryFlag: 'print=1' | 'download=1'
): string {
  const resolved = resolveBackendUrl(baseViewUrl);
  const sep = resolved.includes('?') ? '&' : '?';
  return `${resolved}${sep}${queryFlag}`;
}

export interface ParsedPdfSource {
  isGoogleDrive: boolean;
  fileId: string | null;
  previewUrl: string;
  downloadUrl: string;
}

/**
 * Parses a Google Drive share/view/download link or direct PDF URL into preview & download URLs.
 */
export function parsePdfSource(resolvedUrl: string): ParsedPdfSource {
  if (!resolvedUrl) {
    return { isGoogleDrive: false, fileId: null, previewUrl: '', downloadUrl: '' };
  }

  const absoluteUrl = resolveBackendUrl(resolvedUrl);

  if (absoluteUrl.includes('drive.google.com') || absoluteUrl.includes('docs.google.com')) {
    const match =
      absoluteUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
      absoluteUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    const fileId = match?.[1] || null;
    if (fileId) {
      return {
        isGoogleDrive: true,
        fileId,
        previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      };
    }
    return {
      isGoogleDrive: true,
      fileId: null,
      previewUrl: absoluteUrl.replace(/\/view(\?.*)?$/, '/preview'),
      downloadUrl: absoluteUrl,
    };
  }

  // Interactive HTML E-books load directly in WebView iframe
  if (absoluteUrl.includes('/api/materials/view/')) {
    return {
      isGoogleDrive: false,
      fileId: null,
      previewUrl: absoluteUrl,
      downloadUrl: absoluteUrl,
    };
  }

  const publicUrl = absoluteUrl.startsWith('http')
    ? absoluteUrl
    : `${BACKEND_ORIGIN}${absoluteUrl.startsWith('/') ? '' : '/'}${absoluteUrl}`;

  // Android WebView lacks a built-in PDF plugin, so wrap PDFs via Google Docs Viewer
  return {
    isGoogleDrive: false,
    fileId: null,
    previewUrl: `https://docs.google.com/viewer?url=${encodeURIComponent(publicUrl)}&embedded=true`,
    downloadUrl: publicUrl,
  };
}

export function isProtectedPdfMaterial(
  material?: { isProtected?: boolean; isFree?: boolean } | null
): boolean {
  if (!material) return false;
  if (material.isProtected === true) return true;
  if (material.isProtected === false && material.isFree !== false) return false;
  return material.isFree === false;
}

/**
 * Computes an Android WebView-compatible embeddable PDF viewer URL
 * (Google Drive `/preview` or Google Docs Embedded Viewer for direct PDFs & /uploads/).
 */
export function getMaterialPdfViewerUrl(resolvedUrl: string): string {
  return parsePdfSource(resolvedUrl).previewUrl;
}

/**
 * Triggers download (or printable Save-as-PDF E-Book view) and tracks download count safely.
 */
export async function triggerMaterialDownload(
  material: Pick<Material, 'id' | 'slug' | 'title' | 'fileUrl' | 'fullContent' | 'materialType'>,
  onTrackDownload?: () => Promise<unknown>
): Promise<'ebook' | 'file'> {
  if (onTrackDownload) {
    try {
      await onTrackDownload();
    } catch (err) {
      console.error(err);
    }
  }

  const resolvedUrl = resolveMaterialFileUrl(material);

  if (isInteractiveEbookMaterial(material)) {
    const downloadUrl = buildEbookActionUrl(resolvedUrl, 'download=1');
    const win = window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    return 'ebook';
  }

  const { downloadUrl } = parsePdfSource(resolvedUrl);
  const link = document.createElement('a');
  link.href = downloadUrl || resolvedUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.download = `${material.title}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return 'file';
}
