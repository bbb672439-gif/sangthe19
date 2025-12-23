
import React, { useState } from 'react';

interface StoryEditorProps {
  onBack: () => void;
  onConfirm: (data: { 
    title: string, 
    genre: string, 
    description: string, 
    requirements: string[], 
    originalContent: string 
  }) => void;
}

const StoryEditor: React.FC<StoryEditorProps> = ({ onBack, onConfirm }) => {
  const [formData, setFormData] = useState({
    requirementsText: '', // Yêu cầu sáng tạo
    originalContent: '', // Nội dung gốc
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.originalContent.trim()) return;

    onConfirm({
      title: "Truyện mới",
      genre: "Tự do",
      description: "", 
      requirements: [formData.requirementsText].filter(r => r.trim() !== ""),
      originalContent: formData.originalContent
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-dark-bg">
      <div className="glass-panel w-full max-w-4xl p-6 md:p-10 rounded-[2rem] shadow-2xl relative border-accent-pink/30 animate-in fade-in duration-500 overflow-y-auto max-h-[90vh] custom-scrollbar">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-serif italic mb-2 glow-text text-white">
            Khởi Tạo <span className="text-accent-pink">Truyện Kể</span>
          </h2>
          <div className="h-px w-20 bg-accent-pink/30 mx-auto" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Cột 1: Thông tin bổ trợ */}
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-accent-pink text-[11px] uppercase tracking-widest font-black block ml-1">
                  Yêu Cầu Sáng Tác
                </label>
                <textarea 
                  value={formData.requirementsText}
                  onChange={(e) => setFormData({...formData, requirementsText: e.target.value})}
                  placeholder="Phong cách viết, giọng văn, lưu ý đặc biệt..."
                  className="w-full h-64 bg-dark-bg/50 border border-neutral-purple/30 rounded-xl p-4 text-white focus:border-accent-pink outline-none transition-all resize-none text-sm placeholder:text-amethyst/30 focus:shadow-glow-pink"
                />
              </div>
            </div>

            {/* Cột 2: Nội dung gốc */}
            <div className="space-y-2">
              <label className="text-accent-pink text-[11px] uppercase tracking-widest font-black block ml-1">
                Nội Dung Gốc (Bắt buộc)
              </label>
              <textarea 
                value={formData.originalContent}
                onChange={(e) => setFormData({...formData, originalContent: e.target.value})}
                placeholder="Nhập cốt truyện hoặc ý tưởng chính tại đây..."
                className="w-full h-64 bg-dark-bg/50 border border-neutral-purple/30 rounded-xl p-5 text-white focus:border-accent-pink outline-none transition-all resize-none text-sm placeholder:text-amethyst/30 focus:shadow-glow-pink"
                required
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse md:flex-row gap-4 pt-4">
            <button 
              type="button"
              onClick={onBack}
              className="flex-1 py-3.5 border border-neutral-purple/30 text-amethyst hover:text-white hover:border-accent-pink transition-all uppercase tracking-[0.2em] text-[10px] font-bold rounded-lg bg-dark-bg/20"
            >
              Quay Lại
            </button>
            <button 
              type="submit"
              disabled={!formData.originalContent.trim()}
              className="flex-[2] py-3.5 bg-accent-pink text-white shadow-glow-pink hover:shadow-glow-pink-strong transition-all duration-300 uppercase tracking-[0.3em] text-[11px] font-black rounded-lg disabled:opacity-20"
            >
              Bắt Đầu Sáng Tác
            </button>
          </div>
        </form>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(224, 37, 133, 0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default StoryEditor;
