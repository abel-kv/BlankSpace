import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface AboutContactViewProps {
  totalTemplates: number;
  onBrowseTemplates: () => void;
  onOpenCapture: () => void;
}

const CONTACT_TOPICS = [
  'General Inquiry',
  'Template Request',
  'Extension Feedback',
  'Partnership',
] as const;

export function AboutContactView({
  totalTemplates,
  onBrowseTemplates,
  onOpenCapture,
}: AboutContactViewProps) {
  const [topic, setTopic] = useState<(typeof CONTACT_TOPICS)[number]>('General Inquiry');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState<{
    name: string;
    email: string;
    topic: string;
    sentAt: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted({
      name: name.trim(),
      email: email.trim(),
      topic,
      sentAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <main className="bg-[#F4F7FB] text-[#111318]">
      {/* Hero */}
      <section
        className="border-b border-[#DCE3EE]"
        style={{
          background:
            'linear-gradient(135deg, #EEF4FF 0%, #FFFFFF 52%, #F3EFFF 100%)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 border border-[#DBEAFE] text-xs font-semibold text-[#1D4ED8]">
              <Sparkles className="w-3.5 h-3.5" />
              About BlankSpace
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#111318] leading-[1.06]">
              Visual web design without sacrificing clean HTML &amp; CSS.
            </h1>
            <p className="text-base sm:text-lg text-[#525866] leading-relaxed max-w-2xl">
              BlankSpace pairs curated multi-industry templates with a GrapesJS visual editor,
              DesignMirror-inspired Chrome extension capture, and one-click static deployment — so
              designers and developers ship faster together.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBrowseTemplates}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-lg cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
                style={{
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
                }}
              >
                Explore {totalTemplates > 0 ? `${totalTemplates} ` : ''}Templates
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenCapture}
                className="px-4 py-3 text-sm font-semibold text-[#111318] bg-white border border-[#CBD2DC] hover:border-[#1D4ED8] rounded-lg cursor-pointer transition-colors"
              >
                Open Capture Studio
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {[
              {
                label: 'Templates',
                value: `${totalTemplates || 73}+`,
                note: 'Ranked by work area',
                color: '#1D4ED8',
              },
              {
                label: 'Visual Engine',
                value: 'GrapesJS',
                note: 'Blocks, styles & layers',
                color: '#7C3AED',
              },
              {
                label: 'Safe Capture',
                value: 'MV3',
                note: 'Sanitized HTML & tokens',
                color: '#059669',
              },
              {
                label: 'Export Targets',
                value: '4 Hosts',
                note: 'BlankSpace, GH, Netlify, Vercel',
                color: '#D97706',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-2xl bg-white border border-[#DCE3EE] shadow-xs space-y-1.5"
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
                  {stat.label}
                </div>
                <div
                  className="font-display text-2xl font-bold"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-[#525866]">{stat.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
            How It&apos;s Built
          </p>
          <h2 className="font-display text-3xl font-bold text-[#111318]">
            Designed for speed, ownership, and clean output.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              Icon: Layers,
              title: 'Editable Everything',
              desc: 'Every template and captured section opens in GrapesJS with full Style, Layer, and Block controls.',
              bg: '#EFF6FF',
              color: '#1D4ED8',
            },
            {
              Icon: ShieldCheck,
              title: 'Sanitized by Default',
              desc: 'Captured markup strips scripts, inline event handlers, and form input values before saving.',
              bg: '#ECFDF5',
              color: '#059669',
            },
            {
              Icon: Code2,
              title: 'Zero Platform Lock-in',
              desc: 'Download standalone HTML/CSS ZIPs or deploy straight to GitHub Pages, Netlify, or Vercel.',
              bg: '#F5F3FF',
              color: '#7C3AED',
            },
            {
              Icon: Globe,
              title: 'Multi-Page Sync',
              desc: 'Keep headers, footers, navigation links, and Brand Kit tokens consistent across every page.',
              bg: '#FFFBEB',
              color: '#D97706',
            },
          ].map(({ Icon, title, desc, bg, color }) => (
            <div
              key={title}
              className="p-5 rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#93C5FD] transition-colors space-y-3"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: bg, color }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#111318]">{title}</h3>
              <p className="text-sm text-[#525866] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-2xl border border-[#DCE3EE] bg-white overflow-hidden grid lg:grid-cols-12 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.2)]">
          {/* Left Dark Contact Info */}
          <div
            className="lg:col-span-5 p-8 sm:p-10 text-white flex flex-col justify-between space-y-8"
            style={{
              background: 'linear-gradient(155deg, #0F172A 0%, #1E1B4B 60%, #0F172A 100%)',
            }}
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#93C5FD]">
                <MessageSquare className="w-3.5 h-3.5" />
                Get in touch
              </span>
              <h2 className="font-display text-3xl font-bold leading-tight">
                Questions, template requests, or feedback?
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Send us a note about new template categories, Chrome extension capture ideas, or
                custom deployment workflows.
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/10 text-sm">
              <div className="flex items-center gap-3 text-[#E2E8F0]">
                <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>hello@blankspace.studio</span>
              </div>
              <div className="flex items-center gap-3 text-[#E2E8F0]">
                <MapPin className="w-4 h-4 text-[#34D399] shrink-0" />
                <span>San Francisco · Remote Worldwide</span>
              </div>
              <div className="flex items-center gap-3 text-[#94A3B8] text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-[#34D399]" />
                <span>Typical response time: under 24 hours</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Form */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            {submitted ? (
              <div className="h-full flex flex-col items-start justify-center space-y-4 py-8">
                <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#111318]">
                  Message received, {submitted.name}!
                </h3>
                <p className="text-sm text-[#525866] leading-relaxed max-w-md">
                  We logged your <span className="font-semibold text-[#111318]">{submitted.topic}</span>{' '}
                  note at {submitted.sentAt} and will reply to{' '}
                  <span className="font-mono text-xs text-[#1D4ED8]">{submitted.email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="px-4 py-2 text-sm font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
                    Topic
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CONTACT_TOPICS.map((t) => {
                      const active = topic === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#111318] border-[#111318] text-white'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#525866] hover:border-[#93C5FD] hover:text-[#1D4ED8]'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[#111318] mb-1.5">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-[#111318] mb-1.5">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-sm font-medium text-[#111318] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your project, template idea, or question..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#CBD2DC] rounded-lg bg-[#F8FAFC] focus:bg-white focus:border-[#1D4ED8] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-lg cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
                  style={{
                    background: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
                  }}
                >
                  <Send className="w-4 h-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
