import { Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { buildStandaloneHtml } from '../lib/exportSite.ts';
import type { RankedTemplate } from '../shared/types.ts';

interface TemplatePreviewModalProps {
  template: RankedTemplate | null;
  onClose: () => void;
  onUseTemplate: (template: RankedTemplate) => void;
  creating?: boolean;
}

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

export function TemplatePreviewModal({
  template,
  onClose,
  onUseTemplate,
  creating,
}: TemplatePreviewModalProps) {
  const [device, setDevice] = useState<PreviewDevice>('desktop');

  const srcDoc = useMemo(() => {
    if (!template) return '';
    return buildStandaloneHtml(template.name, template.html, template.css);
  }, [template]);

  if (!template) return null;

  const frameWidth =
    device === 'desktop' ? '100%' : device === 'tablet' ? '768px' : '375px';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111318]/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${template.name}`}
    >
      <div className="bg-white w-full max-w-[1360px] h-[92vh] rounded-xl border border-[#E4E7EC] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#111318] truncate">
              {template.name}
            </h2>
            <p className="text-xs text-[#525866] truncate">
              {template.categoryName}
              {template.matchedFeatures.length > 0 && (
                <>
                  {' · '}Matches {template.matchedFeatures.join(', ')}
                </>
              )}
              {' · '}
              <span className="font-mono tabular-nums">{template.matchScore}% match</span>
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F1F3F5] rounded-lg">
            {(
              [
                { id: 'desktop', label: 'Desktop', width: '1280px', Icon: Monitor },
                { id: 'tablet', label: 'Tablet', width: '768px', Icon: Tablet },
                { id: 'mobile', label: 'Mobile', width: '375px', Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = device === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDevice(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs'
                      : 'text-[#525866] hover:text-[#111318]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={creating}
              onClick={() => onUseTemplate(template)}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {creating ? 'Opening Editor…' : 'Use This Template'}
            </button>
            <button
              type="button"
              aria-label="Close preview"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#525866] hover:bg-[#F1F3F5] hover:text-[#111318] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#E9ECEF] overflow-auto p-3 sm:p-6 flex justify-center">
          <div
            className="bg-white h-full rounded-md overflow-hidden border border-[#CBD2DC] transition-transform"
            style={{ width: frameWidth, maxWidth: '100%' }}
          >
            <iframe
              title={`${template.name} responsive preview`}
              srcDoc={srcDoc}
              sandbox=""
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
