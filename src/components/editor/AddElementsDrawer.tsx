import {
  CalendarDays,
  ChevronRight,
  Code2,
  FileText,
  GripVertical,
  Home,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  List,
  MapPin,
  Menu,
  PanelTop,
  Plus,
  Search,
  Share2,
  Smile,
  Square,
  Star,
  Store,
  Type,
  Upload,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  buildSafeMapEmbedHtml,
  buildSafeVideoEmbedHtml,
  ELEMENT_CATEGORIES,
  ELEMENTS_CATALOG,
  sanitizeCustomEmbedHtml,
  type ElementCatalogItem,
  type ElementCategoryId,
} from '../../shared/elementsCatalog.ts';

export interface InsertableElement {
  id: string;
  label: string;
  html: string;
  isBasic?: boolean;
}

interface AddElementsDrawerProps {
  open: boolean;
  onClose: () => void;
  onInsertElement: (el: InsertableElement) => void;
  onDragElementStart: (el: InsertableElement | null) => void;
  onUploadFile: (file: File) => Promise<void>;
  uploading?: boolean;
}

const CATEGORY_ICONS: Record<ElementCategoryId, ComponentType<{ className?: string }>> = {
  home: Home,
  text: Type,
  image: ImageIcon,
  button: Square,
  graphics: Smile,
  bookings: CalendarDays,
  members: UserCheck,
  box: LayoutGrid,
  'video-music': Video,
  'form-contact': FileText,
  'menu-search': Menu,
  popup: PanelTop,
  list: List,
  gallery: Images,
  social: Share2,
  embed: Code2,
  apps: Store,
};

export function AddElementsDrawer({
  open,
  onClose,
  onInsertElement,
  onDragElementStart,
  onUploadFile,
  uploading = false,
}: AddElementsDrawerProps) {
  const [activeCategory, setActiveCategory] = useState<ElementCategoryId>('home');
  const [query, setQuery] = useState('');
  const [embedMode, setEmbedMode] = useState<'video' | 'map' | 'html'>('video');
  const [embedInput, setEmbedInput] = useState('');
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setIsDragging(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return ELEMENTS_CATALOG.filter((item) => {
        const hay = `${item.label} ${item.category} ${item.description} ${item.keywords.join(' ')}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (activeCategory === 'home') return ELEMENTS_CATALOG;
    return ELEMENTS_CATALOG.filter((item) => item.category === activeCategory);
  }, [query, activeCategory]);

  const featuredButtons = useMemo(
    () => ELEMENTS_CATALOG.filter((i) => i.category === 'button'),
    [],
  );
  const featuredMedia = useMemo(
    () => [
      ELEMENTS_CATALOG.find((i) => i.id === 'el-video-youtube'),
      ELEMENTS_CATALOG.find((i) => i.id === 'el-newsletter-split'),
      ELEMENTS_CATALOG.find((i) => i.id === 'el-embed-map'),
    ].filter((x): x is ElementCatalogItem => Boolean(x)),
    [],
  );
  const featuredApps = useMemo(
    () => ELEMENTS_CATALOG.filter((i) => i.category === 'apps'),
    [],
  );

  if (!open) return null;

  const handleInsertCustomEmbed = () => {
    setEmbedError(null);
    if (embedMode === 'video') {
      const built = buildSafeVideoEmbedHtml(embedInput);
      if (!built) {
        setEmbedError('Paste a valid YouTube or Vimeo link.');
        return;
      }
      onInsertElement({ id: `embed-video-${Date.now()}`, label: built.label, html: built.html });
      setEmbedInput('');
      return;
    }
    if (embedMode === 'map') {
      const built = buildSafeMapEmbedHtml(embedInput);
      if (!built) {
        setEmbedError('Enter a street address or "lat, lng" coordinates.');
        return;
      }
      onInsertElement({ id: `embed-map-${Date.now()}`, label: built.label, html: built.html });
      setEmbedInput('');
      return;
    }
    const clean = sanitizeCustomEmbedHtml(embedInput);
    if (!clean) {
      setEmbedError('Enter safe HTML markup (scripts and unsafe handlers are stripped).');
      return;
    }
    onInsertElement({
      id: `embed-html-${Date.now()}`,
      label: 'Custom HTML',
      html: `<div class="bs-block">${clean}</div>`,
    });
    setEmbedInput('');
  };

  const renderPreviewCard = (item: ElementCatalogItem, tall = false) => {
    const payload: InsertableElement = {
      id: item.id,
      label: item.label,
      html: item.html,
      isBasic: item.isBasic,
    };
    return (
      <button
        key={item.id}
        type="button"
        draggable
        onClick={() => onInsertElement(payload)}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/bs-element-id', item.id);
          e.dataTransfer.effectAllowed = 'copy';
          setIsDragging(true);
          onDragElementStart(payload);
        }}
        onDragEnd={() => {
          setIsDragging(false);
          onDragElementStart(null);
        }}
        className={`group text-left bg-white hover:bg-[#F8FAFC] border border-[#E4E7EC] hover:border-[#1D4ED8] rounded-xl p-2.5 transition-all cursor-pointer flex flex-col ${
          item.span === 2 && activeCategory === 'home' && !query.trim() ? 'sm:col-span-2' : ''
        }`}
        title={item.description}
      >
        <div
          className={`w-full rounded-lg bg-[#F4F5F7] border border-[#ECEEF2] overflow-hidden flex items-center justify-center p-2.5 pointer-events-none ${
            tall ? 'min-h-[126px]' : 'min-h-[96px]'
          }`}
          dangerouslySetInnerHTML={{ __html: sanitizeCustomEmbedHtml(item.previewHtml) }}
        />
        <div className="flex items-start justify-between gap-2 pt-2.5 px-0.5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#111318] group-hover:text-[#1D4ED8] truncate">
              {item.label}
            </div>
            <div className="text-[11px] text-[#6B7280] leading-snug line-clamp-1 mt-0.5">
              {item.description}
            </div>
          </div>
          <span className="shrink-0 flex items-center text-[#9CA3AF] group-hover:text-[#1D4ED8] pt-0.5">
            <GripVertical className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
            <Plus className="w-3.5 h-3.5 hidden group-hover:block" />
          </span>
        </div>
      </button>
    );
  };

  const renderAppCard = (item: ElementCatalogItem) => {
    const payload: InsertableElement = {
      id: item.id,
      label: item.label,
      html: item.html,
      isBasic: item.isBasic,
    };
    const meta = item.appMeta || { color: '#1D4ED8', glyph: '+', rating: '4.8', badge: 'Free to add' };
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onInsertElement(payload)}
        className="group text-left bg-white hover:bg-[#F8FAFC] border border-[#E4E7EC] hover:border-[#1D4ED8] rounded-xl p-3.5 transition-colors cursor-pointer flex flex-col gap-3"
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-white font-display font-bold text-lg"
            style={{ backgroundColor: meta.color }}
          >
            {meta.glyph}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-[#111318] group-hover:text-[#1D4ED8] truncate">
              {item.label}
            </div>
            <p className="text-xs text-[#525866] leading-snug line-clamp-2 mt-0.5">
              {item.description}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#F1F3F5]">
          <span className="text-[#6B7280] font-medium">{meta.badge}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#111318] tabular-nums">
            <Star className="w-3 h-3 fill-[#111318] text-[#111318]" />
            {meta.rating}
          </span>
        </div>
      </button>
    );
  };

  const activeMeta = ELEMENT_CATEGORIES.find((c) => c.id === activeCategory);
  const showEmbedBuilder =
    !query.trim() && (activeCategory === 'embed' || activeCategory === 'video-music');

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-start p-3 sm:p-5 transition-opacity ${
        isDragging ? 'pointer-events-none bg-transparent' : 'bg-[#111318]/20 backdrop-blur-[1px]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Add Elements"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`bg-white w-full max-w-[820px] h-[min(720px,calc(100vh-36px))] rounded-2xl border border-[#E4E7EC] shadow-2xl flex flex-col overflow-hidden transition-opacity ${isDragging ? 'opacity-35 pointer-events-none' : 'opacity-100'}`}>
        {/* Top Header matching screenshot */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3 shrink-0">
          <h2 className="font-display text-lg font-semibold text-[#111318] tracking-tight">
            Add Elements
          </h2>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void onUploadFile(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
            <button
              type="button"
              aria-label="Close Add Elements"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#F1F3F5] hover:bg-[#E4E7EC] text-[#111318] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Full-width Search Bar */}
        <div className="px-5 pb-3.5 shrink-0 border-b border-[#F1F3F5]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search elements..."
              aria-label="Search elements"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F5F5F6] hover:bg-[#EFEFF1] focus:bg-white border border-transparent focus:border-[#CBD2DC] rounded-xl text-[#111318] placeholder:text-[#6B7280] focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111318] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Split Two-Pane Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Category Rail */}
          <nav
            aria-label="Element categories"
            className="w-[150px] sm:w-[204px] shrink-0 overflow-y-auto px-2.5 py-2.5 border-r border-[#F1F3F5] bg-white space-y-0.5"
          >
            {ELEMENT_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const active = !query.trim() && activeCategory === cat.id;
              return (
                <div key={cat.id}>
                  {cat.dividerBefore && (
                    <div className="my-2 mx-2 border-t border-[#E4E7EC]" />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveCategory(cat.id);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#E9ECEF] text-[#111318] font-semibold'
                        : 'text-[#374151] hover:bg-[#F5F6F8] font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#374151]" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Right Preview Stage */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#FCFCFD] space-y-6 min-w-0">
            {query.trim() ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#111318]">
                    Results for “{query}”
                  </h3>
                  <span className="text-xs font-mono text-[#6B7280] tabular-nums">
                    {filteredItems.length} found
                  </span>
                </div>
                {filteredItems.length === 0 ? (
                  <p className="text-sm text-[#6B7280] py-10 text-center">
                    No matching elements. Try searching “video”, “form”, “map”, or “button”.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredItems.map((item) =>
                      item.category === 'apps' ? renderAppCard(item) : renderPreviewCard(item),
                    )}
                  </div>
                )}
              </div>
            ) : activeCategory === 'home' ? (
              <>
                {/* Buttons quick row */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#111318]">Buttons &amp; Actions</h3>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('button')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      See All
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {featuredButtons.slice(0, 3).map((item) => renderPreviewCard(item))}
                  </div>
                </section>

                {/* Featured rich previews matching screenshot */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#111318]">Media, Forms &amp; Maps</h3>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('embed')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      See All
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {featuredMedia.map((item) => renderPreviewCard(item, true))}
                  </div>
                </section>

                {/* Apps & Solutions row matching screenshot */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#111318]">Apps &amp; Modules</h3>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('apps')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      See All
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {featuredApps.slice(0, 4).map((item) => renderAppCard(item))}
                  </div>
                </section>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#111318]">
                      {activeMeta?.label}
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Click any element to insert it, or drag onto the canvas.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#6B7280] tabular-nums">
                    {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                {/* Safe Interactive Video / Map / HTML Embed Builder */}
                {showEmbedBuilder && (
                  <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(
                        [
                          { id: 'video', label: 'YouTube / Vimeo', Icon: Video },
                          { id: 'map', label: 'Map Location', Icon: MapPin },
                          { id: 'html', label: 'Safe HTML', Icon: Code2 },
                        ] as const
                      ).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setEmbedMode(id);
                            setEmbedError(null);
                            setEmbedInput('');
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                            embedMode === id
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#F1F3F5] text-[#525866] hover:text-[#111318]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {label}
                        </button>
                      ))}
                    </div>

                    {embedMode === 'html' ? (
                      <textarea
                        rows={3}
                        value={embedInput}
                        onChange={(e) => setEmbedInput(e.target.value)}
                        placeholder='<div style="padding:16px">Paste safe HTML snippet…</div>'
                        className="w-full px-3 py-2 text-xs font-mono bg-[#F8F9FA] border border-[#CBD2DC] rounded-lg focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={embedInput}
                        onChange={(e) => setEmbedInput(e.target.value)}
                        placeholder={
                          embedMode === 'video'
                            ? 'https://www.youtube.com/watch?v=… or https://vimeo.com/…'
                            : 'e.g. 37.7705, -122.3905 (or label for default map)'
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F8F9FA] border border-[#CBD2DC] rounded-lg focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                      />
                    )}

                    {embedError && (
                      <p className="text-xs text-[#B91C1C]">{embedError}</p>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#6B7280]">
                        {embedMode === 'html'
                          ? 'Scripts & inline handlers are automatically stripped.'
                          : embedMode === 'map'
                            ? 'Enter lat, lng coordinates to pin an exact location.'
                            : 'Validated privacy-friendly embed iframe.'}
                      </span>
                      <button
                        type="button"
                        onClick={handleInsertCustomEmbed}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        Insert onto Page
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredItems.map((item) =>
                    item.category === 'apps' ? renderAppCard(item) : renderPreviewCard(item),
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
