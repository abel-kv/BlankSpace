import { useMemo } from 'react';
import { buildStandaloneHtml } from '../lib/exportSite.ts';

interface TemplateThumbProps {
  title: string;
  html: string;
  css: string;
  heightClass?: string;
}

export function TemplateThumb({
  title,
  html,
  css,
  heightClass = 'h-56',
}: TemplateThumbProps) {
  const srcDoc = useMemo(() => buildStandaloneHtml(title, html, css), [title, html, css]);

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden bg-[#F1F3F5] border-b border-[#E4E7EC] pointer-events-none select-none`}
    >
      <div
        className="origin-top-left w-[1280px] h-[900px]"
        style={{ transform: 'scale(0.32)' }}
      >
        <iframe
          title={`${title} preview`}
          srcDoc={srcDoc}
          sandbox=""
          loading="lazy"
          className="w-[1280px] h-[900px] border-0 bg-white"
        />
      </div>
    </div>
  );
}
