import {
  AlignLeft,
  CalendarDays,
  Clock,
  Columns2,
  Columns3,
  CreditCard,
  FileText,
  GripVertical,
  Heading2,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LayoutPanelTop,
  List,
  Mail,
  MapPin,
  Megaphone,
  MessageSquareQuote,
  Minus,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  Plus,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  UnfoldVertical,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState, type ComponentType } from 'react';
import {
  BLOCK_CATEGORIES,
  EDITOR_BLOCKS,
  type BlockCategory,
  type EditorBlock,
} from '../../shared/blocksLibrary.ts';

interface BlocksPanelProps {
  hasSelection: boolean;
  onInsertBlock: (block: EditorBlock) => void;
  onDragBlockStart: (block: EditorBlock | null) => void;
  onOpenAddElements?: () => void;
}

const ICON_MAP: Record<EditorBlock['icon'], ComponentType<{ className?: string }>> = {
  hero: LayoutPanelTop,
  split: Columns2,
  banner: Megaphone,
  grid3: LayoutGrid,
  grid4: LayoutGrid,
  steps: List,
  stats: TrendingUp,
  pricing: CreditCard,
  quote: MessageSquareQuote,
  reviews: Star,
  logos: Sparkles,
  team: Users,
  menu: List,
  faq: HelpCircle,
  schedule: Clock,
  case: Layers,
  gallery: ImageIcon,
  blog: FileText,
  form: Mail,
  booking: CalendarDays,
  newsletter: Mail,
  cta: Megaphone,
  location: MapPin,
  header: PanelTop,
  footer: PanelBottom,
  cols2: Columns2,
  cols3: Columns3,
  heading: Heading2,
  text: AlignLeft,
  button: MousePointerClick,
  image: ImageIcon,
  divider: Minus,
  spacer: UnfoldVertical,
};

export function BlocksPanel({
  hasSelection,
  onInsertBlock,
  onDragBlockStart,
  onOpenAddElements,
}: BlocksPanelProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | BlockCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDITOR_BLOCKS.filter((b) => {
      if (activeCategory !== 'All' && b.category !== activeCategory) return false;
      if (!q) return true;
      const hay = `${b.label} ${b.category} ${b.description} ${b.keywords.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, activeCategory]);

  const grouped = useMemo(() => {
    if (activeCategory !== 'All' || query.trim()) {
      return [{ title: activeCategory === 'All' ? 'Results' : activeCategory, items: filtered }];
    }
    return BLOCK_CATEGORIES.map((cat) => ({
      title: cat,
      items: filtered.filter((b) => b.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filtered, activeCategory, query]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Search + Category Filter Header */}
      <div className="p-3 border-b border-[#E4E7EC] space-y-2.5 shrink-0 bg-white">
        {onOpenAddElements && (
          <button
            type="button"
            onClick={onOpenAddElements}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Elements
          </button>
        )}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 38 blocks…"
            aria-label="Search blocks"
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#F8F9FA] border border-[#E4E7EC] rounded-md text-[#111318] placeholder:text-[#6B7280] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear block search"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111318] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex gap-1 overflow-x-auto pb-0.5">
          {(['All', ...BLOCK_CATEGORIES] as const).map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F1F3F5] text-[#525866] hover:text-[#111318] hover:bg-[#E4E7EC]'
                }`}
              >
                {cat === 'Social & Pricing' ? 'Pricing' : cat === 'Forms & CTAs' ? 'Forms' : cat}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[#6B7280] leading-tight">
          {hasSelection
            ? 'Click any block to insert next to the selected item, or drag onto canvas.'
            : 'Click any block to add it to the page, or drag onto the canvas.'}
        </p>
      </div>

      {/* Scrollable Block Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 min-h-0">
        {grouped.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-xs font-medium text-[#111318]">No blocks match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Show all blocks
            </button>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#525866]">
                  {group.title}
                </h3>
                <span className="text-[10px] font-mono text-[#6B7280] tabular-nums">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {group.items.map((block) => {
                  const Icon = ICON_MAP[block.icon] || LayoutGrid;
                  return (
                    <button
                      key={block.id}
                      type="button"
                      draggable
                      title={block.description}
                      onClick={() => onInsertBlock(block)}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/bs-block-id', block.id);
                        e.dataTransfer.effectAllowed = 'copy';
                        onDragBlockStart(block);
                      }}
                      onDragEnd={() => onDragBlockStart(null)}
                      className="group relative flex flex-col items-start text-left p-2.5 bg-white hover:bg-[#EFF6FF]/60 border border-[#E4E7EC] hover:border-[#1D4ED8] rounded-lg transition-colors cursor-pointer active:scale-[0.98]"
                    >
                      <div className="w-full flex items-center justify-between mb-2">
                        <div className="w-7 h-7 rounded-md bg-[#F8F9FA] group-hover:bg-white border border-[#E4E7EC] group-hover:border-[#BFDBFE] flex items-center justify-center text-[#525866] group-hover:text-[#1D4ED8]">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="flex items-center gap-0.5 text-[#9CA3AF] group-hover:text-[#1D4ED8]">
                          <GripVertical className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                          <Plus className="w-3 h-3 hidden group-hover:block" />
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#111318] group-hover:text-[#1D4ED8] leading-snug line-clamp-1 w-full">
                        {block.label}
                      </span>
                      <span className="text-[10px] text-[#6B7280] leading-tight line-clamp-2 mt-0.5">
                        {block.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
