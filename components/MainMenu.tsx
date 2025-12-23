
import React from 'react';

interface MainMenuProps {
  onStartNew: () => void;
  onOpenLibrary: () => void;
  onOpenSettings: () => void;
  onContinue?: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStartNew, onOpenLibrary, onOpenSettings, onContinue }) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neutral-purple/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-pink/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="z-10 text-center w-full max-w-4xl px-4">
        <h1 className="text-5xl md:text-8xl font-serif italic mb-3 tracking-tighter glow-text leading-tight">
          Sáng Tạo <span className="text-accent-pink block md:inline">Vô Tận</span>
        </h1>
        <p className="text-amethyst text-sm md:text-lg mb-10 font-light tracking-[0.2em] uppercase max-w-xs mx-auto md:max-w-none">
          Dệt nên những câu chuyện của riêng bạn
        </p>

        <div className="flex flex-col space-y-4 w-full max-w-[280px] md:max-w-xs mx-auto">
          {onContinue && (
            <MenuButton onClick={onContinue} label="Tiếp Tục Hành Trình" primary />
          )}
          <MenuButton onClick={onStartNew} label="Viết Truyện Mới" primary={!onContinue} />
          <MenuButton onClick={onOpenLibrary} label="Tác Phẩm Đã Lưu" />
          <MenuButton onClick={onOpenSettings} label="Cấu Hình AI" />
          <MenuButton onClick={() => window.close()} label="Thoát" />
        </div>
      </div>

      <div className="absolute bottom-6 text-amethyst/40 text-[10px] font-sans tracking-widest uppercase text-center w-full">
        Hỗ trợ bởi Gemini AI &bull; Giao diện Sensual Dark
      </div>
    </div>
  );
};

const MenuButton: React.FC<{ onClick: () => void, label: string, primary?: boolean }> = ({ onClick, label, primary }) => {
  return (
    <button 
      onClick={onClick}
      className={`
        px-6 py-3.5 md:py-4 rounded-sm border transition-all duration-300 transform active:scale-95
        ${primary 
          ? 'bg-accent-pink border-accent-pink text-white shadow-glow-pink hover:shadow-glow-pink-strong animate-glow' 
          : 'bg-transparent border-neutral-purple/50 text-lavender-white hover:border-accent-pink hover:text-accent-pink'
        }
        font-sans font-medium tracking-widest uppercase text-[11px] md:text-sm
      `}
    >
      {label}
    </button>
  );
};

export default MainMenu;
