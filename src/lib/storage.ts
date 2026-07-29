import { ChatThread, Message, VaultFile, SocialPost, UserProfile } from '../types';

const CHATS_KEY = 'yogel_chats_v1';
const MESSAGES_KEY = 'yogel_messages_v1';
const VAULT_KEY = 'yogel_vault_v1';
const FEED_KEY = 'yogel_feed_v1';

export const CURRENT_USER: UserProfile = {
  id: 'u_me',
  name: 'أحمد علي (You)',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  status: 'online',
  phone: '+966 50 123 4567',
  email: 'ahmed@yogel.app',
};

const SEED_THREADS: ChatThread[] = [
  {
    id: 'thread_1',
    name: 'مجموعة الأصدقاء والتقنية ⚡',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=250&q=80',
    isGroup: true,
    unreadCount: 2,
    online: true,
    lastMessage: 'سارة: تم رفع تطبيق APK الجديد في خزنة Yogel Vault!',
    lastMessageTime: '10:42 ص',
    participants: [
      CURRENT_USER,
      { id: 'u_sara', name: 'سارة خالد', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80', status: 'online' },
      { id: 'u_omar', name: 'عمر الفاروق', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80', status: 'online' },
    ],
  },
  {
    id: 'thread_2',
    name: 'يوجل بلس - المساعد الذكي 🤖',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
    isGroup: false,
    unreadCount: 0,
    online: true,
    lastMessage: 'مرحباً! أنا مساعدك يوجل بلس. كيف يمكنني مساعدتك اليوم؟',
    lastMessageTime: 'أمس',
    participants: [
      CURRENT_USER,
      { id: 'u_ai', name: 'Yogel Plus AI', avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80', status: 'online' },
    ],
  },
  {
    id: 'thread_3',
    name: 'فاطمة الزهراء',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    isGroup: false,
    unreadCount: 0,
    online: false,
    lastMessage: 'أرسلت لك التسجيل الصوتي لمشروع التطبيق الجديد',
    lastMessageTime: '09:15 ص',
    participants: [
      CURRENT_USER,
      { id: 'u_fatima', name: 'فاطمة الزهراء', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80', status: 'offline' },
    ],
  },
];

const SEED_MESSAGES: Record<string, Message[]> = {
  thread_1: [
    {
      id: 'm1',
      chatId: 'thread_1',
      senderId: 'u_omar',
      senderName: 'عمر الفاروق',
      text: 'مرحباً جميعاً! هل جربتم ميزة الفحص التلقائي ضد الفيروسات عند تبادل ملفات APK في Yogel؟',
      timestamp: '10:30 ص',
    },
    {
      id: 'm2',
      chatId: 'thread_1',
      senderId: 'u_sara',
      senderName: 'سارة خالد',
      text: 'نعم! جربتها مع ملف Yogel_Messenger_v2.4.apk وتم فحصه بالكامل عبر السيرفر وكان نظيفاً 100%.',
      timestamp: '10:35 ص',
      attachments: [
        {
          id: 'att_apk1',
          name: 'Yogel_App_v2.4.apk',
          type: 'apk',
          url: '#',
          sizeBytes: 42500000,
          scanStatus: 'clean',
          scanDetails: {
            md5: 'e10adc3949ba59abbe56e057f20f883e',
            sha256: '8f4e0f1352e061803521235467819001298a0',
            antivirusEngine: 'Yogel Shield Anti-Malware AI v4.2',
            threatsFound: 0,
            scannedAt: '2026-07-29 10:35 AM',
          },
        },
      ],
    },
    {
      id: 'm3',
      chatId: 'thread_1',
      senderId: 'u_sara',
      senderName: 'سارة خالد',
      text: 'تم حفظ كافة المرفقات في مساحة Yogel Vault السحابية (1 Terabyte).',
      timestamp: '10:42 ص',
    },
  ],
  thread_2: [
    {
      id: 'm201',
      chatId: 'thread_2',
      senderId: 'u_ai',
      senderName: 'Yogel Plus AI',
      text: 'أهلاً بك في تطبيق يوجل! أنا العقل المدبر الاصطناعي الخاص بك. يمكنني مساعدتك في كتابة منشورات TikTok و Instagram، وتوليد الصور، وتلخيص المحادثات الجماعية، وإجراء البحث الدلالي في خزنتك السحابية (1TB Vault).',
      timestamp: 'أمس',
      isAiGenerated: true,
    },
  ],
  thread_3: [
    {
      id: 'm301',
      chatId: 'thread_3',
      senderId: 'u_fatima',
      senderName: 'فاطمة الزهراء',
      text: 'السلام عليكم أحمد، إليك التسجيل الصوتي الخاص بخطة إطلاق التطبيق.',
      timestamp: '09:12 ص',
    },
    {
      id: 'm302',
      chatId: 'thread_3',
      senderId: 'u_fatima',
      senderName: 'فاطمة الزهراء',
      text: 'تسجيل صوتي (0:45)',
      timestamp: '09:15 ص',
      isVoiceNote: true,
      voiceDurationSec: 45,
    },
  ],
};

const SEED_VAULT_FILES: VaultFile[] = [
  {
    id: 'vf_1',
    name: 'Yogel_Secure_Update_v2.4.apk',
    category: 'apks',
    type: 'apk',
    sizeBytes: 45000000,
    uploadedAt: '2026-07-28',
    url: '#',
    securityScan: 'clean',
    tags: ['apk', 'android', 'scanned', 'app'],
  },
  {
    id: 'vf_2',
    name: 'Forest_Nature_TikTok_4K.mp4',
    category: 'videos',
    type: 'video',
    sizeBytes: 128000000,
    uploadedAt: '2026-07-27',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80',
    isCompressed: true,
    securityScan: 'clean',
    tags: ['forest', 'trip', 'nature', 'tiktok', '4k'],
  },
  {
    id: 'vf_3',
    name: 'Yogel_Plus_Cyberpunk_City.png',
    category: 'ai_images',
    type: 'image',
    sizeBytes: 4200000,
    uploadedAt: '2026-07-26',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    securityScan: 'clean',
    tags: ['ai_generated', 'yogel_plus', 'cyberpunk', 'neon', 'city'],
  },
  {
    id: 'vf_4',
    name: 'Business_Strategy_Report_2026.pdf',
    category: 'documents',
    type: 'document',
    sizeBytes: 8500000,
    uploadedAt: '2026-07-25',
    url: '#',
    securityScan: 'clean',
    tags: ['pdf', 'business', 'report', 'strategy'],
  },
];

const SEED_FEED: SocialPost[] = [
  {
    id: 'p_1',
    authorName: 'فاطمة الزهراء',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80',
    caption: 'طبيعة ساحرة وراحة نفسية في رحلة الاستكشاف اليوم 🌲✨ تم حفظ المقطع بدقة عالية في Yogel Vault 1TB!',
    likes: 1284,
    comments: 94,
    shares: 42,
    isLiked: false,
    tags: ['طبيعة', 'تيك_توك', 'رحلات', 'YogelVault'],
    createdAt: 'منذ ساعتين',
  },
  {
    id: 'p_2',
    authorName: 'Yogel AI Studio 🎨',
    authorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    caption: 'صورة تم إنشاؤها بالكامل عبر مساعد Yogel Plus المباشر باقتراح: "مدينة مستقبليّة ذات أضواء فضية ونيون أزرق". جرب الميزة الآن من تبويب الذكاء الاصطناعي!',
    likes: 3410,
    comments: 215,
    shares: 180,
    isLiked: true,
    tags: ['الذكاء_الاصطناعي', 'YogelPlus', 'Art', 'Gemini'],
    createdAt: 'منذ 5 ساعات',
  },
];

export function loadStoredChats(): ChatThread[] {
  if (typeof window === 'undefined') return SEED_THREADS;
  try {
    const data = localStorage.getItem(CHATS_KEY);
    return data ? JSON.parse(data) : SEED_THREADS;
  } catch {
    return SEED_THREADS;
  }
}

export function saveStoredChats(threads: ChatThread[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CHATS_KEY, JSON.stringify(threads));
  } catch (e) {
    console.error('Storage error', e);
  }
}

export function loadStoredMessages(): Record<string, Message[]> {
  if (typeof window === 'undefined') return SEED_MESSAGES;
  try {
    const data = localStorage.getItem(MESSAGES_KEY);
    return data ? JSON.parse(data) : SEED_MESSAGES;
  } catch {
    return SEED_MESSAGES;
  }
}

export function saveStoredMessages(messages: Record<string, Message[]>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Storage error', e);
  }
}

export function loadStoredVaultFiles(): VaultFile[] {
  if (typeof window === 'undefined') return SEED_VAULT_FILES;
  try {
    const data = localStorage.getItem(VAULT_KEY);
    return data ? JSON.parse(data) : SEED_VAULT_FILES;
  } catch {
    return SEED_VAULT_FILES;
  }
}

export function saveStoredVaultFiles(files: VaultFile[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(VAULT_KEY, JSON.stringify(files));
  } catch (e) {
    console.error('Storage error', e);
  }
}

export function loadStoredFeed(): SocialPost[] {
  if (typeof window === 'undefined') return SEED_FEED;
  try {
    const data = localStorage.getItem(FEED_KEY);
    return data ? JSON.parse(data) : SEED_FEED;
  } catch {
    return SEED_FEED;
  }
}

export function saveStoredFeed(feed: SocialPost[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FEED_KEY, JSON.stringify(feed));
  } catch (e) {
    console.error('Storage error', e);
  }
}
