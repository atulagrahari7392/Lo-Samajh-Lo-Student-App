import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  UserCheck,
  Award,
  Share2,
  BookOpen,
  Target,
  FileText,
  Pin,
} from 'lucide-react';
import { Notification } from '../../types';
import { BACKEND_ORIGIN, resolveBackendUrl } from '../../config/env';

interface Props {
  notification: Notification;
  onMarkAsRead?: (id: string) => void;
  showReadButton?: boolean;
}

export const NotificationCard: React.FC<Props> = ({ notification, onMarkAsRead, showReadButton }) => {
  const isUrgent = notification.priority === 'URGENT';
  const isHigh = notification.priority === 'HIGH';
  const isPinned = Boolean(notification.isPinned);
  const article = notification.article;
  const deadline = notification.deadlineStatus;
  const primaryDate = notification.primaryDate;

  const categoryColor: Record<string, string> = {
    EXAM: 'bg-purple-100 text-purple-800',
    COMPETITIVE_EXAMS: 'bg-purple-100 text-purple-800',
    GOVT_JOBS: 'bg-blue-100 text-blue-800',
    POLICE: 'bg-indigo-100 text-indigo-800',
    UNIVERSITY: 'bg-emerald-100 text-emerald-800',
    COURSE: 'bg-amber-100 text-amber-800',
    ACADEMIC: 'bg-cyan-100 text-cyan-800',
    TEACHING: 'bg-rose-100 text-rose-800',
    RAILWAY: 'bg-orange-100 text-orange-800',
    BANKING: 'bg-sky-100 text-sky-800',
    GENERAL: 'bg-slate-100 text-slate-700',
  };

  const badgeClass = categoryColor[notification.category] || 'bg-purple-100 text-[#6C63FF]';

  // Check if any of the 4 dates are provided
  const hasKeyDates = Boolean(
    notification.applicationStartDate ||
    notification.applicationLastDate ||
    notification.admitCardDate ||
    notification.examDate
  );

  // Apply Online link resolution
  const applyOnlineUrl =
    notification.officialApplyUrl ||
    (article?.links && article.links.find((l: any) => l.linkType === 'APPLY_ONLINE')?.url);

  // WhatsApp share handler
  const handleShareWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = article?.slug
      ? `${BACKEND_ORIGIN}/notifications/${article.slug}`
      : `${BACKEND_ORIGIN}/notifications`;
    const text = `📢 *${notification.title}*\n${notification.totalPosts ? `🔥 कुल पद: ${notification.totalPosts}\n` : ''}पूरी जानकारी व आधिकारिक लिंक्स देखें "लो समझ लो" पर:\n${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return null;
    }
  };

  return (
    <div
      className={`p-5 sm:p-6 rounded-2xl bg-white border transition-all flex flex-col justify-between gap-4 ${
        isPinned
          ? 'border-amber-300 ring-2 ring-amber-400/20 shadow-md bg-gradient-to-br from-amber-50/20 via-white to-white'
          : notification.isRead
          ? 'border-slate-200/80 opacity-90 hover:border-slate-300'
          : 'border-purple-200/80 shadow-sm hover:shadow-md hover:border-[#6C63FF]/60 ring-1 ring-[#6C63FF]/5'
      }`}
    >
      <div className="space-y-3.5">
        {/* Top Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isPinned && (
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 shadow-xs">
                <Pin className="w-3 h-3 fill-amber-700 text-amber-700" />
                <span>PINNED ALERT / मुख्य सूचना</span>
              </span>
            )}

            <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${badgeClass}`}>
              {notification.category.replace(/_/g, ' ')}
            </span>

            {article?.organizationName && (
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                {article.organizationName}
              </span>
            )}

            {(isUrgent || isHigh) && (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                  isUrgent ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {notification.priority}
              </span>
            )}

            {deadline && (
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${deadline.badgeColor}`}>
                {deadline.statusText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {new Date(notification.publishedAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-extrabold text-base sm:text-lg text-slate-900 leading-snug hover:text-[#6C63FF] transition-colors">
          {article?.slug ? (
            <Link to={`/notifications/${article.slug}`}>{notification.title}</Link>
          ) : (
            notification.title
          )}
        </h3>

        {/* Vacancy & Eligibility Badges Strip */}
        {(notification.totalPosts || notification.ageLimit || notification.eligibilitySummary) && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {notification.totalPosts && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold shadow-xs">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>कुल पद: {notification.totalPosts}</span>
              </div>
            )}
            {notification.ageLimit && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold shadow-xs">
                <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                <span>आयु सीमा: {notification.ageLimit}</span>
              </div>
            )}
            {notification.eligibilitySummary && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
                <Award className="w-3.5 h-3.5 text-emerald-600" />
                <span>योग्यता: {notification.eligibilitySummary}</span>
              </div>
            )}
          </div>
        )}

        {/* Message / Summary */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
          {notification.message}
        </p>

        {/* 4-Box Key Dates Grid Strip */}
        {hasKeyDates && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-[10px] font-bold text-slate-500 uppercase">आवेदन प्रारंभ</span>
              <span className="block text-xs font-extrabold text-slate-800 mt-0.5">
                {formatDate(notification.applicationStartDate) || 'TBA'}
              </span>
            </div>

            <div className={`p-2.5 rounded-xl border text-center ${
              notification.applicationLastDate
                ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <span className="block text-[10px] font-bold text-rose-600 uppercase">अंतिम तिथि (Last Date)</span>
              <span className="block text-xs font-extrabold text-rose-700 mt-0.5">
                {formatDate(notification.applicationLastDate) || 'TBA'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-[10px] font-bold text-slate-500 uppercase">प्रवेश पत्र (Admit Card)</span>
              <span className="block text-xs font-extrabold text-slate-800 mt-0.5">
                {formatDate(notification.admitCardDate) || 'TBA'}
              </span>
            </div>

            <div className={`p-2.5 rounded-xl border text-center ${
              notification.examDate
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <span className="block text-[10px] font-bold text-emerald-600 uppercase">परीक्षा तिथि (Exam)</span>
              <span className="block text-xs font-extrabold text-emerald-700 mt-0.5">
                {formatDate(notification.examDate) || 'TBA'}
              </span>
            </div>
          </div>
        )}

        {/* Fallback Single Date Highlight if 4-box dates are empty but primaryDate exists */}
        {!hasKeyDates && primaryDate && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-[#6C63FF]" />
            <span>{primaryDate.label}:</span>
            <span className="font-bold text-slate-900">
              {new Date(primaryDate.date).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons Footer */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* LSL Free Mock Test Cross-Sell */}
          {notification.linkedMockTestUrl && (
            notification.linkedMockTestUrl.startsWith('http') ? (
              <a
                href={notification.linkedMockTestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-800 hover:text-white font-bold text-xs border border-amber-300 shadow-xs transition-all"
              >
                <Target className="w-3.5 h-3.5 text-amber-600" />
                <span>🎯 Attempt Free Mock</span>
              </a>
            ) : (
              <Link
                to={notification.linkedMockTestUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-500 text-amber-800 hover:text-white font-bold text-xs border border-amber-300 shadow-xs transition-all"
              >
                <Target className="w-3.5 h-3.5 text-amber-600" />
                <span>🎯 Attempt Free Mock</span>
              </Link>
            )
          )}

          {/* LSL Course / Batch Cross-Sell */}
          {notification.linkedCourseUrl && (
            notification.linkedCourseUrl.startsWith('http') ? (
              <a
                href={notification.linkedCourseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-xs border border-indigo-200 transition-all shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>📚 Join Batch / Notes</span>
              </a>
            ) : (
              <Link
                to={notification.linkedCourseUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-xs border border-indigo-200 transition-all shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>📚 Join Batch / Notes</span>
              </Link>
            )
          )}

          {/* Syllabus PDF Link */}
          {notification.syllabusPdfUrl && (
            <a
              href={resolveBackendUrl(notification.syllabusPdfUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-700 text-slate-700 hover:text-white font-bold text-xs border border-slate-200 transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-purple-600" />
              <span>📄 Syllabus PDF</span>
            </a>
          )}

          {/* Apply Online Link */}
          {applyOnlineUrl && (
            <a
              href={applyOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Apply Online / आवेदन करें</span>
            </a>
          )}

          {/* Read Full Article Update */}
          {article?.slug ? (
            <Link
              to={`/notifications/${article.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B2A63] hover:bg-[#081f4b] text-white font-bold text-xs shadow-sm shadow-[#0B2A63]/20 transition-all"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : notification.linkUrl && !applyOnlineUrl ? (
            <a
              href={notification.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 hover:bg-[#6C63FF] text-[#6C63FF] hover:text-white font-bold text-xs border border-purple-200 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Official Circular / विज्ञप्ति</span>
            </a>
          ) : null}

          {/* WhatsApp Share Button */}
          <button
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
            title="Share this alert on WhatsApp"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>
        </div>

        {showReadButton && onMarkAsRead && !notification.isRead && (
          <button
            onClick={() => onMarkAsRead(notification.id)}
            className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-emerald-600 transition-colors ml-auto"
            title="Mark as read"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark as Read</span>
          </button>
        )}
      </div>
    </div>
  );
};
