import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { ChalkColor, NoticeItem, WritingStyle } from '../types/board';
import { CHALK_COLORS, createId } from '../utils/calendar';

interface ChalkNoteListProps {
  items: NoticeItem[];
  onChange: (items: NoticeItem[]) => void;
  activeChalk: ChalkColor;
  writingStyle: WritingStyle;
  placeholder?: string;
  compact?: boolean;
  isZoomed?: boolean;
}

const COLOR_ORDER: ChalkColor[] = ['white', 'yellow', 'pink', 'blue'];

export const ChalkNoteList: React.FC<ChalkNoteListProps> = ({
  items,
  onChange,
  activeChalk,
  writingStyle,
  placeholder = 'クリックして記入...',
  compact = false,
  isZoomed = false,
}) => {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingId]);

  const fontClass = writingStyle === 'chalk' ? 'font-chalk' : 'font-gothic';
  const textSizeClass = isZoomed
    ? 'text-base leading-relaxed'
    : compact
    ? 'text-[12px] leading-snug'
    : 'text-[13px] leading-snug';

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const nextItem: NoticeItem = {
      id: createId('note'),
      text: trimmed,
      color: activeChalk,
      completed: false,
    };
    onChange([...items, nextItem]);
    setDraft('');
  };

  const startEdit = (item: NoticeItem) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const commitEdit = () => {
    if (!editingId) return;
    const trimmed = editingText.trim();
    if (!trimmed) {
      onChange(items.filter((i) => i.id !== editingId));
    } else {
      onChange(items.map((i) => (i.id === editingId ? { ...i, text: trimmed } : i)));
    }
    setEditingId(null);
    setEditingText('');
  };

  const cycleColor = (id: string) => {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        const idx = COLOR_ORDER.indexOf(item.color);
        const nextColor = COLOR_ORDER[(idx + 1) % COLOR_ORDER.length];
        return { ...item, color: nextColor };
      })
    );
  };

  const toggleCompleted = (id: string) => {
    onChange(
      items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const deleteItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-y-auto board-scroll px-2.5 py-1.5 cursor-text"
      onClick={(e) => {
        if (e.target === e.currentTarget && addInputRef.current) {
          addInputRef.current.focus();
        }
      }}
    >
      <ul className="space-y-1">
        {items.map((item) => {
          const colorInfo = CHALK_COLORS[item.color] ?? CHALK_COLORS.white;
          const isEditing = editingId === item.id;

          return (
            <li
              key={item.id}
              className="group flex items-start gap-1.5 rounded px-1 py-0.5 hover:bg-white/[0.05] transition-colors"
            >
              <span
                className={`mt-[0.38em] shrink-0 text-[10px] select-none opacity-80 ${colorInfo.textClass}`}
                aria-hidden="true"
              >
                ・
              </span>

              {isEditing ? (
                <input
                  ref={editInputRef}
                  type="text"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitEdit();
                    } else if (e.key === 'Escape') {
                      setEditingId(null);
                    }
                  }}
                  className={`flex-1 min-w-0 bg-black/25 border border-[#C6BD72]/60 rounded px-1.5 py-0.5 outline-none ${fontClass} ${textSizeClass} ${colorInfo.textClass}`}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className={`flex-1 min-w-0 text-left break-words cursor-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FCE588]/70 rounded ${fontClass} ${textSizeClass} ${colorInfo.textClass} ${
                    item.completed ? 'line-through opacity-50' : ''
                  }`}
                >
                  {item.text}
                </button>
              )}

              {/* Hover / focus-within inline controls (hidden in print) */}
              {!isEditing && (
                <div className="no-print flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0 pt-0.5">
                  <button
                    type="button"
                    onClick={() => cycleColor(item.id)}
                    title="チョーク色を変更"
                    aria-label="チョーク色を変更"
                    className={`w-3.5 h-3.5 rounded-full border ${colorInfo.swatchClass} hover:scale-110 transition-transform cursor-pointer`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleCompleted(item.id)}
                    title={item.completed ? '未完了に戻す' : '完了（取消線）'}
                    aria-label={item.completed ? '未完了に戻す' : '完了にする'}
                    className="p-0.5 text-white/60 hover:text-[#FCE588] transition-colors cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    title="消す"
                    aria-label="項目を消す"
                    className="p-0.5 text-white/50 hover:text-[#FCA5A5] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Quick inline add row */}
      <div className="no-print mt-1.5 flex items-center gap-1 px-1 opacity-75 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <Plus className="w-3 h-3 text-[#C6BD72]/80 shrink-0" />
        <input
          ref={addInputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleAdd();
            }
          }}
          onBlur={() => {
            if (draft.trim()) handleAdd();
          }}
          placeholder={placeholder}
          className={`flex-1 min-w-0 bg-transparent border-b border-transparent focus:border-[#C6BD72]/50 py-0.5 outline-none placeholder:text-white/25 ${fontClass} ${textSizeClass} ${CHALK_COLORS[activeChalk].textClass}`}
        />
      </div>
    </div>
  );
};
