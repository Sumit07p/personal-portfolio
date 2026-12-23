import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface ContactSectionProps {
  onCopyEmail: () => void;
  copied: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onCopyEmail, copied }) => {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${name.trim() || 'A Visitor'}`
    );
    const body = encodeURIComponent(
      `${message.trim()}\n\n---\nFrom: ${name.trim() || 'Anonymous'}\nReply-To: ${
        senderEmail.trim() || 'Not provided'
      }`
    );
    window.location.href = `mailto:${PORTFOLIO.email}?subject=${subject}&body=${body}`;
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3800);
  };

  const handleDownloadSnapshot = () => {
    const blob = new Blob([JSON.stringify(PORTFOLIO, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${PORTFOLIO.firstName.toLowerCase()}-${PORTFOLIO.lastName.toLowerCase()}-portfolio.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="contact"
      className="relative z-10 min-h-screen flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-28"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left editorial callout */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.02]">
              Get in{' '}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                touch.
              </span>
            </h2>
            <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
              Third-year B.Tech CSE student seeking AI/ML, Data Science, or Software
              Development internships. Feel free to reach out by email, phone, or the form.
            </p>

            {/* Primary email actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-sm font-medium transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: 'var(--accent)', color: '#09090b' }}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to clipboard' : PORTFOLIO.email}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSnapshot}
                className="glass-panel rounded-full px-4 py-3 inline-flex items-center gap-2 text-xs font-mono text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON CV
              </button>
            </div>

            {/* Social links */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              {[
                { label: 'GitHub', href: PORTFOLIO.github, icon: <Github className="w-4 h-4" /> },
                { label: 'LinkedIn', href: PORTFOLIO.linkedin, icon: <Linkedin className="w-4 h-4" /> },
                { label: PORTFOLIO.phone, href: `tel:${PORTFOLIO.phone.replace(/\s+/g, '')}`, icon: <Phone className="w-4 h-4" /> },
                { label: 'Email', href: `mailto:${PORTFOLIO.email}`, icon: <Mail className="w-4 h-4" /> },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="glass-panel rounded-full px-4 py-2 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                >
                  {social.icon}
                  {social.label}
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 space-y-4"
          >
            <div className="mb-1">
              <p className="font-display text-lg font-medium">Send a message</p>
            </div>
            <p className="text-xs text-[var(--muted)] pb-2">
              Opens a pre-filled draft directly in your email client.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Lee"
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg)]/60 border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-[var(--ink)] placeholder:text-[var(--muted)]/60 transition-colors"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  Reply Email
                </span>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="jordan@studio.com"
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg)]/60 border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-[var(--ink)] placeholder:text-[var(--muted)]/60 transition-colors"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Project or Role Details
              </span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about what you're building, timeline, and goals…"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-[var(--bg)]/60 border border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-[var(--ink)] placeholder:text-[var(--muted)]/60 transition-colors resize-none"
              />
            </label>

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-xs font-mono text-[var(--muted)]">
                {sentNotice ? 'Opened in your mail app ✓' : `${PORTFOLIO.location} · ${PORTFOLIO.timezone}`}
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold border border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition-all"
              >
                Open Draft
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* Minimal footer */}
        <footer className="mt-24 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-[var(--muted)]">
          <span>© 2026 {PORTFOLIO.name}</span>
          <div className="flex items-center gap-4">
            <span>{PORTFOLIO.location}</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
            >
              ↑ Top
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
};
