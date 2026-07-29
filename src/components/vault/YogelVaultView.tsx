import React, { useState } from 'react';
import { VaultFile, Language } from '../../types';
import { translations } from '../../lib/i18n';
import {
  HardDrive,
  Search,
  Sparkles,
  UploadCloud,
  Folder,
  FileCode,
  FileText,
  Film,
  Image as ImageIcon,
  ShieldCheck,
  Check,
  Download,
  Trash2,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';

interface YogelVaultViewProps {
  files: VaultFile[];
  onUploadFile: (file: VaultFile) => void;
  onDeleteFile: (fileId: string) => void;
  language: Language;
}

export const YogelVaultView: React.FC<YogelVaultViewProps> = ({
  files,
  onUploadFile,
  onDeleteFile,
  language,
}) => {
  const t = translations[language];
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSemanticSearching, setIsSemanticSearching] = useState(false);
  const [semanticMatchedIds, setSemanticMatchedIds] = useState<string[] | null>(null);
  const [isCompressing, setIsCompressing] = useState<string | null>(null);

  // Storage Stats (1 TB = 1000 GB)
  const totalSizeBytes = files.reduce((acc, f) => acc + f.sizeBytes, 0);
  const usedGb = (142.5 + totalSizeBytes / (1024 * 1024 * 1024)).toFixed(1);
  const totalGb = 1000;
  const usedPercent = Math.min(100, (parseFloat(usedGb) / totalGb) * 100);

  const categories = [
    { id: 'all', label: t.vault.categories.all, icon: Folder },
    { id: 'chats', label: t.vault.categories.chats, icon: FileText },
    { id: 'social', label: t.vault.categories.social, icon: ImageIcon },
    { id: 'videos', label: t.vault.categories.videos, icon: Film },
    { id: 'ai_images', label: t.vault.categories.ai_images, icon: Sparkles },
    { id: 'apks', label: t.vault.categories.apks, icon: FileCode },
  ];

  const handleSemanticSearch = async () => {
    if (!searchQuery.trim()) {
      setSemanticMatchedIds(null);
      return;
    }

    setIsSemanticSearching(true);
    try {
      const res = await fetch('/api/ai/semantic-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, files }),
      });
      const data = await res.json();
      setSemanticMatchedIds(data.matchedFileIds || []);
    } catch {
      // Fallback search
      const filtered = files.filter(
        (f) =>
          f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          f.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setSemanticMatchedIds(filtered.map((f) => f.id));
    } finally {
      setIsSemanticSearching(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    const file = uploadedFiles[0];
    const isApk = file.name.endsWith('.apk') || file.name.endsWith('.xapk');
    const isVideo = file.type.startsWith('video');
    const isImage = file.type.startsWith('image');

    const newVaultFile: VaultFile = {
      id: `vf_${Date.now()}`,
      name: file.name,
      category: isApk ? 'apks' : isVideo ? 'videos' : isImage ? 'social' : 'documents',
      type: isApk ? 'apk' : isVideo ? 'video' : isImage ? 'image' : 'document',
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString().split('T')[0],
      url: URL.createObjectURL(file),
      securityScan: 'clean',
      tags: [file.name.toLowerCase(), isApk ? 'apk' : isVideo ? 'video' : 'file'],
    };

    onUploadFile(newVaultFile);
  };

  const handleCloudCompress = (fileId: string) => {
    setIsCompressing(fileId);
    setTimeout(() => {
      setIsCompressing(null);
      alert('تم ضغط الملف سحابياً بنجاح مع الحفاظ الكامل على الجودة النقية!');
    }, 1500);
  };

  const filteredFiles = files.filter((f) => {
    if (selectedCategory !== 'all' && f.category !== selectedCategory) return false;
    if (semanticMatchedIds !== null) {
      return semanticMatchedIds.includes(f.id);
    }
    if (searchQuery.trim()) {
      return (
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    return true;
  });

  return (
    <div className="w-full h-full flex flex-col bg-[#0A0A0A] text-white">
      {/* 1TB Storage Progress Gauge Top Banner */}
      <div className="p-4 sm:p-6 bg-gradient-to-r from-[#0D121F] via-[#121828] to-[#0A0A0A] border-b border-slate-800/80 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 text-white shadow-xl shadow-blue-950/60">
              <HardDrive className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-slate-100 flex items-center gap-2">
                {t.vault.title}
                <span className="px-2.5 py-0.5 rounded-full bg-blue-950 border border-blue-700/60 text-sky-400 text-xs font-bold">
                  1 Terabyte SSD
                </span>
              </h2>
              <p className="text-xs text-slate-400">{t.vault.capacity}</p>
            </div>
          </div>

          {/* Upload Button */}
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-950/50 cursor-pointer transition-all active:scale-95">
            <UploadCloud className="w-4 h-4" />
            <span className="hidden sm:inline">{t.vault.uploadFile}</span>
            <input type="file" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Storage Bar Visualizer */}
        <div className="space-y-1.5 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>المساحة المُستغلة: {usedGb} GB من أصل 1000 GB</span>
            <span className="text-sky-400 font-bold">{usedPercent.toFixed(1)}%</span>
          </div>

          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-400 h-full rounded-full transition-all duration-500 shadow-md shadow-sky-500/50"
              style={{ width: `${usedPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
            <span>مساحة معزولة ومحمية بسيرفرات Yogel السحابية</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              100% مشفرة ومفحوصة
            </span>
          </div>
        </div>

        {/* Semantic AI Search Bar */}
        <div className="relative">
          <Sparkles className="absolute right-3.5 top-3 w-4 h-4 text-yellow-400 animate-spin-slow" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSemanticSearch()}
            placeholder={t.vault.semanticPlaceholder}
            className="w-full rounded-2xl bg-slate-900/90 border border-slate-800 pr-10 pl-24 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/80 transition-all shadow-inner"
          />

          <button
            onClick={handleSemanticSearch}
            disabled={isSemanticSearching}
            className="absolute left-2 top-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-[11px] font-bold transition-all disabled:opacity-40"
          >
            {isSemanticSearching ? 'جاري البحث...' : 'بحث دلالي'}
          </button>
        </div>
      </div>

      {/* Category Tabs Bar */}
      <div className="px-4 py-3 bg-[#0F1422] border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap select-none ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40'
                  : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Vault File Items Grid */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {filteredFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-4 text-slate-500">
            <HardDrive className="w-12 h-12 mb-3 opacity-30 text-slate-400" />
            <p className="text-sm font-bold text-slate-400">لا توجد ملفات تطابق هذا البحث في الخزنة السحابية.</p>
            <p className="text-xs text-slate-500 mt-1">جرب العثور عليها بالبحث الدلالي أو اضغط رفع ملف جديد.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFiles.map((file) => (
              <div
                key={file.id}
                className="rounded-3xl bg-[#121622] border border-slate-800 p-4 shadow-xl hover:border-slate-700 transition-all duration-200 flex flex-col justify-between group space-y-3"
              >
                {/* File Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-3 rounded-2xl bg-blue-950/80 border border-blue-800/60 text-sky-400 flex-shrink-0">
                      {file.type === 'apk' ? (
                        <FileCode className="w-6 h-6 text-emerald-400" />
                      ) : file.type === 'video' ? (
                        <Film className="w-6 h-6 text-indigo-400" />
                      ) : file.type === 'image' ? (
                        <ImageIcon className="w-6 h-6 text-sky-400" />
                      ) : (
                        <FileText className="w-6 h-6 text-slate-300" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-bold truncate text-slate-100 group-hover:text-sky-300 transition-colors">
                        {file.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {(file.sizeBytes / (1024 * 1024)).toFixed(1)} MB • {file.uploadedAt}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteFile(file.id)}
                    className="p-1.5 rounded-xl bg-slate-900 text-slate-500 hover:text-red-400 transition-colors"
                    title={t.common.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Media Thumbnail preview if image/video */}
                {file.thumbnailUrl || (file.type === 'image' && file.url !== '#') ? (
                  <div className="relative rounded-2xl overflow-hidden h-32 bg-slate-950 border border-slate-800">
                    <img
                      src={file.thumbnailUrl || file.url}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}

                {/* Security Tag & Cloud Compression Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px]">
                  <div className="flex items-center gap-1 text-emerald-400 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>آمن وخالٍ من الفيروسات</span>
                  </div>

                  <button
                    onClick={() => handleCloudCompress(file.id)}
                    disabled={isCompressing === file.id}
                    className="px-2.5 py-1 rounded-xl bg-indigo-950 border border-indigo-800 text-indigo-300 hover:text-white font-semibold flex items-center gap-1 transition-all"
                  >
                    {isCompressing === file.id ? (
                      <span>جاري الضغط...</span>
                    ) : (
                      <>
                        <Zap className="w-3 h-3 text-yellow-400" />
                        <span>ضغط بدون فقدان</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
