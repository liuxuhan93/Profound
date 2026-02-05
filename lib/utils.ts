export function isValidUrl(urlString: string): boolean {
  try {
    // Add protocol if missing
    let urlToCheck = urlString.trim();
    if (!urlToCheck.match(/^https?:\/\//i)) {
      urlToCheck = 'https://' + urlToCheck;
    }
    
    const url = new URL(urlToCheck);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrl(urlString: string): string {
  const trimmed = urlString.trim();
  if (trimmed.match(/^https?:\/\//i)) {
    return trimmed;
  }
  return 'https://' + trimmed;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
