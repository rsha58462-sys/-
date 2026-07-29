import React, { useState } from 'react';
import { SocialPost, Language } from '../../types';
import { translations } from '../../lib/i18n';
import {
  Heart,
  MessageCircle,
  Share2,
  HardDrive,
  Sparkles,
  Compass,
  Play,
  CheckCircle2,
} from 'lucide-react';

interface SocialFeedViewProps {
  feed: SocialPost[];
  onSaveToVault: (post: SocialPost) => void;
  language: Language;
}

export const SocialFeedView: React.FC<SocialFeedViewProps> = ({
  feed,
  onSaveToVault,
  language,
}) => {
  const t = translations[language];
  const [posts, setPosts] = useState<SocialPost[]>(feed);
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newLiked = !p.isLiked;
          return {
            ...p,
            isLiked: newLiked,
            likes: newLiked ? p.likes + 1 : p.likes - 1,
          };
        }
        return p;
      })
    );
  };

  const handleSaveToVaultClick = (post: SocialPost) => {
    onSaveToVault(post);
    setSavedPostIds((prev) => new Set(prev).add(post.id));
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#080B12] text-white">
      {/* Top Banner Header */}
      <div className="p-4 bg-[#0F1422] border-b border-slate-800/80 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-950/60">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black tracking-tight text-slate-100 flex items-center gap-2">
              {t.feed.title}
              <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-700/60 text-indigo-300 text-[10px] font-bold">
                TikTok & Reels Style
              </span>
            </h2>
            <p className="text-xs text-slate-400">{t.feed.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Feed Posts List */}
      <div className="flex-1 overflow-y-auto p-4 max-w-2xl mx-auto w-full space-y-6">
        {posts.map((post) => {
          const isSaved = savedPostIds.has(post.id);

          return (
            <div
              key={post.id}
              className="rounded-3xl bg-[#121622] border border-slate-800/80 shadow-2xl overflow-hidden text-white transition-all space-y-3 p-4"
            >
              {/* Author Info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={post.authorAvatar}
                    alt={post.authorName}
                    className="w-10 h-10 rounded-2xl object-cover ring-2 ring-slate-800"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-slate-100">{post.authorName}</h3>
                    <p className="text-[10px] text-slate-400">{post.createdAt}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleSaveToVaultClick(post)}
                  disabled={isSaved}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isSaved
                      ? 'bg-emerald-950 border border-emerald-800 text-emerald-400'
                      : 'bg-indigo-950/80 border border-indigo-800/80 text-indigo-300 hover:text-white hover:bg-indigo-800'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>تم الحفظ بالخزنة</span>
                    </>
                  ) : (
                    <>
                      <HardDrive className="w-3.5 h-3.5" />
                      <span>{t.feed.saveToVault}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Media Player Container */}
              {post.videoUrl ? (
                <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 group aspect-video">
                  <video
                    src={post.videoUrl}
                    controls
                    className="w-full h-full object-cover rounded-2xl"
                  />
                </div>
              ) : post.imageUrl ? (
                <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  <img
                    src={post.imageUrl}
                    alt="Social Post"
                    className="w-full max-h-96 object-cover rounded-2xl"
                  />
                </div>
              ) : null}

              {/* Caption & Hashtags */}
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {post.caption}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-indigo-400 text-[10px] font-bold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Interaction Bar */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                <button
                  onClick={() => handleToggleLike(post.id)}
                  className={`flex items-center gap-1.5 font-bold transition-all ${
                    post.isLiked ? 'text-red-500' : 'hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-red-500' : ''}`} />
                  <span>{post.likes}</span>
                </button>

                <div className="flex items-center gap-1.5 font-medium">
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.comments}</span>
                </div>

                <div className="flex items-center gap-1.5 font-medium">
                  <Share2 className="w-4 h-4" />
                  <span>{post.shares}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
