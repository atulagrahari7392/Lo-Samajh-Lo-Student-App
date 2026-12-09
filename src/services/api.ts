import { API_URL } from '../config/env';
import { markServerIssue, markServerOnline } from './serverStatus';

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('lsl_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutMs = 28000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      cache: 'no-store',
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });
  } catch (networkErr: any) {
    clearTimeout(timeoutId);
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    markServerIssue(
      isOffline ? 'offline' : 'waking',
      isOffline
        ? 'No internet connection. Please check your Wi-Fi or mobile data.'
        : 'Server is waking up or temporarily unreachable. Retrying...'
    );
    throw new ApiError(
      isOffline
        ? 'No internet connection. Please check your network.'
        : 'Unable to reach Lo Samajh Lo live server. It may be waking up.',
      0
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status === 502 || response.status === 503 || response.status === 504) {
    markServerIssue('waking', 'Render server is waking up. Please wait a moment...');
  } else if (response.ok) {
    markServerOnline();
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || 'An error occurred while processing request',
      response.status,
      data
    );
  }

  return data as T;
}

const buildQuery = (params?: Record<string, any>): string => {
  if (!params) return '';
  const cleanParams: Record<string, string> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      cleanParams[k] = String(v);
    }
  });
  const keys = Object.keys(cleanParams);
  return keys.length > 0 ? '?' + new URLSearchParams(cleanParams).toString() : '';
};

export const api = {
  // Server Health
  health: {
    check: () => request<any>('/health'),
  },

  // Student Auth
  auth: {
    register: (body: any) =>
      request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: any) =>
      request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request<any>('/auth/me'),
    updateProfile: (body: any) =>
      request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
    verifyRegistrationOtp: (body: { email: string; otp: string }) =>
      request<any>('/auth/verify-registration-otp', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    resendRegistrationOtp: (email: string) =>
      request<any>('/auth/resend-registration-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    sendForgotPasswordOtp: (email: string) =>
      request<any>('/auth/forgot-password/otp/send', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    verifyResetPassword: (body: any) =>
      request<any>('/auth/forgot-password/otp/verify-reset', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    changePassword: (body: any) =>
      request<any>('/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),
  },

  // Courses
  courses: {
    getAll: (params?: Record<string, any>) => request<any>(`/courses${buildQuery(params)}`),
    getBySlug: (slugOrId: string) => request<any>(`/courses/${slugOrId}`),
    getLearningPlayer: (slugOrId: string) => request<any>(`/courses/${slugOrId}/learn`),
  },

  // Categories
  categories: {
    getAll: () => request<any>('/categories'),
  },

  // Study Materials & HTML E-Books
  materials: {
    getAll: (params?: Record<string, any>) => request<any>(`/materials${buildQuery(params)}`),
    getBySlug: (slug: string) => request<any>(`/materials/slug/${slug}`),
    getFeatured: () => request<any>('/materials/featured'),
    getTrending: () => request<any>('/materials/trending'),
    getMostDownloaded: () => request<any>('/materials/most-downloaded'),
    getRecent: () => request<any>('/materials/recent'),
    getUserLibrary: () => request<any>('/materials/user/library'),
    toggleBookmark: (id: string) => request<any>(`/materials/${id}/bookmark`, { method: 'POST' }),
    incrementDownload: (id: string) =>
      request<any>(`/materials/${id}/download`, { method: 'POST' }),
    incrementView: (id: string) => request<any>(`/materials/${id}/view`, { method: 'POST' }),
    getTaxonomies: (type?: string) =>
      request<any>(`/materials/taxonomies${type ? `?type=${encodeURIComponent(type)}` : ''}`),
    getCategoryCounts: () => request<any>('/materials/category-counts'),
    requestMaterial: (body: any) =>
      request<any>('/materials/request', { method: 'POST', body: JSON.stringify(body) }),
  },

  // NCERT Official Books Library (Class 1–12)
  ncert: {
    getAll: (params?: Record<string, any>) => request<any>(`/ncert-books${buildQuery(params)}`),
    getClasses: () => request<any>('/ncert-books/classes'),
    getSubjects: (classNumber?: number | string) => {
      const q = classNumber && classNumber !== 'ALL' ? `?classNumber=${classNumber}` : '';
      return request<any>(`/ncert-books/subjects${q}`);
    },
    getByIdOrSlug: (idOrSlug: string) => request<any>(`/ncert-books/${idOrSlug}`),
    trackView: (id: string) => request<any>(`/ncert-books/${id}/track-view`, { method: 'POST' }),
    trackDownload: (id: string) =>
      request<any>(`/ncert-books/${id}/track-download`, { method: 'POST' }),
  },

  // Current Affairs
  currentAffairs: {
    getAll: (params?: Record<string, any>) =>
      request<any>(`/current-affairs${buildQuery(params)}`),
    getByIdOrSlug: (idOrSlug: string) => request<any>(`/current-affairs/${idOrSlug}`),
  },

  // Test Series & CBT Mock Tests
  testSeries: {
    getAll: (params?: Record<string, any>) => request<any>(`/test-series${buildQuery(params)}`),
    getById: (idOrSlug: string, subCategory?: string) =>
      request<any>(`/test-series/${idOrSlug}${subCategory ? `?subCategory=${subCategory}` : ''}`),
    getResult: (idOrSlug: string, attemptId: string) =>
      request<any>(`/test-series/${idOrSlug}/result/${attemptId}`),
  },

  tests: {
    getAll: (params?: Record<string, any>) => request<any>(`/tests${buildQuery(params)}`),
    getById: (idOrSlug: string) => request<any>(`/tests/${idOrSlug}`),
    start: (idOrSlug: string, body?: any, params?: Record<string, any>) =>
      request<any>(`/tests/${idOrSlug}/start${buildQuery(params)}`, {
        method: 'POST',
        body: JSON.stringify(body || {}),
      }),
    saveProgress: (idOrSlug: string, body: any) =>
      request<any>(`/tests/${idOrSlug}/save-progress`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    takeTest: (idOrSlug: string) => request<any>(`/tests/${idOrSlug}/take`),
    submitTest: (idOrSlug: string, body: any) =>
      request<any>(`/tests/${idOrSlug}/submit`, { method: 'POST', body: JSON.stringify(body) }),
    getResult: (idOrSlug: string, attemptId: string) =>
      request<any>(`/tests/${idOrSlug}/result/${attemptId}`),
    getSolutions: (idOrSlug: string, attemptId: string) =>
      request<any>(`/tests/${idOrSlug}/solutions/${attemptId}`),
    reportQuestion: (body: any) =>
      request<any>('/tests/report-question', { method: 'POST', body: JSON.stringify(body) }),
    getMyAttempts: () => request<any>('/tests/my-attempts'),
    reset: (idOrSlug: string) => request<any>(`/tests/${idOrSlug}/reset`, { method: 'POST' }),
  },

  // Typing Tests & Practice Hub
  typing: {
    getAll: (params?: Record<string, any>) => request<any>(`/typing-tests${buildQuery(params)}`),
    getById: (idOrSlug: string) => request<any>(`/typing-tests/${idOrSlug}`),
    getExams: (category?: string) =>
      request<any>(`/typing-tests/exams${category ? `?category=${category}` : ''}`),
    getExamBySlug: (slug: string) => request<any>(`/typing-tests/exams/${slug}`),
    getExam: (slug: string) => request<any>(`/typing-tests/exams/${slug}`),
    getCourses: (language?: string) =>
      request<any>(`/typing-tests/courses${language ? `?language=${language}` : ''}`),
    getCourseBySlug: (slug: string) => request<any>(`/typing-tests/courses/${slug}`),
    getCourse: (slug: string) => request<any>(`/typing-tests/courses/${slug}`),
    getDailyChallenge: () => request<any>('/typing-tests/daily-challenge'),
    getUserDashboard: () => request<any>('/typing-tests/user/dashboard'),
    updateUserGoal: (body: any) =>
      request<any>('/typing-tests/user/goal', { method: 'POST', body: JSON.stringify(body) }),
    updateGoal: (body: any) =>
      request<any>('/typing-tests/user/goal', { method: 'POST', body: JSON.stringify(body) }),
    saveAttempt: (body: any) =>
      request<any>('/typing-tests/attempt', { method: 'POST', body: JSON.stringify(body) }),
    submitAttempt: (body: any) =>
      request<any>('/typing-tests/attempt', { method: 'POST', body: JSON.stringify(body) }),
    getMyHistory: (params?: Record<string, any> | number) => {
      if (typeof params === 'number') {
        return request<any>(`/typing-tests/user/history?limit=${params}`);
      }
      return request<any>(`/typing-tests/user/history${buildQuery(params)}`);
    },
  },

  // Cart
  cart: {
    get: () => request<any>('/cart'),
    add: (courseId: string) =>
      request<any>('/cart/add', { method: 'POST', body: JSON.stringify({ courseId }) }),
    remove: (courseId: string) => request<any>(`/cart/${courseId}`, { method: 'DELETE' }),
    clear: () => request<any>('/cart', { method: 'DELETE' }),
  },

  // Wishlist
  wishlist: {
    get: () => request<any>('/wishlist'),
    toggle: (courseId: string) =>
      request<any>('/wishlist/toggle', { method: 'POST', body: JSON.stringify({ courseId }) }),
    moveToCart: (courseId: string) =>
      request<any>('/wishlist/move-to-cart', { method: 'POST', body: JSON.stringify({ courseId }) }),
  },

  // Promo Codes
  promo: {
    validate: (code: string, subtotal: number) =>
      request<any>('/promo-codes/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal }),
      }),
  },

  // Orders
  orders: {
    checkout: (body: any) =>
      request<any>('/orders/checkout', { method: 'POST', body: JSON.stringify(body) }),
    getMyOrders: () => request<any>('/orders/my-orders'),
  },

  // Payments (Razorpay Gateway + UPI)
  payments: {
    getConfig: () => request<any>('/payments/config'),
    createOrder: (body: {
      amount?: number;
      itemType: 'COURSE' | 'TEST_SERIES' | 'CART' | 'SUBSCRIPTION' | 'PLAN';
      itemId: string;
      promoCode?: string | null;
      courseIds?: string[];
    }) => request<any>('/payments/create-order', { method: 'POST', body: JSON.stringify(body) }),
    testEnroll: (body: {
      amount?: number;
      itemType: 'COURSE' | 'TEST_SERIES' | 'CART' | 'SUBSCRIPTION' | 'PLAN';
      itemId: string;
      promoCode?: string | null;
      courseIds?: string[];
    }) => request<any>('/payments/test-enroll', { method: 'POST', body: JSON.stringify(body) }),
    verifyPayment: (body: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      itemId?: string;
      itemType?: string;
    }) => request<any>('/payments/verify-payment', { method: 'POST', body: JSON.stringify(body) }),
    getMyTransactions: () => request<any>('/payments/my-transactions'),
  },

  // Reviews
  reviews: {
    getFeatured: () => request<any>('/reviews/featured'),
    submit: (body: any) =>
      request<any>('/reviews', { method: 'POST', body: JSON.stringify(body) }),
  },

  // Live Classes
  live: {
    getAll: (params?: Record<string, any>) => request<any>(`/live-classes${buildQuery(params)}`),
    getBySlugOrId: (slugOrId: string) => request<any>(`/live-classes/${slugOrId}`),
    getQuestions: (id: string) => request<any>(`/live-classes/${id}/questions`),
    askQuestion: (id: string, question: string) =>
      request<any>(`/live-classes/${id}/questions`, {
        method: 'POST',
        body: JSON.stringify({ question }),
      }),
    upvoteQuestion: (id: string, qId: string) =>
      request<any>(`/live-classes/${id}/questions/${qId}/upvote`, { method: 'POST' }),
    joinAttendance: (id: string, deviceInfo?: string) =>
      request<any>(`/live-classes/${id}/attendance/join`, {
        method: 'POST',
        body: JSON.stringify({ deviceInfo }),
      }),
    sendHeartbeat: (id: string, secondsWatched?: number) =>
      request<any>(`/live-classes/${id}/attendance/heartbeat`, {
        method: 'POST',
        body: JSON.stringify({ secondsWatched }),
      }),
  },

  // Notifications & Important Dates
  notifications: {
    getAll: (
      params?: string | { category?: string; search?: string; page?: number; limit?: number }
    ) => {
      let queryStr = '';
      if (typeof params === 'string') {
        queryStr = params ? `?category=${encodeURIComponent(params)}` : '';
      } else if (params) {
        queryStr = buildQuery(params);
      }
      return request<any>(`/notifications${queryStr}`);
    },
    getDatesDashboard: () => request<any>('/notifications/dates'),
    getArticle: (slug: string) => request<any>(`/notifications/articles/${slug}`),
    recordArticleView: (id: string) =>
      request<any>(`/notifications/articles/${id}/view`, { method: 'POST' }),
    markAsRead: (id: string) => request<any>(`/notifications/${id}/read`, { method: 'POST' }),
  },

  // Sliders / Hero Banners
  sliders: {
    getAll: () => request<any>('/sliders'),
  },

  // Marquee Announcements Ticker
  announcements: {
    getActive: () => request<any>('/announcements/active'),
  },

  // Homepage Quick Features Strip
  quickFeatures: {
    getAll: () => request<any>('/quick-features'),
    getActive: () => request<any>('/quick-features/active'),
  },

  // Site Settings (CMS synced from Website Admin Panel)
  settings: {
    getHomePage: () => request<any>('/settings/home-page'),
    getFooter: () => request<any>('/settings/footer'),
    getTestSeriesPage: () => request<any>('/settings/test-series-page'),
    getTypingPage: () => request<any>('/settings/typing-page'),
  },

  // LSL AI Mitra Study Assistant
  aiMitra: {
    chat: (body: {
      message: string;
      history?: Array<{ role: 'user' | 'model' | 'assistant'; content: string }>;
    }) =>
      request<{ success: boolean; reply: string; provider?: string; modelUsed?: string }>(
        '/ai-mitra',
        {
          method: 'POST',
          body: JSON.stringify(body),
        }
      ),
    getStatus: () => request<any>('/ai-mitra/status'),
  },
};
