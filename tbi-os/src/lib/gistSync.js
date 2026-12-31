const CONFIG_KEY = 'tbi_os_gist_config';
const DB_KEY = 'tbi_os_local_db';
const DEFAULT_FILENAME = 'tbi-os-db.json';

export function loadLocalDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalDb(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

export function loadGistConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      return { token: '', gistId: '', filename: DEFAULT_FILENAME, autoSync: true };
    }
    const parsed = JSON.parse(raw);
    return {
      token: parsed.token || '',
      gistId: parsed.gistId || '',
      filename: parsed.filename || DEFAULT_FILENAME,
      autoSync: parsed.autoSync !== false,
    };
  } catch {
    return { token: '', gistId: '', filename: DEFAULT_FILENAME, autoSync: true };
  }
}

export function saveGistConfig(config) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearGistConfig() {
  localStorage.removeItem(CONFIG_KEY);
}

function buildHeaders(token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

export async function createCloudGist(token, data, filename = DEFAULT_FILENAME) {
  if (!token || !token.trim()) {
    throw new Error('GitHub Personal Access Token (with gist scope) is required.');
  }

  const payload = {
    description: `TBI OS Cloud Database - ${data?.meta?.institutionName || 'Campus TBI'}`,
    public: false,
    files: {
      [filename]: {
        content: JSON.stringify(data, null, 2),
      },
    },
  };

  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: buildHeaders(token),
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub API error (${res.status})`);
  }

  const json = await res.json();
  return {
    gistId: json.id,
    htmlUrl: json.html_url,
    updatedAt: json.updated_at,
  };
}

export async function pushToGist(config, data) {
  if (!config?.token?.trim() || !config?.gistId?.trim()) {
    throw new Error('Configure both GitHub Token and Gist ID before pushing.');
  }
  const filename = config.filename || DEFAULT_FILENAME;
  const res = await fetch(`https://api.github.com/gists/${config.gistId.trim()}`, {
    method: 'PATCH',
    headers: buildHeaders(config.token),
    body: JSON.stringify({
      files: {
        [filename]: {
          content: JSON.stringify(data, null, 2),
        },
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Push failed (${res.status})`);
  }

  const json = await res.json();
  return { updatedAt: json.updated_at, htmlUrl: json.html_url };
}

export async function pullFromGist(config) {
  if (!config?.gistId?.trim()) {
    throw new Error('Enter a Gist ID to pull data from GitHub Cloud.');
  }
  const filename = config.filename || DEFAULT_FILENAME;
  const res = await fetch(`https://api.github.com/gists/${config.gistId.trim()}`, {
    method: 'GET',
    headers: buildHeaders(config.token),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Pull failed (${res.status})`);
  }

  const json = await res.json();
  const fileObj = json.files?.[filename] || Object.values(json.files || {})[0];
  if (!fileObj) {
    throw new Error(`File "${filename}" was not found inside this Gist.`);
  }

  let content = fileObj.content;
  if (fileObj.truncated && fileObj.raw_url) {
    const rawRes = await fetch(fileObj.raw_url);
    content = await rawRes.text();
  }

  const parsed = JSON.parse(content);
  return { data: parsed, updatedAt: json.updated_at };
}
