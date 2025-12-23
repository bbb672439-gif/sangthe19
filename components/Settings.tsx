
import React, { useState, useEffect } from 'react';

interface SettingsProps {
  onBack: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const [keys, setKeys] = useState<string[]>([]);
  const [newKey, setNewKey] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    const savedKeys = localStorage.getItem('user_api_keys');
    if (savedKeys) {
      try {
        const parsed = JSON.parse(savedKeys);
        if (Array.isArray(parsed)) {
          setKeys(parsed);
          setIsSaved(parsed.length > 0);
        }
      } catch (e) {
        console.error("Lỗi khi đọc danh sách Key", e);
      }
    }
  }, []);

  const handleAddKey = () => {
    const trimmedKey = newKey.trim();
    if (trimmedKey && !keys.includes(trimmedKey)) {
      const updatedKeys = [...keys, trimmedKey];
      setKeys(updatedKeys);
      localStorage.setItem('user_api_keys', JSON.stringify(updatedKeys));
      setNewKey('');
      setIsSaved(true);
    }
  };

  const handleRemoveKey = (index: number) => {
    const updatedKeys = keys.filter((_, i) => i !== index);
    setKeys(updatedKeys);
    localStorage.setItem('user_api_keys', JSON.stringify(updatedKeys));
    setIsSaved(updatedKeys.length > 0);
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return "********";
    return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-dark-bg">
      <div className="glass-panel w-full max-w-lg p-10 rounded-xl border-accent-pink/30 shadow-2xl relative">
        <div className="absolute -top-4 -left-4 w-24 h-24 bg-accent-pink/10 blur-3xl rounded-full"></div>
        
        <h2 className="text-3xl font-serif italic mb-8 border-b border-accent-pink/20 pb-4 text-center">
          Cấu Hình <span className="text-accent-pink">Linh Hồn AI</span>
        </h2>
        
        <div className="space-y-6">
          {/* Section: Multiple API Keys Input */}
          <div className="group p-6 border border-neutral-purple/20 rounded-lg bg-dark-bg/60">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-lavender-white">
                Hệ Thống Đa Khóa (Multi-Key)
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-amethyst uppercase tracking-tighter">
                  {keys.length} Key đang hoạt động
                </span>
                <div className={`w-2 h-2 rounded-full ${isSaved ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.6)]'}`} />
              </div>
            </div>
            
            <p className="text-[11px] text-amethyst/80 mb-4 leading-relaxed italic">
              Thêm nhiều Key để hệ thống tự động luân chuyển, giúp tránh giới hạn băng thông.
            </p>
            
            <div className="flex space-x-2 mb-6">
              <input 
                type="password"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="Dán API Key mới..."
                className="flex-1 bg-dark-bg/80 border border-neutral-purple/40 rounded p-3 text-lavender-white text-sm focus:border-accent-pink outline-none transition-all"
              />
              <button 
                onClick={handleAddKey}
                className="px-4 bg-accent-pink/20 border border-accent-pink/50 text-accent-pink hover:bg-accent-pink hover:text-white transition-all text-xs font-bold rounded"
              >
                Thêm
              </button>
            </div>

            {/* Key List */}
            <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {keys.length === 0 ? (
                <div className="text-center py-4 border border-dashed border-neutral-purple/20 rounded text-[10px] text-amethyst uppercase tracking-widest">
                  Danh sách trống
                </div>
              ) : (
                keys.map((key, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-neutral-purple/5 border border-neutral-purple/10 rounded group/item hover:border-accent-pink/30 transition-colors">
                    <span className="text-xs font-mono text-amethyst">{maskKey(key)}</span>
                    <button 
                      onClick={() => handleRemoveKey(idx)}
                      className="text-amethyst/50 hover:text-red-500 transition-colors"
                      title="Xóa Key này"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Gameplay Settings */}
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-3">
                <label className="text-amethyst text-[10px] uppercase tracking-widest font-bold">Tốc độ kể chuyện</label>
                <span className="text-accent-pink text-[10px]">Tối ưu</span>
              </div>
              <input type="range" className="w-full h-1 bg-neutral-purple/20 appearance-none cursor-pointer rounded-lg accent-accent-pink" />
            </div>

            <div className="flex items-center justify-between p-2">
              <span className="text-lavender-white/80 tracking-widest text-[11px] uppercase font-medium">Âm nhạc u tối</span>
              <button className="w-10 h-5 bg-accent-pink/20 border border-accent-pink/30 rounded-full relative transition-all">
                <div className="absolute right-1 top-1 w-3 h-3 bg-accent-pink rounded-full shadow-glow-pink"></div>
              </button>
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={onBack}
              className="w-full py-4 bg-accent-pink text-white shadow-glow-pink hover:shadow-glow-pink-strong transition-all duration-500 uppercase tracking-[0.3em] text-xs font-black"
            >
              Lưu Định Mệnh
            </button>
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(99, 58, 171, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(224, 37, 133, 0.3); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Settings;
