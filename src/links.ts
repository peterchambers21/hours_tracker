// Helpers for project links: checking what the user typed and labelling common sites.

export type UrlCheck = { ok: true; url: string } | { ok: false; error: string };

const LOCAL_FILE_ERROR =
  'That looks like a file on this computer, which won’t open on other devices or for anyone else. ' +
  'Upload it to Google Drive, OneDrive or GitHub and paste its share link instead.';

/**
 * Turns what the user typed into a full web address, or explains why it can't be used.
 * "github.com/me/repo" becomes "https://github.com/me/repo".
 */
export function checkUrl(input: string): UrlCheck {
  const text = input.trim();
  if (!text) return { ok: false, error: 'Enter a link.' };

  // C:\..., \\server\share, /home/..., ~/..., file://...
  if (/^[a-z]:[\\/]/i.test(text) || /^(\\\\|\/|~|file:)/i.test(text)) {
    return { ok: false, error: LOCAL_FILE_ERROR };
  }

  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return { ok: false, error: 'That doesn’t look like a web link.' };
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return { ok: false, error: 'Only web links (https://…) can be saved.' };
  }
  if (!url.hostname.includes('.')) {
    return { ok: false, error: 'That doesn’t look like a web link.' };
  }
  return { ok: true, url: url.href };
}

/** Short name of the site a link points to, shown as a badge: "GitHub", "Google Doc", ... */
export function siteLabel(href: string): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return 'Link';
  }
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;

  if (host === 'github.com' || host.endsWith('.github.com')) return 'GitHub';
  if (host === 'docs.google.com') {
    if (path.startsWith('/document')) return 'Google Doc';
    if (path.startsWith('/spreadsheets')) return 'Google Sheet';
    if (path.startsWith('/presentation')) return 'Google Slides';
    if (path.startsWith('/forms')) return 'Google Form';
    return 'Google Docs';
  }
  if (host === 'drive.google.com') return 'Google Drive';
  if (host === 'onedrive.live.com' || host === '1drv.ms' || host.endsWith('.sharepoint.com')) return 'OneDrive';
  if (host === 'dropbox.com') return 'Dropbox';
  if (host === 'figma.com') return 'Figma';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  if (host === 'notion.so' || host.endsWith('.notion.site')) return 'Notion';
  if (host === 'overleaf.com') return 'Overleaf';
  if (host === 'trello.com') return 'Trello';
  return host;
}

/** A title to use when the user leaves it blank: "owner/repo" for GitHub, else the site name. */
export function defaultTitle(href: string): string {
  const url = new URL(href);
  if (siteLabel(href) === 'GitHub') {
    const [owner, repo] = url.pathname.split('/').filter(Boolean);
    if (owner) return repo ? `${owner}/${repo}` : owner;
  }
  return siteLabel(href);
}
