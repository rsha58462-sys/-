export type Language = 'ar' | 'en';

export type ActiveTab = 'chats' | 'calls' | 'ai' | 'vault' | 'feed';

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
  phone?: string;
  email?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'apk';
  url: string;
  sizeBytes: number;
  scanStatus: 'clean' | 'scanning' | 'suspicious' | 'unscanned';
  scanDetails?: {
    md5: string;
    sha256: string;
    antivirusEngine: string;
    threatsFound: number;
    scannedAt: string;
  };
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isVoiceNote?: boolean;
  voiceDurationSec?: number;
  attachments?: Attachment[];
  reactions?: Record<string, number>;
  translatedText?: string;
  isAiGenerated?: boolean;
}

export interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  isGroup: boolean;
  participants: UserProfile[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  online?: boolean;
}

export interface CallSession {
  id: string;
  type: 'audio' | 'video';
  status: 'calling' | 'connected' | 'ended';
  peerName: string;
  peerAvatar: string;
  isGroup: boolean;
  participantsCount: number;
  durationSec: number;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
}

export interface VaultFile {
  id: string;
  name: string;
  category: 'chats' | 'social' | 'videos' | 'ai_images' | 'documents' | 'apks';
  type: 'image' | 'video' | 'audio' | 'document' | 'apk';
  sizeBytes: number;
  uploadedAt: string;
  url: string;
  thumbnailUrl?: string;
  isCompressed?: boolean;
  securityScan: 'clean' | 'scanning' | 'flagged';
  tags: string[];
}

export interface SocialPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  videoUrl?: string;
  imageUrl?: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked?: boolean;
  aiSuggestedCaption?: string;
  tags: string[];
  createdAt: string;
}

export interface ScanResult {
  fileName: string;
  fileSizeBytes: number;
  isClean: boolean;
  threatsDetected: number;
  md5: string;
  sha256: string;
  scannerVersion: string;
  details: string[];
}
