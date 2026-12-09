import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, Download, Eye, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { Material } from '../../types';
import { Icon3D } from '../../components/common/Icon3D';
import { PdfReaderModal } from '../../components/materials/PdfReaderModal';
import { triggerMaterialDownload } from '../../utils/materialViewer';

export const SavedLibraryPage: React.FC = () => {
  const { user } = useAuth();
  const { isHindi } = useLanguage();
  const { success: toastSuccess, error: toastError } = useToast();
  const navigate = useNavigate();

  const [savedMaterials, setSavedMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [readerMaterial, setReaderMaterial] = useState<Material | null>(null);
  const [isReaderOpen, setIsReaderOpen] = useState(false);

  const fetchSavedLibrary = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await api.materials.getUserLibrary();
      if (res.success) {
        setSavedMaterials(res.savedMaterials || []);
      }
    } catch (err) {
      console.error('Failed to load saved library:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedLibrary();
  }, [user]);

  const handleRemoveBookmark = async (material: Material) => {
    try {
      const res = await api.materials.toggleBookmark(material.id);
      if (res.success) {
        setSavedMaterials((prev) => prev.filter((m) => m.id !== material.id));
        toastSuccess(isHindi ? 'बुकमार्क से हटाया गया' : 'Removed from Saved Library');
      }
    } catch (err: any) {
      toastError(err?.message || 'Unable to update bookmark');
    }
  };

  const handleOpenReader = (material: Material) => {
    setReaderMaterial(material);
    setIsReaderOpen(true);
  };

  const handleDownload = async (material: Material) => {
    try {
      await triggerMaterialDownload(material);
    } catch {
      toastError('Unable to download file right now.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#0B2A63] flex items-center justify-center shadow-2xs active:scale-95 transition shrink-0"
          aria-label="Back to Profile"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            {isHindi ? 'बुकमार्क की गई सामग्री' : 'Bookmarks & Saved Library'}
          </h1>
          <p className="text-xs text-slate-500">
            {user
              ? `${savedMaterials.length} ${isHindi ? 'सेव किए गए PDF व नोट्स' : 'bookmarked PDFs & study notes'}`
              : isHindi
              ? 'अपने बुकमार्क देखने के लिए साइन इन करें'
              : 'Sign in to access your bookmarked PDFs'}
          </p>
        </div>
        <Icon3D name="bookmarks" alt="Bookmarks" className="w-10 h-10 object-contain shrink-0" />
      </div>

      {!user ? (
        <div className="zepto-card max-w-md mx-auto p-8 text-center space-y-4">
          <Icon3D name="bookmarks" alt="Bookmarks" className="w-14 h-14 object-contain mx-auto" />
          <h2 className="font-black text-lg text-slate-900">
            {isHindi ? 'कृपया लॉग इन करें' : 'Please Sign In'}
          </h2>
          <p className="text-xs text-slate-500">
            {isHindi
              ? 'अपने सेव किए गए नोट्स व PDF देखने के लिए लॉग इन करें।'
              : 'Sign in to access your saved PDFs and study notes.'}
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] text-white font-bold text-xs shadow-sm"
          >
            {isHindi ? 'लॉग इन करें' : 'Sign In'}
          </Link>
        </div>
      ) : loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="zepto-card p-5 space-y-3">
              <div className="h-4 shimmer-box w-1/3" />
              <div className="h-5 shimmer-box w-4/5" />
              <div className="h-9 shimmer-box rounded-xl" />
            </div>
          ))}
        </div>
      ) : savedMaterials.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedMaterials.map((mat) => (
            <div key={mat.id} className="zepto-card p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-[#0B2A63] text-[10px] font-black uppercase border border-indigo-100">
                    {mat.materialType?.replace('_', ' ') || 'PDF NOTES'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBookmark(mat)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                    title="Remove bookmark"
                    aria-label="Remove bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 line-clamp-2 leading-snug">
                  {mat.title}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                  {mat.subject && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {mat.subject}
                    </span>
                  )}
                  {mat.examName && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {mat.examName}
                    </span>
                  )}
                  <span className="text-slate-400">
                    {mat.pageCount || 1} pp. • {mat.fileSize}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenReader(mat)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isHindi ? 'पढ़ें' : 'Read Online'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(mat)}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1 transition"
                  title="Download PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="zepto-card max-w-md mx-auto p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <Bookmark className="w-8 h-8" />
          </div>
          <h2 className="font-black text-xl text-slate-900">
            {isHindi ? 'अभी कोई सेव किया गया PDF नहीं है' : 'No Saved PDFs Yet'}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {isHindi
              ? 'रिवीजन के लिए किसी भी स्टडी नोट्स या PDF को बुकमार्क करें ताकि वह यहाँ आसानी से मिले।'
              : 'Bookmark any study note or PDF while browsing Study Materials so you can find it here anytime.'}
          </p>
          <Link
            to="/study-materials"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs shadow-sm transition"
          >
            {isHindi ? 'स्टडी मटेरियल देखें' : 'Browse Study Materials'}
          </Link>
        </div>
      )}

      <PdfReaderModal
        material={readerMaterial}
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
        onBookmarkToggle={(id) => {
          setSavedMaterials((prev) => prev.filter((m) => m.id !== id));
        }}
      />
    </div>
  );
};

export default SavedLibraryPage;
