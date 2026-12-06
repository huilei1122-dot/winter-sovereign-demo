export function iconSvg(name, size = 16) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="display:inline-block;vertical-align:-3px;flex-shrink:0"`;
  switch (name) {
    case 'chips':
      // Tactical Intel Microchip SVG (replaces diamond emoji everywhere!)
      return `<svg ${s}><rect x="6" y="6" width="12" height="12" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/><rect x="9" y="9" width="6" height="6" rx="1" fill="#f59e0b"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" stroke="#7dd3fc" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    case 'wood':
      return `<svg ${s}><path d="M4 17l7-11 7 11H4z" fill="#78350f" stroke="#d97706" stroke-width="1.6"/><path d="M12 17v4M7 13h10" stroke="#fbbf24" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    case 'coal':
      return `<svg ${s}><polygon points="6,19 3,12 8,5 16,5 21,12 18,19" fill="#1e293b" stroke="#94a3b8" stroke-width="1.7"/><polygon points="9,15 12,8 16,14" fill="#f97316" fill-opacity="0.75"/></svg>`;
    case 'food':
      return `<svg ${s}><path d="M4 12h16c0 4.5-3.5 8-8 8s-8-3.5-8-8z" fill="#7c2d12" stroke="#fbbf24" stroke-width="1.6"/><path d="M8 8c0-1.5 1-2 1-3.5M12 8c0-1.5 1-2 1-3.5M16 8c0-1.5 1-2 1-3.5" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    case 'steel':
      return `<svg ${s}><polygon points="4,15 9,7 20,7 15,15" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/><polygon points="4,15 15,15 15,18 4,18" fill="#334155" stroke="#94a3b8" stroke-width="1.4"/></svg>`;
    default:
      return '';
  }
}

export function mapNodeArtSvg(type) {
  switch (type) {
    case 'scout':
      return `<svg viewBox="0 0 80 80" width="56" height="56"><rect width="80" height="80" rx="10" fill="#0d1b2e"/><path d="M12 58 L28 38 L52 38 L68 58 Z" fill="#1e293b" stroke="#7dd3fc" stroke-width="2"/><circle cx="40" cy="26" r="12" fill="none" stroke="#38bdf8" stroke-width="2.5"/><path d="M40 26 L52 16" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/><circle cx="52" cy="16" r="3" fill="#fbbf24"/></svg>`;
    case 'gather':
      return `<svg viewBox="0 0 80 80" width="56" height="56"><rect width="80" height="80" rx="10" fill="#111a28"/><polygon points="10,64 30,24 52,28 70,64" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><path d="M30 64 L36 40 L48 40 L52 64 Z" fill="#090d14" stroke="#f59e0b" stroke-width="2"/><circle cx="42" cy="48" r="4" fill="#fbbf24"/></svg>`;
    case 'capture':
      return `<svg viewBox="0 0 80 80" width="56" height="56"><rect width="80" height="80" rx="10" fill="#111b2a"/><rect x="28" y="24" width="24" height="42" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><line x1="40" y1="8" x2="40" y2="24" stroke="#7dd3fc" stroke-width="3"/><circle cx="40" cy="12" r="5" fill="#f59e0b"/><path d="M22 66 L58 66" stroke="#94a3b8" stroke-width="3"/></svg>`;
    case 'rally':
      return `<svg viewBox="0 0 80 80" width="56" height="56"><rect width="80" height="80" rx="10" fill="#210d12"/><polygon points="14,64 20,26 32,26 32,38 48,38 48,26 60,26 66,64" fill="#3b1219" stroke="#ef4444" stroke-width="2.2"/><circle cx="40" cy="48" r="8" fill="#dc2626" stroke="#fca5a5" stroke-width="1.5"/><path d="M26 16 L40 28 L54 16" stroke="#fca5a5" stroke-width="2.5" fill="none"/></svg>`;
    case 'capital':
      return `<svg viewBox="0 0 80 80" width="56" height="56"><rect width="80" height="80" rx="10" fill="#1f150c"/><polygon points="12,66 22,28 32,40 40,14 48,40 58,28 68,66" fill="#451a03" stroke="#fbbf24" stroke-width="2.5"/><circle cx="40" cy="46" r="9" fill="#f59e0b"/></svg>`;
    default:
      return '';
  }
}
