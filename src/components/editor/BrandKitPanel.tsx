import { RotateCcw, Trash2 } from 'lucide-react';
import { FONT_OPTIONS } from '../../shared/themePresets.ts';
import type { BrandKit, MediaAsset, ThemePreset } from '../../shared/types.ts';

interface BrandKitPanelProps {
  brandKit: BrandKit;
  themes: ThemePreset[];
  media: MediaAsset[];
  onChange: (next: BrandKit) => void;
  onApplyPreset: (preset: ThemePreset) => void;
  onReset: () => void;
  onDeleteTheme: (themeId: string) => void;
}

export function BrandKitPanel({
  brandKit,
  themes,
  media,
  onChange,
  onApplyPreset,
  onReset,
  onDeleteTheme,
}: BrandKitPanelProps) {
  const customThemes = themes.filter((t) => t.source === 'captured');
  const builtinThemes = themes.filter((t) => t.source === 'builtin');

  const colorFields: Array<{ key: keyof Pick<BrandKit, 'primary' | 'secondary' | 'surface' | 'ink' | 'muted'>; label: string }> = [
    { key: 'primary', label: 'Primary Accent' },
    { key: 'secondary', label: 'Secondary' },
    { key: 'surface', label: 'Background' },
    { key: 'ink', label: 'Main Text' },
    { key: 'muted', label: 'Muted Text' },
  ];

  return (
    <div className="p-3.5 space-y-5">
      {/* Theme Swapper Presets */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
            Theme Swapper
          </h3>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525866] hover:text-[#111318] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
        <p className="text-[11px] text-[#6B7280] leading-snug">
          Click any theme to update colors and Google Fonts across every page.
        </p>

        {customThemes.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-semibold text-[#1D4ED8] uppercase tracking-wider">
              Saved from Capture Studio
            </div>
            {customThemes.map((preset) => {
              const active = brandKit.themeId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${
                    active ? 'border-[#1D4ED8] bg-[#EFF6FF]/60' : 'border-[#E4E7EC] bg-white hover:border-[#CBD2DC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#111318] truncate">{preset.name}</div>
                    <div className="text-[10px] text-[#6B7280] truncate">
                      {preset.headingFont} + {preset.bodyFont}
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {[preset.primary, preset.secondary, preset.surface, preset.ink].map((hex, i) => (
                        <span
                          key={`${preset.id}-${i}`}
                          className="w-4 h-4 rounded border border-[#CBD2DC]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                  <button
                    type="button"
                    title="Delete saved theme"
                    aria-label={`Delete ${preset.name}`}
                    onClick={() => onDeleteTheme(preset.id)}
                    className="p-1 text-[#6B7280] hover:text-[#B91C1C] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 gap-1.5">
          {builtinThemes.map((preset) => {
            const active = brandKit.themeId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  active ? 'border-[#1D4ED8] bg-[#EFF6FF]/60' : 'border-[#E4E7EC] bg-white hover:border-[#CBD2DC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111318] truncate">{preset.name}</span>
                  <div className="flex gap-1 shrink-0">
                    {[preset.primary, preset.surface, preset.ink].map((hex, i) => (
                      <span
                        key={`${preset.id}-${i}`}
                        className="w-3.5 h-3.5 rounded-sm border border-[#CBD2DC]"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[10px] text-[#6B7280] mt-0.5 truncate">
                  {preset.headingFont} + {preset.bodyFont}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Brand Colors */}
      <div className="pt-4 border-t border-[#E4E7EC] space-y-2.5">
        <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
          Brand Palette
        </h3>
        <div className="space-y-2">
          {colorFields.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#525866]">{label}</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <span className="text-[11px] font-mono text-[#6B7280] uppercase">
                  {brandKit[key]}
                </span>
                <input
                  type="color"
                  value={brandKit[key]}
                  onChange={(e) => onChange({ ...brandKit, themeId: undefined, [key]: e.target.value })}
                  className="w-7 h-7 p-0.5 rounded border border-[#CBD2DC] bg-white cursor-pointer"
                />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Google Font Pairing */}
      <div className="pt-4 border-t border-[#E4E7EC] space-y-2.5">
        <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
          Typography
        </h3>
        <div>
          <label className="block text-[11px] text-[#525866] mb-1">Heading Font</label>
          <select
            value={brandKit.headingFont}
            onChange={(e) => onChange({ ...brandKit, themeId: undefined, headingFont: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD2DC] rounded-md focus:border-[#1D4ED8] focus:outline-none"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
            {!FONT_OPTIONS.includes(brandKit.headingFont as typeof FONT_OPTIONS[number]) && (
              <option value={brandKit.headingFont}>{brandKit.headingFont}</option>
            )}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-[#525866] mb-1">Body Font</label>
          <select
            value={brandKit.bodyFont}
            onChange={(e) => onChange({ ...brandKit, themeId: undefined, bodyFont: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD2DC] rounded-md focus:border-[#1D4ED8] focus:outline-none"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
            {!FONT_OPTIONS.includes(brandKit.bodyFont as typeof FONT_OPTIONS[number]) && (
              <option value={brandKit.bodyFont}>{brandKit.bodyFont}</option>
            )}
          </select>
        </div>
      </div>

      {/* Site Logo Picker (from Media Library) */}
      <div className="pt-4 border-t border-[#E4E7EC] space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
            Site Logo
          </h3>
          {brandKit.logoUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...brandKit, logoUrl: undefined, logoAlt: undefined })}
              className="text-[11px] text-[#6B7280] hover:text-[#B91C1C] cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
        {brandKit.logoUrl ? (
          <div className="p-2.5 bg-[#F8F9FA] border border-[#E4E7EC] rounded-lg flex items-center justify-center">
            <img
              src={brandKit.logoUrl}
              alt={brandKit.logoAlt || 'Site logo'}
              className="max-h-10 w-auto object-contain"
            />
          </div>
        ) : (
          <p className="text-[11px] text-[#6B7280] leading-snug">
            Upload an image in the Media tab and click “Use as Logo”, or pick one below.
          </p>
        )}
        {media.length > 0 && (
          <select
            value={brandKit.logoUrl || ''}
            onChange={(e) => {
              const chosen = media.find((m) => m.url === e.target.value);
              onChange({
                ...brandKit,
                logoUrl: chosen?.url,
                logoAlt: chosen?.alt || chosen?.name,
              });
            }}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD2DC] rounded-md focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="">No logo image</option>
            {media.map((m) => (
              <option key={m.id} value={m.url}>{m.name}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
