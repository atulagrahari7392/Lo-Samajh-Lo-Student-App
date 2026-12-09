import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  X,
  Send,
  Trash2,
  Sparkles,
  ExternalLink,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  provider?: string;
}

const INITIAL_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-1',
  sender: 'ai',
  text:
    `नमस्ते! 🙏 मैं **LSL AI Mitra** हूँ।\n\n` +
    `आप मुझसे **UPSSSC PET 2026 बैच**, **फ्री ऑल इंडिया मॉक टेस्ट**, **हस्तलिखित PDF नोट्स**, **टाइपिंग टेस्ट** या किसी भी विषय का डाउट पूछ सकते हैं!\n\n` +
    `नीचे दिए गए क्विक-एक्शन बटन दबाएं या अपना सवाल टाइप करें।`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  provider: 'smart_fallback',
};

const QUICK_CHIPS = [
  { label: '🔥 UPSSSC PET 2026 Batch', query: 'UPSSSC PET 2026 Batch ki details' },
  { label: '🎯 Free All India Mock', query: 'Free All India Mock Test kaise de' },
  { label: '📚 Handwritten PDF Notes', query: 'Handwritten PDF Notes download' },
  { label: '⌨️ Typing Test Engine', query: 'Hindi Typing Test practice' },
  { label: '🎟️ Discount Coupon', query: 'Discount coupon code for courses' },
  { label: '📞 WhatsApp Support', query: 'WhatsApp helpline number' },
];

/**
 * Client-Side Smart Fallback Engine
 * Ensures 100% availability even if backend network is unreachable
 */
function getClientSmartFallback(message: string): string {
  const q = message.toLowerCase().trim();

  // 1. Pure Greetings
  if (
    q === 'hi' ||
    q === 'hello' ||
    q === 'namaste' ||
    q === 'pranam' ||
    q === 'hey' ||
    q.startsWith('namaste') ||
    q.startsWith('hello') ||
    q.includes('kaise ho') ||
    q.includes('kya haal')
  ) {
    return (
      `नमस्ते! 🙏 मैं **LSL AI Mitra** हूँ — लो समझ लो का 24x7 डिजिटल स्टडी असिस्टेंट।\n\n` +
      `मैं आपकी पढ़ाई, कोर्स मार्गदर्शन और परीक्षा रणनीति में सहायता के लिए यहाँ हूँ। आप मुझसे पूछ सकते हैं:\n\n` +
      `• **UPSSSC PET 2026 बैच** की पूरी जानकारी\n` +
      `• **फ्री ऑल इंडिया मॉक टेस्ट** कैसे दें\n` +
      `• **हस्तलिखित दृष्टि-स्टाइल PDF नोट्स** डाउनलोड करना\n` +
      `• **हिंदी (मंगल/कृतिदेव) टाइपिंग टेस्ट** इंजन का उपयोग\n` +
      `• 10% डिस्काउंट कूपन कोड (**WELCOME10**)\n\n` +
      `बताइए, आज मैं आपकी किस विषय या परीक्षा में मदद कर सकता हूँ?`
    );
  }

  // 2. Platform Guide / Website Use / 5 Pillars
  if (
    (q.includes('use') && (q.includes('website') || q.includes('platform') || q.includes('kaise') || q.includes('kare') || q.includes('tarike') || q.includes('tareeke'))) ||
    q.includes('faayde') ||
    q.includes('fayde') ||
    q.includes('benefit') ||
    q.includes('kya kya kar sakta') ||
    q.includes('kis kis tareeke') ||
    q.includes('kis kis tarike') ||
    q.includes('how to use') ||
    q.includes('guide')
  ) {
    return (
      `🌟 **लो समझ लो (Lo Samajh Lo) प्लेटफ़ॉर्म का अधिकतम लाभ कैसे उठाएं (5 मुख्य स्तंभ):**\n\n` +
      `'लो समझ लो' आपकी प्रतियोगी परीक्षाओं की संपूर्ण तैयारी के लिए एक वन-स्टॉप डिजिटल लर्निंग प्लेटफ़ॉर्म है। आप इसका उपयोग इन 5 प्रमुख तरीकों से कर सकते हैं:\n\n` +
      `1. 🎯 **[लाइव व रिकॉर्डेड बैचेस](/courses)**: UPSSSC PET 2026, RRB NTPC/Group D, SSC, UP Police और B.A./B.Sc. की तैयारी के लिए टॉप फैकल्टी की लाइव कक्षाएं और रिकॉर्डेड वीडियो लेक्चर्स।\n\n` +
      `2. 📝 **[100% फ्री ऑल इंडिया CBT मॉक टेस्ट](/test-series)**: NTA, TCS और आयोगों के रियल परीक्षा पैटर्न पर आधारित टेस्ट्स। तुरंत रैंक, पर्सेंटाइल, एक्यूरेसी और द्विभाषी समाधान पाएं।\n\n` +
      `3. 📚 **[हस्तलिखित दृष्टि-स्टाइल PDF नोट्स](/study-materials)**: टॉपर्स द्वारा तैयार किए गए साइकोलॉजी (CDP), जनरल साइंस, भारतीय संविधान, भूगोल, इतिहास और [NCERT 6-12 बुक्स](/study-materials/ncert) के हाई-यील्ड डिजिटल नोट्स।\n\n` +
      `4. ⌨️ **[स्पीड टाइपिंग ड्रिल इंजन](/typing-test)**: UPSSSC जूनियर असिस्टेंट, हाई कोर्ट ARO और SSC के लिए हिंदी (Mangal Inscript / Krutidev 010) व अंग्रेजी WPM स्पीड ड्रिल।\n\n` +
      `5. 📢 **[दैनिक सरकारी भर्ती अलर्ट्स](/notifications)**: परीक्षा तिथियां, एडमिट कार्ड, आधिकारिक विज्ञप्तियां और डेडलाइन काउंटडाउन लाइव ट्रैक करें।\n\n` +
      `🎁 **स्पेशल डिस्काउंट**: किसी भी पेड कोर्स या पैकेज पर तुरंत 10% छूट के लिए कूपन कोड **WELCOME10** लगाएं।\n` +
      `📞 किसी भी व्यक्तिगत मार्गदर्शन के लिए हमारे WhatsApp नंबर [7392040017](https://wa.me/917392040017) पर संपर्क करें!`
    );
  }

  // 3. Typing Test / Mangal / Krutidev / WPM / Speed
  if (
    q.includes('typing') ||
    q.includes('type') ||
    q.includes('mangal') ||
    q.includes('krutidev') ||
    q.includes('wpm') ||
    q.includes('speed') ||
    q.includes('inscript') ||
    q.includes('accuracy') ||
    q.includes('keyboard')
  ) {
    return (
      `⌨️ **Speed Typing Test Drill Engine (Hindi & English)**\n\n` +
      `SSC CGL, CHSL, UPSSSC Junior Assistant व UP Police ASI के लिए विशेष टाइपिंग ड्रिल:\n\n` +
      `• **हिंदी लेआउट**: Mangal (Inscript) एवं Krutidev 010 सपोर्ट\n` +
      `• **अंग्रेजी टाइपिंग**: Real-time Gross WPM, Net WPM, और Accuracy (%)\n` +
      `• **ऑफिशियल टाइमर & बैकस्पेस एनालिसिस**\n\n` +
      `👉 [अभी टाइपिंग टेस्ट शुरू करें](/typing-test)`
    );
  }

  // 3. Coupon / Promo Code / Discount / Offer
  if (
    q.includes('coupon') ||
    q.includes('discount') ||
    q.includes('code') ||
    q.includes('offer') ||
    q.includes('promo') ||
    q.includes('welcome10') ||
    q.includes('voucher') ||
    q.includes('off')
  ) {
    return (
      `🎟️ **स्पेशल डिस्काउंट कूपन कोड: WELCOME10**\n\n` +
      `चेकआउट पेज पर कूपन कोड **WELCOME10** लगाएं और किसी भी कोर्स या नोट्स पैकेज पर तुरंत **फ्लैट 10% की छूट** प्राप्त करें!\n\n` +
      `👉 [कोर्सेज देखें और कूपन लगाएं](/courses)`
    );
  }

  // 4. Contact / Helpline / WhatsApp / Email / Support
  if (
    q.includes('contact') ||
    q.includes('whatsapp') ||
    q.includes('phone') ||
    q.includes('call') ||
    q.includes('number') ||
    q.includes('help') ||
    q.includes('support') ||
    q.includes('address') ||
    q.includes('raebareli')
  ) {
    return (
      `📞 **लो समझ लो आधिकारिक सहायता केंद्र**\n\n` +
      `• **WhatsApp 24x7 हेल्पलाइन**: [+91 7392040017](https://wa.me/917392040017?text=Hello%20Lo%20Samajh%20Lo%20Team%2C%20I%20need%20assistance)\n` +
      `• **ईमेल**: [support@losamajhlo.in](mailto:support@losamajhlo.in)\n` +
      `• **स्थान**: रायबरेली, उत्तर प्रदेश (Raebareli, UP)\n\n` +
      `एडमिशन, तकनीकी सहायता या कोर्स संबंधी किसी भी जानकारी के लिए सीधे संपर्क करें!`
    );
  }

  // 5. Fees / Pricing / Cost
  if (
    q.includes('fee') ||
    q.includes('price') ||
    q.includes('cost') ||
    q.includes('kitna') ||
    q.includes('paisa') ||
    q.includes('charge')
  ) {
    return (
      `💰 **लो समझ लो — सबसे किफायती फीस ढांचा**\n\n` +
      `• **ऑल इंडिया CBT मॉक टेस्ट**: 100% नि:शुल्क (Free)!\n` +
      `• **स्पीड टाइपिंग ड्रिल**: सभी के लिए 100% फ्री प्रैक्टिस!\n` +
      `• **NCERT बुक्स लाइब्रेरी**: पूरी तरह मुफ्त ऑनलाइन रीडिंग!\n` +
      `• **लाइव प्रीमियम बैचेस**: नाममात्र शुल्क में उपलब्ध (कूपन कोड **WELCOME10** से 10% अतिरिक्त छूट)\n\n` +
      `👉 [कोर्स और फीस की पूरी सूची देखें](/courses)`
    );
  }

  // 6. Notes / PDF / Study Materials / Handwritten / Drishti
  if (
    q.includes('pdf') ||
    q.includes('note') ||
    q.includes('material') ||
    q.includes('handwritten') ||
    q.includes('drishti') ||
    q.includes('psychology') ||
    q.includes('polity') ||
    q.includes('science') ||
    q.includes('ncert')
  ) {
    return (
      `📚 **दृष्टि-स्टाइल हस्तलिखित (Handwritten) PDF नोट्स**\n\n` +
      `• **साइकोलॉजी व बाल विकास (CDP)**, **सामान्य विज्ञान & बायोलॉजी**\n` +
      `• **भारतीय संविधान व राजव्यवस्था (Polity)**, **भूगोल, इतिहास एवं अर्थव्यवस्था**\n` +
      `• **NCERT कक्षा 6-12 सार संकलन**: सरल भाषा में संपूर्ण रिवीजन\n\n` +
      `👉 [हस्तलिखित नोट्स डाउनलोड करें](/study-materials)\n` +
      `📖 [फ्री NCERT बुक्स लाइब्रेरी](/study-materials/ncert)`
    );
  }

  // 7. Mock Test / Test Series / CBT
  if (
    q.includes('mock') ||
    q.includes('cbt') ||
    q.includes('series') ||
    q.includes('quiz') ||
    q.includes('practice') ||
    (q.includes('test') && !q.includes('typ'))
  ) {
    return (
      `🎯 **All India Live CBT Mock Test Series 2026 (100% Free)**\n\n` +
      `लो समझ लो की ऑल इंडिया लाइव टेस्ट सीरीज सभी अभ्यर्थियों के लिए बिल्कुल **मुफ्त** है:\n\n` +
      `• **रियल CBT इंटरफेस**: NTA, TCS, UPSSSC और SSC के नवीनतम परीक्षा पैटर्न पर आधारित\n` +
      `• **लाइव ऑल इंडिया रैंक & पर्सेंटाइल**: लाखों छात्रों में अपनी रैंक और स्पीड चेक करें\n` +
      `• **विस्तृत द्विभाषी हल (Bilingual Solutions)**: हर सवाल का आसान स्पष्टीकरण\n\n` +
      `👉 [अभी फ्री मॉक टेस्ट दें](/test-series)`
    );
  }

  // 8. PET / UPSSSC / Batches / Courses
  if (
    q.includes('pet') ||
    q.includes('upsssc') ||
    q.includes('batch') ||
    q.includes('course') ||
    q.includes('live') ||
    q.includes('lekhpal') ||
    q.includes('vdo')
  ) {
    return (
      `🎯 **UPSSSC PET 2026 संपूर्ण सिलेक्शन लाइव बैच**\n\n` +
      `लो समझ लो पर PET 2026 की तैयारी के लिए सबसे लोकप्रिय लाइव बैच उपलब्ध है:\n\n` +
      `• **लाइव व रिकॉर्डेड कक्षाएं**: बेसिक से एडवांस तक 100% सिलेबस कवरेज\n` +
      `• **हस्तलिखित दृष्टि-स्टाइल नोट्स**: परीक्षा-उपयोगी द्विभाषी (Hindi & English) पीडीएफ नोट्स\n` +
      `• **अध्यायवार PYQs & सॉल्यूशन**: पिछले वर्षों के शिफ्ट-वाइज प्रश्न\n` +
      `• **50+ ऑल इंडिया टेस्ट**: सटीक ऑल इंडिया रैंक व नेगेटिव मार्किंग एनालिसिस\n\n` +
      `🎁 कूपन कोड **WELCOME10** लगाएं और तुरंत 10% की अतिरिक्त छूट पाएं!\n\n` +
      `👉 [अभी बैच देखें व एडमिशन लें](/courses)\n` +
      `📞 WhatsApp हेल्पडेस्क: [7392040017](https://wa.me/917392040017)`
    );
  }

  return (
    `नमस्ते! 🙏 मैं **LSL AI Mitra** हूँ।\n\n` +
    `आप 'लो समझ लो' के इन मुख्य फीचर्स का लाभ ले सकते हैं:\n\n` +
    `1. 🎯 [UPSSSC PET 2026 संपूर्ण बैच](/courses)\n` +
    `2. 📝 [100% फ्री ऑल इंडिया CBT टेस्ट सीरीज](/test-series)\n` +
    `3. 📚 [टॉपर्स हस्तलिखित PDF नोट्स](/study-materials)\n` +
    `4. ⌨️ [हिंदी व अंग्रेजी टाइपिंग टेस्ट](/typing-test)\n` +
    `5. 🎟️ कूपन कोड: **WELCOME10** (10% Instant Off)\n\n` +
    `किसी भी व्यक्तिगत सवाल के लिए WhatsApp [7392040017](https://wa.me/917392040017) पर संपर्क करें!`
  );
}

/**
 * Custom lightweight Markdown renderer for Chat messages
 * Renders bold text, bullet points, and clickable internal/external links
 */
const FormattedMessage: React.FC<{ content: string; onLinkClick?: () => void }> = ({
  content,
  onLinkClick,
}) => {
  // Clean up any unclosed bold markers caused by token limits
  let safeContent = content || '';
  const starMatches = safeContent.match(/\*\*/g);
  if (starMatches && starMatches.length % 2 !== 0) {
    safeContent = safeContent + '**';
  }
  const lines = safeContent.split('\n');

  // Helper to parse bold (**text**) and markdown links ([label](url))
  const renderInline = (text: string) => {
    // Regex matching [label](url) OR **bold**
    const regex = /(\[.*?\]\(.*?\)|\*\*.*?\*\*)/g;
    const parts = text.split(regex);

    return parts.map((part, i) => {
      // Check for markdown link [label](url)
      const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
      if (linkMatch) {
        const [, label, url] = linkMatch;
        const isInternal = url.startsWith('/');

        if (isInternal) {
          return (
            <Link
              key={i}
              to={url}
              onClick={onLinkClick}
              className="inline-flex items-center gap-0.5 text-indigo-600 hover:text-indigo-800 underline font-semibold transition-colors"
            >
              {label}
              <ArrowUpRight className="w-3 h-3 inline-block" />
            </Link>
          );
        }

        return (
          <a
            key={i}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-emerald-600 hover:text-emerald-700 underline font-semibold transition-colors"
          >
            {label}
            <ExternalLink className="w-3 h-3 inline-block" />
          </a>
        );
      }

      // Check for **bold**
      const boldMatch = part.match(/^\*\*(.*?)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={i} className="font-extrabold text-slate-900">
            {boldMatch[1]}
          </strong>
        );
      }

      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed break-words text-slate-800">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Bullet point line
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-indigo-500 font-black mt-0.5">•</span>
              <div className="flex-1">{renderInline(trimmed.slice(2))}</div>
            </div>
          );
        }

        // Numbered list item like "1. "
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="font-bold text-indigo-600 min-w-[16px]">{numMatch[1]}.</span>
              <div className="flex-1">{renderInline(numMatch[2])}</div>
            </div>
          );
        }

        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
};

export const LslAiMitraChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem('lsl_ai_mitra_chat');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [INITIAL_WELCOME_MESSAGE];
  });
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExamActive, setIsExamActive] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [fabHiddenOnScroll, setFabHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-hide mobile AI Mitra FAB on downward scroll so it never blocks list/card buttons
  useEffect(() => {
    const onScroll = () => {
      if (isOpen || window.innerWidth >= 1024) {
        setFabHiddenOnScroll(false);
        return;
      }
      const currentY = window.scrollY || 0;
      if (currentY > 80 && currentY > lastScrollYRef.current + 10) {
        setFabHiddenOnScroll(true);
      } else if (currentY < lastScrollYRef.current - 6 || currentY <= 50) {
        setFabHiddenOnScroll(false);
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOpen]);

  // Allow external trigger from Profile / Help & Support
  useEffect(() => {
    const openChat = () => setIsOpen(true);
    window.addEventListener('lsl:open-ai-mitra', openChat);
    return () => window.removeEventListener('lsl:open-ai-mitra', openChat);
  }, []);

  // Monitor typing exam active status, fullscreen, and keyboard state
  useEffect(() => {
    const checkState = () => {
      const active =
        document.body.classList.contains('typing-exam-active') ||
        !!document.fullscreenElement;
      setIsExamActive(active);
      setKeyboardOpen(document.body.classList.contains('keyboard-open'));
    };

    checkState();

    const observer = new MutationObserver(checkState);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('fullscreenchange', checkState);
    document.addEventListener('webkitfullscreenchange', checkState);

    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', checkState);
      document.removeEventListener('webkitfullscreenchange', checkState);
    };
  }, []);

  // Sync ai-chat-open body class & allow Escape / hardware back button to close chat
  useEffect(() => {
    document.body.classList.toggle('ai-chat-open', isOpen);
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('ai-chat-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Persist messages in sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem('lsl_ai_mitra_chat', JSON.stringify(messages));
    } catch {}
  }, [messages]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen, keyboardOpen]);

  // Focus input when chat opens on desktop only (prevents mobile keyboard popping up immediately)
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    }
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Build conversation history for API
      const history = messages.slice(-6).map((m) => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        content: m.text,
      }));

      // Call backend route
      const response = await api.aiMitra.chat({
        message: query,
        history,
      });

      if (response && response.success && response.reply) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: response.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: response.provider || 'gemini',
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error('Empty response from AI server');
      }
    } catch (err: any) {
      // Automatic client-side smart fallback guarantees student never sees an error
      const fallbackText = getClientSmartFallback(query);
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: 'smart_fallback',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    setMessages([INITIAL_WELCOME_MESSAGE]);
    try {
      sessionStorage.removeItem('lsl_ai_mitra_chat');
    } catch {}
  };

  if (isExamActive) {
    return null;
  }

  return (
    <>
      {/* ── 1. Compact Floating Launcher Button (48px on mobile, auto-hides on downward scroll) ── */}
      <div
        className={`ai-mitra-fab fixed bottom-[calc(76px+env(safe-area-inset-bottom))] lg:bottom-5 right-3.5 sm:right-5 z-40 select-none transition-all duration-200 ${
          isOpen
            ? 'hidden lg:block'
            : fabHiddenOnScroll
            ? 'translate-y-20 opacity-0 pointer-events-none lg:translate-y-0 lg:opacity-100 lg:pointer-events-auto'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close LSL AI Mitra' : 'Ask LSL AI Mitra'}
          className={`relative group flex items-center justify-center lg:gap-2 w-12 h-12 lg:w-auto lg:h-auto lg:px-4 lg:py-2.5 rounded-full text-white font-bold transition-all duration-300 shadow-lg active:scale-95 ${
            isOpen
              ? 'bg-slate-900 border-2 border-indigo-400'
              : 'bg-gradient-to-r from-[#0B2A63] via-indigo-600 to-[#6C63FF] border border-white/25 hover:scale-105'
          }`}
        >
          {/* AI / Bot Icon with subtle Status Dot */}
          <div className="relative w-9 h-9 lg:w-9 lg:h-9 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
            {isOpen ? (
              <X className="w-5 h-5 text-rose-300 transition-transform rotate-90" />
            ) : (
              <Bot className="w-5 h-5 text-white" />
            )}
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border border-slate-900" />
            </span>
          </div>

          {/* Label on desktop only so mobile stays compact 48px */}
          <div className="hidden lg:flex flex-col text-left pr-1.5 leading-tight">
            <span className="text-xs font-black tracking-wide text-white">
              {isOpen ? 'Close AI Mitra' : 'Ask LSL AI Mitra'}
            </span>
            <span className="text-[10px] text-indigo-100 font-medium flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-amber-300 inline" />
              24x7 Study AI
            </span>
          </div>
        </button>
      </div>

      {/* ── 2. Chat Window UI ── */}
      {isOpen && (
        <div
          data-fixed-overlay="true"
          className={`fixed right-3 sm:right-5 z-[65] w-[calc(100vw-24px)] xs:w-[350px] sm:w-[380px] bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] border border-slate-200/80 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300 ${
            keyboardOpen
              ? 'bottom-2 h-[min(460px,calc(100dvh-4.5rem))] max-h-[calc(100dvh-4.5rem)] lg:bottom-24'
              : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] lg:bottom-24 h-[min(520px,calc(100dvh-6.5rem))] max-h-[calc(100dvh-6.5rem)]'
          }`}
          style={{
            boxShadow: '0 25px 60px -15px rgba(11,42,99,0.35), 0 0 0 1px rgba(0,0,0,0.06)',
          }}
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-slate-950 via-[#0B2A63] to-indigo-950 text-white px-4 py-3 flex items-center justify-between border-b border-white/10 relative overflow-hidden flex-shrink-0">
            {/* Ambient subtle light */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-2.5 relative z-10">
              <div className="relative w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-500 to-rose-500 flex items-center justify-center shadow-md">
                <Bot className="w-5 h-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-xs sm:text-sm tracking-tight text-white">
                    LSL AI Mitra
                  </h3>
                  <span className="text-[9px] font-bold bg-white/15 text-indigo-200 px-1.5 py-0.2 rounded-md">
                    लो समझ लो AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-none mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  24x7 Study & Course Assistant (Bilingual)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 relative z-10">
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear Chat / नई बातचीत शुरू करें"
                className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Clear Chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close Window"
                className="p-1.5 rounded-xl text-slate-300 hover:text-rose-300 hover:bg-white/10 transition-colors"
                aria-label="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick-Action Prompt Chips (Horizontal Scrollable with no ugly scrollbars) */}
          <div
            className="bg-slate-50 border-b border-slate-100 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-shrink-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(chip.query)}
                className="text-[10.5px] font-semibold text-slate-700 bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 border border-slate-200 px-2.5 py-1 rounded-full whitespace-nowrap transition-all shadow-xs active:scale-95 flex-shrink-0"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Message Area (Clean smooth scroll with no visible ugly scrollbars) */}
          <div
            className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3 bg-[#F8FAFC]"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-sm text-left ${
                      isUser
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-xs'
                        : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap font-medium">
                        {msg.text}
                      </p>
                    ) : (
                      <FormattedMessage
                        content={msg.text}
                        onLinkClick={() => {
                          // Keep chat open or user can explore the page
                        }}
                      />
                    )}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-medium">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 text-slate-500 bg-white border border-slate-200 px-3 py-2 rounded-2xl rounded-bl-xs w-fit shadow-xs">
                <Bot className="w-3.5 h-3.5 text-indigo-600 animate-bounce" />
                <span className="text-[11px] font-medium text-slate-600">
                  LSL AI Mitra लिख रहा है...
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"
                    style={{ animationDelay: '200ms' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"
                    style={{ animationDelay: '400ms' }}
                  />
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-2.5 bg-white border-t border-slate-100 flex-shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="पूछें: PET बैच, नोट्स, फ्री मॉक, टाइपिंग..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                aria-label="Send Message"
                className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${
                  inputMessage.trim() && !isTyping
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md hover:scale-105 active:scale-95'
                    : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between mt-1 px-1 text-[9px] text-slate-400">
              <span>लो समझ लो AI • 24x7 Exam Help</span>
              <span>Coupon: <strong>WELCOME10</strong></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LslAiMitraChatbot;
