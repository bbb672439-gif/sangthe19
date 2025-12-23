
import React from 'react';
import { Story } from '../types';

interface LibraryProps {
  stories: Story[];
  onSelect: (story: Story) => void;
  onBack: () => void;
}

const Library: React.FC<LibraryProps> = ({ stories, onSelect, onBack }) => {
  return (
    <div className="min-h-screen p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-serif italic glow-text">Thư Viện <span className="text-accent-pink">Ký Ức</span></h2>
        <button onClick={onBack} className="text-amethyst hover:text-accent-pink uppercase tracking-widest text-xs border border-neutral-purple/50 px-4 py-2 rounded">Trở Về Menu</button>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-neutral-purple/30 rounded-xl">
          <p className="text-amethyst italic text-lg mb-4">Chưa có ký ức nào được ghi lại...</p>
          <button onClick={onBack} className="text-accent-pink hover:underline uppercase tracking-widest text-xs">Bắt đầu câu chuyện đầu tiên</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stories.map((story, idx) => (
            <div 
              key={idx}
              onClick={() => onSelect(story)}
              className="glass-panel p-6 rounded-lg cursor-pointer hover:border-accent-pink transition-all group transform hover:-translate-y-2"
            >
              <div className="h-40 bg-neutral-purple/10 rounded mb-4 overflow-hidden relative">
                <img src={`https://picsum.photos/seed/${story.title}/400/300?grayscale`} alt="story cover" className="w-full h-full object-cover opacity-50 group-hover:opacity-80 transition-opacity" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent" />
              </div>
              <h3 className="text-xl font-serif mb-1 group-hover:text-accent-pink transition-colors">{story.title}</h3>
              <p className="text-amethyst text-xs uppercase tracking-widest mb-4">{story.genre}</p>
              <p className="text-lavender-white/60 text-sm line-clamp-2 italic">
                {story.currentNodes.length > 0 ? story.currentNodes[story.currentNodes.length - 1].content : story.description}
              </p>
              <div className="mt-4 pt-4 border-t border-neutral-purple/20 flex justify-between items-center">
                <span className="text-[10px] text-amethyst uppercase font-bold tracking-tighter">{story.currentNodes.length} Phân cảnh</span>
                <span className="text-accent-pink text-[10px] uppercase font-bold group-hover:translate-x-1 transition-transform inline-block">Tiếp tục &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
