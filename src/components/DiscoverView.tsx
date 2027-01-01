import { ArrowRight, Eye, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api.ts';
import { FEATURE_OPTIONS, WORK_AREAS, type RankedTemplate } from '../shared/types.ts';
import { TemplateThumb } from './TemplateThumb.tsx';

interface DiscoverViewProps {
  templates: RankedTemplate[];
  areaCounts: Record<string, number>;
  totalCount: number;
  loading: boolean;
  workArea: string;
  selectedFeatures: string[];
  includeRelated: boolean;
  search: string;
  onWorkAreaChange: (area: string) => void;
  onToggleFeature: (feature: string) => void;
  onToggleIncludeRelated: (value: boolean) => void;
  onClearFilters: () => void;
  onSearchChange: (q: string) => void;
  onPreview: (template: RankedTemplate) => void;
  onUseTemplate: (template: RankedTemplate) => void;
  onOpenCapture: () => void;
  onApplyAiResults: (
    workArea: string,
    features: string[],
    rankings: Array<{ templateId: string; score: number; reason: string }>,
  ) => void;
  aiSummary: string | null;
  onClearAi: () => void;
}

export function DiscoverView({
  templates,
  areaCounts,
  totalCount,
  loading,
  workArea,
  selectedFeatures,
  includeRelated,
  search,
  onWorkAreaChange,
  onToggleFeature,
  onToggleIncludeRelated,
  onClearFilters,
  onSearchChange,
  onPreview,
  onUseTemplate,
  onOpenCapture,
  onApplyAiResults,
  aiSummary,
  onClearAi,
}: DiscoverViewProps) {
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  const visibleTemplates = templates;

  const handleAiSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (aiPrompt.trim().length < 5) {
      setAiError('Describe your business or project in a short sentence.');
      return;
    }
    setAiBusy(true);
    setAiError('');
    try {
      const res = await apiRequest<{
        suggestedWorkArea: string;
        suggestedFeatures: string[];
        recommendations: Array<{ templateId: string; score: number; reason: string }>;
      }>('/api/ai/recommend', {
        method: 'POST',
        body: JSON.stringify({ description: aiPrompt.trim() }),
      });
      onApplyAiResults(
        res.suggestedWorkArea || '',
        Array.isArray(res.suggestedFeatures) ? res.suggestedFeatures : [],
        Array.isArray(res.recommendations) ? res.recommendations : [],
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not run AI recommendation.');
    } finally {
      setAiBusy(false);
    }
  };

  const hasFilters = Boolean(workArea || selectedFeatures.length > 0 || search || aiSummary);

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Hero section — focused single proposition + direct workflow */}
      <section
        className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end p-6 sm:p-8 rounded-2xl border border-[#DCE3EE]"
        style={{
          background:
            'linear-gradient(135deg, #EEF4FF 0%, #FFFFFF 52%, #F3EFFF 100%)',
        }}
      >
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-[#DBEAFE] text-xs font-semibold text-[#1D4ED8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]" />
            BlankSpace Studio
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#111318] leading-[1.06] max-w-2xl">
            Pick a template that fits your work, edit visually, and publish fast.
          </h1>
          <p className="text-base sm:text-lg text-[#525866] max-w-xl leading-relaxed">
            Tell us what you do and the sections you need. BlankSpace ranks matching responsive layouts, lets you edit them with GrapesJS drag-and-drop blocks, or capture design inspiration straight from an existing page section.
          </p>
        </div>

        {/* AI Free-Text Recommender (F10) */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleAiSubmit}
            className="bg-white/95 backdrop-blur-xs border border-[#DCE3EE] rounded-xl p-5 space-y-3 shadow-[0_14px_34px_-24px_rgba(29,78,216,0.35)]"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ai-describe"
                className="text-sm font-semibold text-[#111318] inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                Describe your site
              </label>
              <button
                type="button"
                onClick={onOpenCapture}
                className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Or capture a section
              </button>
            </div>
            <textarea
              id="ai-describe"
              rows={2}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Example: A calm physio clinic with appointment booking, practitioner bios, and hours."
              className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8F9FA] focus:bg-white focus:border-[#1D4ED8] focus:outline-none resize-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                'Developer portfolio',
                'SaaS with pricing',
                'Physio clinic booking',
                'Artisan bakery',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setAiPrompt(sample)}
                  className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#F1F5F9] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#1D4ED8] border border-transparent hover:border-[#BFDBFE] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
            {aiError && (
              <p className="text-xs text-[#B91C1C] leading-snug">{aiError}</p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#6B7280]">
                Ranks templates by category &amp; features
              </span>
              <button
                type="submit"
                disabled={aiBusy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs hover:opacity-95"
                style={{
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
                }}
              >
                {aiBusy ? 'Ranking…' : 'Recommend'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Work Area & Required Features selector (F2) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#111318]">
              Recommended templates
            </h2>
            <span className="text-sm text-[#6B7280] tabular-nums">
              {visibleTemplates.length} {visibleTemplates.length === 1 ? 'template' : 'templates'}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search templates or tags"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium bg-white border border-[#E4E7EC] hover:bg-[#F1F3F5] rounded-lg text-[#111318] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{showFilters ? 'Hide Filters' : 'Filters'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Quick-Switch Work Area Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onWorkAreaChange('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              !workArea
                ? 'bg-[#111318] text-white shadow-xs'
                : 'bg-white text-[#525866] border border-[#E4E7EC] hover:border-[#93C5FD] hover:text-[#1D4ED8]'
            }`}
          >
            All Areas ({totalCount || visibleTemplates.length})
          </button>
          {WORK_AREAS.map((area) => {
            const active = workArea.toLowerCase() === area.toLowerCase();
            const count = areaCounts[area] ?? 0;
            return (
              <button
                key={area}
                type="button"
                onClick={() => onWorkAreaChange(active ? '' : area)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'bg-white text-[#525866] border border-[#E4E7EC] hover:border-[#93C5FD] hover:text-[#1D4ED8]'
                }`}
              >
                {area}
                {count > 0 && <span className="ml-1.5 opacity-75 font-mono">{count}</span>}
              </button>
            );
          })}
        </div>

        {showFilters && (
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
              <label
                htmlFor="work-area-select"
                className="text-sm font-medium text-[#111318] whitespace-nowrap shrink-0"
              >
                Area of work
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onWorkAreaChange('')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !workArea
                      ? 'bg-[#111318] text-white'
                      : 'bg-[#F1F3F5] text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  All Areas
                  {totalCount > 0 ? (
                    <span className={`ml-1.5 font-mono tabular-nums text-[11px] ${!workArea ? 'text-white/80' : 'text-[#6B7280]'}`}>
                      {totalCount}
                    </span>
                  ) : null}
                </button>
                {WORK_AREAS.map((area) => {
                  const active = workArea === area;
                  const count = areaCounts[area];
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => onWorkAreaChange(area)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#F1F3F5] text-[#525866] hover:text-[#111318]'
                      }`}
                    >
                      {area}
                      {count ? (
                        <span className={`ml-1.5 font-mono tabular-nums text-[11px] ${active ? 'text-white/80' : 'text-[#6B7280]'}`}>
                          {count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4E7EC] flex flex-col md:flex-row md:items-start gap-3 md:gap-6">
              <span className="text-sm font-medium text-[#111318] whitespace-nowrap shrink-0 md:pt-1">
                Required features
              </span>
              <div className="flex flex-wrap gap-1.5 flex-1">
                {FEATURE_OPTIONS.map((feat) => {
                  const active = selectedFeatures.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => onToggleFeature(feat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                          : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#CBD2DC] hover:text-[#111318]'
                      }`}
                    >
                      {feat}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasFilters && (
              <div className="pt-3 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <p className="text-xs text-[#525866]">
                    {aiSummary
                      ? aiSummary
                      : workArea
                        ? `Showing ${workArea}${
                            includeRelated && selectedFeatures.length > 0
                              ? ' + related feature matches'
                              : ' only'
                          }${
                            selectedFeatures.length > 0
                              ? ` · ranked by ${selectedFeatures.length} selected feature${selectedFeatures.length > 1 ? 's' : ''}`
                              : ''
                          }`
                        : selectedFeatures.length > 0
                          ? `Matching ${selectedFeatures.length} selected feature${selectedFeatures.length > 1 ? 's' : ''} across all areas`
                          : `Showing search results for "${search}"`}
                  </p>
                  {workArea && selectedFeatures.length > 0 && !aiSummary && (
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111318] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeRelated}
                        onChange={(e) => onToggleIncludeRelated(e.target.checked)}
                        className="accent-[#1D4ED8]"
                      />
                      Include related areas matching selected features
                    </label>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClearFilters();
                    onClearAi();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear all
                </button>
              </div>
            )}
          </div>
        )}

        {/* Template Grid (F3, F4) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-56 bg-[#E9ECEF]" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-1/2 bg-[#E9ECEF] rounded" />
                  <div className="h-4 w-full bg-[#F1F3F5] rounded" />
                  <div className="h-9 w-full bg-[#F1F3F5] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleTemplates.length === 0 ? (
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-12 text-center space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#111318]">
              No matching templates found
            </h3>
            <p className="text-sm text-[#525866] max-w-md mx-auto">
              Try broadening your area of work, clearing search text, or capturing a custom section from the Capture Studio.
            </p>
            <button
              type="button"
              onClick={() => {
                onClearFilters();
                onClearAi();
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTemplates.map((tpl) => (
              <article
                key={tpl.id}
                className="group bg-white border border-[#E4E7EC] hover:border-[#93C5FD] rounded-xl overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-24px_rgba(17,19,24,0.22)]"
              >
                <button
                  type="button"
                  onClick={() => onPreview(tpl)}
                  className="block text-left w-full cursor-pointer relative overflow-hidden"
                  aria-label={`Preview ${tpl.name}`}
                >
                  <div className="bg-[#FAFBFD] border-b border-[#E4E7EC] px-3 py-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#F87171] transition-colors" />
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#FBBF24] transition-colors" />
                      <span className="w-2 h-2 rounded-full bg-[#E4E7EC] group-hover:bg-[#34D399] transition-colors" />
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7280] truncate">
                      {tpl.slug}.html
                    </span>
                  </div>
                  <TemplateThumb title={tpl.name} html={tpl.html} css={tpl.css} />
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-[#111318] truncate">
                      {tpl.name}
                    </h3>
                    {aiSummary ? (
                      <span className="text-xs font-mono tabular-nums whitespace-nowrap shrink-0 text-[#1D4ED8] font-medium">
                        {tpl.matchScore}% match
                      </span>
                    ) : selectedFeatures.length > 0 ? (
                      <span
                        className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                          tpl.matchScore >= 75 ? 'text-[#1D4ED8] font-medium' : 'text-[#6B7280]'
                        }`}
                      >
                        {tpl.matchedFeatures.length}/{selectedFeatures.length} features · {tpl.matchScore}%
                      </span>
                    ) : workArea ? (
                      <span className="text-xs font-mono whitespace-nowrap shrink-0 text-[#1D4ED8] font-medium">
                        Area match
                      </span>
                    ) : null}
                  </div>

                  {/* Zero-pill metadata using typographic separator */}
                  <p className="text-xs text-[#6B7280] mt-1 truncate">
                    {tpl.categoryName}
                    {workArea && !tpl.categoryMatched && !aiSummary && ' · Related'}
                    {tpl.source === 'captured' && ' · Private Capture'}
                    {' · '}
                    {tpl.tags.slice(0, 3).join(' · ')}
                  </p>

                  <p className="text-sm text-[#525866] mt-3 leading-relaxed line-clamp-2">
                    {tpl.aiReason || tpl.description}
                  </p>

                  {tpl.sourceRepo && (
                    <p className="text-[11px] font-mono text-[#6B7280] mt-2 truncate">
                      Source: {tpl.sourceRepo.split('/').slice(0, 2).join('/')}
                    </p>
                  )}

                  <div className="mt-auto pt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl)}
                      className="flex-1 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Edit Template
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreview(tpl)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Preview
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
