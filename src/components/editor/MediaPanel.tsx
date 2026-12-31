import { ImagePlus, Plus, Star, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { apiRequest } from '../../lib/api.ts';
import type { MediaAsset } from '../../shared/types.ts';

interface MediaPanelProps {
  media: MediaAsset[];
  currentLogoUrl?: string;
  onMediaChanged: (next: MediaAsset[]) => void;
  onInsertImage: (asset: MediaAsset) => void;
  onSetSiteLogo: (asset: MediaAsset) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

const WIDTH_PRESETS = [
  { label: 'Full', value: null },
  { label: '640px', value: 640 },
  { label: '400px', value: 400 },
  { label: '240px', value: 240 },
  { label: '120px', value: 120 },
] as const;

export function MediaPanel({
  media,
  currentLogoUrl,
  onMediaChanged,
  onInsertImage,
  onSetSiteLogo,
  onNotify,
}: MediaPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      onNotify('Only image files (PNG, JPG, WebP, GIF, SVG) are allowed.', 'err');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Image must be smaller than 5 MB.', 'err');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });

      const res = await apiRequest<{ asset: MediaAsset }>('/api/media', {
        method: 'POST',
        body: JSON.stringify({
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl,
          alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        }),
      });
      onMediaChanged([res.asset, ...media]);
      setSelectedId(res.asset.id);
      onNotify(`Uploaded "${res.asset.name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const patchAsset = async (
    asset: MediaAsset,
    patch: { alt?: string; width?: number | null; height?: number | null; isLogo?: boolean },
  ) => {
    setSavingId(asset.id);
    try {
      const res = await apiRequest<{ asset: MediaAsset }>(`/api/media/${asset.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      onMediaChanged(
        media.map((m) => {
          if (m.id === asset.id) return res.asset;
          if (patch.isLogo) return { ...m, isLogo: false };
          return m;
        }),
      );
      if (patch.isLogo) {
        onSetSiteLogo(res.asset);
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update asset.', 'err');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    try {
      await apiRequest(`/api/media/${asset.id}`, { method: 'DELETE' });
      onMediaChanged(media.filter((m) => m.id !== asset.id));
      if (selectedId === asset.id) setSelectedId(null);
      onNotify('Image deleted from library.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not delete image.', 'err');
    }
  };

  const selected = media.find((m) => m.id === selectedId) || null;

  return (
    <div className="p-3.5 space-y-4">
      <div>
        <h3 className="text-xs font-semibold text-[#111318] uppercase tracking-wider">
          Media Library
        </h3>
        <p className="text-[11px] text-[#6B7280] mt-0.5 leading-snug">
          Upload images once, set alt text &amp; size, and reuse them across pages.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-[#1D4ED8] bg-[#EFF6FF]'
            : 'border-[#CBD2DC] bg-[#F8F9FA] hover:border-[#1D4ED8]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
          }}
        />
        <Upload className="w-5 h-5 text-[#1D4ED8] mx-auto mb-1.5" />
        <p className="text-xs font-medium text-[#111318]">
          {uploading ? 'Uploading…' : 'Click or drop image'}
        </p>
        <p className="text-[10px] text-[#6B7280] mt-0.5">
          PNG, JPG, WebP, GIF, SVG · Max 5 MB
        </p>
      </div>

      {/* Asset Grid */}
      {media.length === 0 ? (
        <div className="text-center py-6 text-xs text-[#6B7280]">
          <ImagePlus className="w-6 h-6 mx-auto mb-2 text-[#9CA3AF]" />
          No uploaded images yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {media.map((asset) => {
            const active = asset.id === selectedId;
            const isSiteLogo = asset.url === currentLogoUrl || asset.isLogo;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => setSelectedId(asset.id)}
                className={`group text-left rounded-lg border overflow-hidden transition-colors cursor-pointer ${
                  active ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]' : 'border-[#E4E7EC] hover:border-[#CBD2DC]'
                }`}
              >
                <div className="aspect-[4/3] bg-[#F1F3F5] relative overflow-hidden">
                  <img
                    src={asset.url}
                    alt={asset.alt || asset.name}
                    className="w-full h-full object-cover"
                  />
                  {isSiteLogo && (
                    <span className="absolute top-1 left-1 bg-[#111318]/80 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded">
                      LOGO
                    </span>
                  )}
                </div>
                <div className="p-1.5 bg-white">
                  <div className="text-[11px] font-medium text-[#111318] truncate">
                    {asset.name}
                  </div>
                  <div className="text-[10px] text-[#6B7280] tabular-nums">
                    {(asset.sizeBytes / 1024).toFixed(0)} KB
                    {asset.width ? ` · ${asset.width}px` : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Asset Controls */}
      {selected && (
        <div className="pt-3 border-t border-[#E4E7EC] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111318] truncate">
              {selected.name}
            </span>
            <button
              type="button"
              onClick={() => void handleDelete(selected)}
              className="p-1 text-[#6B7280] hover:text-[#B91C1C] cursor-pointer"
              title="Delete image"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <label className="block text-[11px] text-[#525866] mb-1">Alt text (accessibility)</label>
            <input
              type="text"
              defaultValue={selected.alt}
              key={selected.id}
              onBlur={(e) => {
                if (e.target.value !== selected.alt) {
                  void patchAsset(selected, { alt: e.target.value });
                }
              }}
              placeholder="Describe this image"
              className="w-full px-2.5 py-1.5 text-xs border border-[#CBD2DC] rounded-md focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#525866] mb-1">Insert width (resize)</label>
            <div className="flex flex-wrap gap-1">
              {WIDTH_PRESETS.map((p) => {
                const active = (selected.width ?? null) === p.value;
                return (
                  <button
                    key={p.label}
                    type="button"
                    disabled={savingId === selected.id}
                    onClick={() => void patchAsset(selected, { width: p.value })}
                    className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E4E7EC] bg-white text-[#525866] hover:text-[#111318]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onInsertImage(selected)}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Insert
            </button>
            <button
              type="button"
              disabled={savingId === selected.id}
              onClick={() => void patchAsset(selected, { isLogo: true })}
              className="inline-flex items-center justify-center gap-1 py-2 px-2.5 text-xs font-medium text-[#111318] bg-[#F1F3F5] hover:bg-[#E4E7EC] rounded-md cursor-pointer whitespace-nowrap"
            >
              <Star className="w-3.5 h-3.5" />
              Use as Logo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
