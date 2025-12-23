
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Story, StoryNode } from '../types';
import { generateNextNode } from '../services/geminiService';

interface StoryPlayerProps {
  story: Story;
  onExit: () => void;
  onSave: (story: Story) => void;
}

const StoryPlayer: React.FC<StoryPlayerProps> = ({ story, onExit, onSave }) => {
  const [currentNode, setCurrentNode] = useState<StoryNode | null>(null);
  const [loading, setLoading] = useState(false);
  const [nodes, setNodes] = useState<StoryNode[]>(story.currentNodes || []);
  const [userInput, setUserInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [targetWordCount, setTargetWordCount] = useState(story.targetWordCount || 300);
  const [isNsfw, setIsNsfw] = useState(story.isNsfw || false);
  const [lockedTags, setLockedTags] = useState<string[]>(story.lockedTags || []);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagValue, setNewTagValue] = useState('');
  const [editingTagIdx, setEditingTagIdx] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchNext = useCallback(async (input?: string) => {
    setLoading(true);
    const context = nodes.length > 0 
      ? nodes[nodes.length - 1].content 
      : story.originalContent;
    
    try {
      const newNode = await generateNextNode(
        story.title, 
        story.genre, 
        context, 
        story.requirements,
        story.originalContent,
        input,
        targetWordCount,
        isNsfw,
        lockedTags
      );
      const updatedNodes = [...nodes, newNode];
      setNodes(updatedNodes);
      setCurrentNode(newNode);
      setUserInput('');
      onSave({ ...story, currentNodes: updatedNodes, targetWordCount, isNsfw, lockedTags });
    } catch (err) {
      alert("Lỗi kết nối AI hoặc nội dung bị từ chối. Vui lòng kiểm tra lại ý tưởng hoặc API Key.");
    } finally {
      setLoading(false);
    }
  }, [nodes, story, onSave, targetWordCount, isNsfw, lockedTags]);

  useEffect(() => {
    if (nodes.length === 0) {
      fetchNext();
    } else {
      setCurrentNode(nodes[nodes.length - 1]);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [nodes, loading]);

  const updateMoodTags = (newMoodString: string) => {
    if (!currentNode) return;
    const updatedNode = { ...currentNode, mood: newMoodString };
    const updatedNodes = nodes.map(n => n.id === currentNode.id ? updatedNode : n);
    setNodes(updatedNodes);
    setCurrentNode(updatedNode);
    onSave({ ...story, currentNodes: updatedNodes, lockedTags });
  };

  const handleDeleteTag = (idx: number, tag: string) => {
    const tags = currentNode?.mood.split(',').map(t => t.trim()).filter(t => t) || [];
    tags.splice(idx, 1);
    
    // Xóa khỏi danh sách khóa nếu có
    if (lockedTags.includes(tag)) {
      const newLocked = lockedTags.filter(t => t !== tag);
      setLockedTags(newLocked);
    }
    
    updateMoodTags(tags.join(', '));
  };

  const handleToggleLock = (tag: string) => {
    let newLocked: string[];
    if (lockedTags.includes(tag)) {
      newLocked = lockedTags.filter(t => t !== tag);
    } else {
      newLocked = [...lockedTags, tag];
    }
    setLockedTags(newLocked);
    onSave({ ...story, currentNodes: nodes, lockedTags: newLocked });
  };

  const handleAddTag = () => {
    if (!newTagValue.trim()) {
      setIsAddingTag(false);
      return;
    }
    const tags = currentNode?.mood.split(',').map(t => t.trim()).filter(t => t) || [];
    tags.push(newTagValue.trim());
    updateMoodTags(tags.join(', '));
    setNewTagValue('');
    setIsAddingTag(false);
  };

  const handleEditTag = (idx: number, oldTag: string, newValue: string) => {
    const tags = currentNode?.mood.split(',').map(t => t.trim()).filter(t => t) || [];
    const val = newValue.trim();
    
    if (val) {
      tags[idx] = val;
      // Cập nhật tag bị khóa nếu tag cũ đang bị khóa
      if (lockedTags.includes(oldTag)) {
        setLockedTags(prev => prev.map(t => t === oldTag ? val : t));
      }
    } else {
      tags.splice(idx, 1);
      if (lockedTags.includes(oldTag)) {
        setLockedTags(prev => prev.filter(t => t !== oldTag));
      }
    }
    
    updateMoodTags(tags.join(', '));
    setEditingTagIdx(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || loading) return;
    setShowSettings(false);
    fetchNext(userInput);
  };

  const handleUndo = () => {
    if (nodes.length <= 1) {
      if (confirm("Bạn muốn xóa chương đầu tiên? Thao tác này sẽ đưa truyện về trạng thái ban đầu.")) {
        setNodes([]);
        setCurrentNode(null);
        onSave({ ...story, currentNodes: [], lockedTags });
        fetchNext();
      }
      return;
    }
    const newNodes = nodes.slice(0, -1);
    setNodes(newNodes);
    setCurrentNode(newNodes[newNodes.length - 1]);
    onSave({ ...story, currentNodes: newNodes, lockedTags });
    setShowSettings(false);
  };

  const moodTags = currentNode?.mood.split(',').map(t => t.trim()).filter(t => t) || [];

  return (
    <div className="relative min-h-screen flex flex-col bg-dark-bg font-sans overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 opacity-10 pointer-events-none"
        style={{ backgroundImage: `url('https://picsum.photos/seed/${currentNode?.id || 'story'}/1200/800')` }}
      />
      
      {/* Top Bar */}
      <div className="z-30 p-4 md:p-6 flex justify-between items-start bg-gradient-to-b from-dark-bg to-transparent">
        <div className="flex flex-col">
          <h2 className="text-accent-pink font-serif italic text-lg md:text-xl glow-text leading-none mb-2">
            {story.title || "Tiểu Thuyết Đang Viết"}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-amethyst text-[8px] uppercase tracking-[0.3em] font-bold mr-2">
              {nodes.length} Chương hồi &bull;
            </span>
            
            {/* Render Editable Mood Tags */}
            <div className="flex flex-wrap items-center gap-1.5">
              {moodTags.map((tag, idx) => {
                const isLocked = lockedTags.includes(tag);
                return (
                  <div 
                    key={idx} 
                    className={`group relative flex items-center border px-2 py-0.5 rounded-full transition-all ${isLocked ? 'bg-accent-pink/20 border-accent-pink shadow-glow-pink' : 'bg-neutral-purple/10 border-neutral-purple/30 hover:border-accent-pink/50'}`}
                  >
                    {/* Lock/Unlock Toggle Icon */}
                    <button 
                      onClick={() => handleToggleLock(tag)}
                      className={`mr-1.5 transition-colors ${isLocked ? 'text-accent-pink' : 'text-amethyst/40 hover:text-amethyst'}`}
                      title={isLocked ? "Mở khóa tâm trạng" : "Khóa tâm trạng này lại"}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5" viewBox="0 0 20 20" fill="currentColor">
                        {isLocked ? (
                          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        ) : (
                          <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 016 0v2a1 1 0 102 0V7a5 5 0 00-5-5z" />
                        )}
                      </svg>
                    </button>

                    {editingTagIdx === idx ? (
                      <input 
                        autoFocus
                        className="bg-transparent text-[8px] text-white outline-none w-16 uppercase font-bold tracking-widest"
                        defaultValue={tag}
                        onBlur={(e) => handleEditTag(idx, tag, e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleEditTag(idx, tag, (e.target as HTMLInputElement).value)}
                      />
                    ) : (
                      <span 
                        onClick={() => setEditingTagIdx(idx)}
                        className={`text-[8px] uppercase tracking-widest font-bold cursor-pointer transition-colors ${isLocked ? 'text-white' : 'text-amethyst hover:text-white'}`}
                      >
                        {tag}
                      </span>
                    )}
                    
                    <button 
                      onClick={() => handleDeleteTag(idx, tag)}
                      className={`ml-1 transition-colors ${isLocked ? 'text-white/50 hover:text-white' : 'text-amethyst/30 hover:text-accent-pink'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                );
              })}

              {isAddingTag ? (
                <input 
                  autoFocus
                  className="bg-accent-pink/10 border border-accent-pink/30 px-2 py-0.5 rounded-full text-[8px] text-white outline-none w-20 uppercase font-bold tracking-widest"
                  value={newTagValue}
                  onChange={(e) => setNewTagValue(e.target.value)}
                  onBlur={handleAddTag}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="..."
                />
              ) : (
                <button 
                  onClick={() => setIsAddingTag(true)}
                  className="w-5 h-5 flex items-center justify-center rounded-full bg-neutral-purple/5 border border-dashed border-neutral-purple/40 text-amethyst hover:border-accent-pink hover:text-accent-pink transition-all"
                  title="Thêm tag tâm trạng"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              )}
            </div>

            {isNsfw && (
              <span className="bg-accent-pink/20 text-accent-pink text-[7px] px-1 rounded border border-accent-pink/30 font-black uppercase tracking-tighter ml-1">NSFW</span>
            )}
          </div>
        </div>
        <button onClick={onExit} className="text-amethyst hover:text-accent-pink transition-colors p-2 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Main Content Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-10 pb-32 pt-4 custom-scrollbar z-20 space-y-8"
      >
        {nodes.map((node, idx) => (
          <div key={node.id} className={`max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700`}>
             <div className="glass-panel p-6 md:p-10 rounded-2xl md:rounded-[2.5rem] relative group border-accent-pink/5 hover:border-accent-pink/20 transition-colors">
                <div className="absolute top-4 left-4 text-[10px] text-accent-pink/20 font-black tracking-widest">PHÂN CẢNH {idx + 1}</div>
                <p className="text-lavender-white text-base md:text-lg leading-relaxed font-light first-letter:text-4xl first-letter:text-accent-pink first-letter:font-serif first-letter:mr-2">
                  {node.content}
                </p>
             </div>
          </div>
        ))}
        
        {loading && (
          <div className="max-w-3xl mx-auto flex items-center justify-center py-10">
            <div className="flex flex-col items-center space-y-3">
               <div className="w-6 h-6 border-2 border-accent-pink border-t-transparent rounded-full animate-spin shadow-glow-pink"></div>
               <span className="text-[10px] text-amethyst uppercase tracking-widest animate-pulse font-bold">AI đang dệt chữ...</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Input Area */}
      <div className="fixed bottom-0 left-0 w-full p-4 md:p-8 z-40 bg-gradient-to-t from-dark-bg via-dark-bg to-transparent">
        <div className="max-w-3xl mx-auto relative">
          
          {showSettings && (
            <div className="absolute bottom-full left-0 mb-4 w-72 glass-panel p-6 rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-300 z-50 shadow-2xl border-accent-pink/40">
              <div className="space-y-6">
                <div>
                  <label className="text-accent-pink text-[10px] uppercase font-black tracking-widest block mb-3">Hành Động</label>
                  <button 
                    onClick={handleUndo}
                    disabled={loading || nodes.length === 0}
                    className="w-full flex items-center justify-center space-x-2 py-3 bg-neutral-purple/10 border border-neutral-purple/30 text-white rounded-lg hover:bg-neutral-purple/20 hover:border-accent-pink transition-all text-[11px] uppercase font-bold tracking-widest disabled:opacity-30"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    <span>Quay Lại Lượt Trước</span>
                  </button>
                </div>

                <div className="pt-4 border-t border-neutral-purple/10">
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-accent-pink text-[10px] uppercase font-black tracking-widest block">
                      Độ Dài Nội Dung
                    </label>
                    <span className="text-white text-[11px] font-bold">{targetWordCount} từ</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="700" 
                    step="200"
                    value={targetWordCount}
                    onChange={(e) => setTargetWordCount(parseInt(e.target.value))}
                    className="w-full h-1 bg-neutral-purple/30 appearance-none cursor-pointer rounded-lg accent-accent-pink mb-2"
                  />
                  <div className="flex justify-between text-[9px] text-amethyst font-bold uppercase">
                    <span>100</span>
                    <span>300</span>
                    <span>500</span>
                    <span>700</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-purple/20 flex items-center justify-between">
                  <div>
                    <span className="text-accent-pink text-[10px] uppercase font-black tracking-widest block">Chế Độ Người Lớn</span>
                    <span className={`text-[8px] uppercase font-bold transition-colors ${isNsfw ? 'text-accent-pink' : 'text-amethyst'}`}>
                      {isNsfw ? 'NSFW: TRỰC DIỆN' : 'SFW: AN TOÀN'}
                    </span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsNsfw(!isNsfw)}
                    className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${isNsfw ? 'bg-accent-pink shadow-glow-pink' : 'bg-neutral-purple/30'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 transform ${isNsfw ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <form 
            onSubmit={handleSubmit}
            className="flex items-end space-x-3 group"
          >
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`p-3 md:p-4 rounded-xl border transition-all duration-300 ${showSettings ? 'bg-accent-pink text-white border-accent-pink shadow-glow-pink' : 'bg-dark-bg/80 border-neutral-purple/30 text-amethyst hover:border-accent-pink/50'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 md:h-6 md:w-6 ${loading ? 'animate-spin-slow' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            <div className="relative flex-1">
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Viết tiếp ý tưởng hoặc hành động của bạn tại đây..."
                className="w-full bg-dark-bg/80 backdrop-blur-xl border border-neutral-purple/30 rounded-2xl p-4 md:p-6 pr-12 md:pr-16 text-white focus:border-accent-pink outline-none transition-all resize-none h-20 md:h-28 text-sm md:text-base focus:shadow-glow-pink placeholder:text-amethyst/30"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !userInput.trim()}
                className="absolute right-2 bottom-2 md:right-4 md:bottom-4 p-2 md:p-3 bg-accent-pink text-white rounded-xl shadow-glow-pink hover:shadow-glow-pink-strong transition-all active:scale-90 disabled:opacity-20 disabled:grayscale"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6 transform rotate-90" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(224, 37, 133, 0.2); border-radius: 10px; }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default StoryPlayer;
