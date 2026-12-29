function weddingGuestReady() {
  const config = window.WEDDING_CONFIG;
  return Boolean(config?.supabaseUrl && config?.supabasePublishableKey);
}

async function weddingGuestRequest(kind, options = {}) {
  if (!weddingGuestReady()) throw new Error('Guest database is not configured');
  const config = window.WEDDING_CONFIG;
  const base = config.supabaseUrl.replace(/\/+$/, '');
  if (!base.startsWith('https://')) throw new Error('HTTPS is required');
  const table = kind === 'wishes' ? 'wedding_wishes' : 'wedding_rsvp';
  const query = options.method === 'POST' || kind !== 'wishes'
    ? '' : '?select=name,message&order=id.desc&limit=40';
  return fetch(base + '/rest/v1/' + table + query, {
    ...options,
    headers: {
      'apikey': config.supabasePublishableKey,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
      ...options.headers,
    },
  });
}
