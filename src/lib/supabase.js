import { createClient } from '@supabase/supabase-js';

// Default mock seed data (matching AutomataShield.cpp and supabase_schema.sql)
const DEFAULT_USERS = [
  {
    id: '1',
    username: 'test1',
    password: 'palak',
    failed_attempts: 0,
    is_locked: false,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: '2',
    username: 'test2',
    password: 'palak',
    failed_attempts: 2,
    is_locked: false,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: '3',
    username: 'test3',
    password: 'palak',
    failed_attempts: 5,
    is_locked: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

const DEFAULT_LOGS = [
  {
    id: 'l1',
    username: 'test1',
    event_type: 'REGISTER',
    risk_level: 'LOW',
    dfa_state: 'q0',
    details: 'User account created',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
  },
  {
    id: 'l2',
    username: 'test1',
    event_type: 'LOGIN_SUCCESS',
    risk_level: 'LOW',
    dfa_state: 'q0',
    details: 'Login verified. Automaton reset to q0',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: 'l3',
    username: 'test2',
    event_type: 'LOGIN_FAILED',
    risk_level: 'LOW',
    dfa_state: 'q1',
    details: 'Incorrect password entered',
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    id: 'l4',
    username: 'test2',
    event_type: 'LOGIN_FAILED',
    risk_level: 'LOW',
    dfa_state: 'q2',
    details: 'Incorrect password entered',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    id: 'l5',
    username: 'test3',
    event_type: 'LOGIN_FAILED',
    risk_level: 'MEDIUM',
    dfa_state: 'q3',
    details: 'Warning threshold: 3 failed attempts',
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString()
  },
  {
    id: 'l6',
    username: 'test3',
    event_type: 'LOGIN_FAILED',
    risk_level: 'HIGH',
    dfa_state: 'q4',
    details: 'High risk alert: 4 failed attempts',
    created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString()
  },
  {
    id: 'l7',
    username: 'test3',
    event_type: 'ATTACK_DETECTED',
    risk_level: 'CRITICAL',
    dfa_state: 'q5',
    details: 'Brute-force pattern identified. Account locked.',
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString()
  }
];

// Normalize Supabase Project URL — handles common paste mistakes
export function normalizeSupabaseUrl(rawUrl) {
  if (!rawUrl) return '';
  let url = rawUrl.trim();

  // If user pasted the dashboard URL: https://supabase.com/dashboard/project/<ref>
  const dashboardMatch = url.match(/supabase\.com\/dashboard\/project\/([a-z0-9_-]+)/i);
  if (dashboardMatch && dashboardMatch[1]) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  // If user pasted just the project reference id (16-20 chars, no dots)
  if (/^[a-z0-9_-]{15,30}$/i.test(url)) {
    return `https://${url}.supabase.co`;
  }

  // Strip /rest/v1 if accidentally included
  url = url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

  // Ensure https://
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }

  return url;
}

// Helper to get active credentials
export function getSupabaseCredentials() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const localUrl = localStorage.getItem('automatashield_supabase_url');
  const localKey = localStorage.getItem('automatashield_supabase_key');

  const rawUrl = localUrl || (envUrl && !envUrl.includes('your-project-ref') ? envUrl : '');
  const url = normalizeSupabaseUrl(rawUrl);
  const key = (localKey || (envKey && !envKey.includes('your-anon-key') ? envKey : '')).trim();

  return { url, key, isConfigured: Boolean(url && key) };
}

export function saveSupabaseCredentials(url, key) {
  const cleanUrl = normalizeSupabaseUrl(url);
  const cleanKey = (key || '').trim();
  if (cleanUrl && cleanKey) {
    localStorage.setItem('automatashield_supabase_url', cleanUrl);
    localStorage.setItem('automatashield_supabase_key', cleanKey);
  } else {
    localStorage.removeItem('automatashield_supabase_url');
    localStorage.removeItem('automatashield_supabase_key');
  }
}

let supabaseClient = null;

export function getClient() {
  const { url, key, isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;

  if (!supabaseClient || supabaseClient.supabaseUrl !== url) {
    try {
      supabaseClient = createClient(url, key);
    } catch (err) {
      console.error('Failed to initialize Supabase client:', err);
      supabaseClient = null;
    }
  }
  return supabaseClient;
}

// Check real Supabase connection
export async function testSupabaseConnection(customUrl, customKey) {
  try {
    const rawUrl = customUrl || getSupabaseCredentials().url;
    const url = normalizeSupabaseUrl(rawUrl);
    const key = (customKey || getSupabaseCredentials().key || '').trim();
    if (!url || !key) return { success: false, message: 'Missing URL or Anon Key' };

    const client = createClient(url, key);
    const { data, error } = await client.from('users').select('id').limit(1);

    if (error) {
      return {
        success: false,
        message: `Connected to Supabase (${url}), but got error on 'users' table: ${error.message}. Did you run the SQL migration?`
      };
    }
    return { success: true, message: `Successfully connected to Supabase! (${url})` };
  } catch (err) {
    return { success: false, message: err.message || 'Connection failed' };
  }
}

// ---------------- LOCAL STORAGE FALLBACK HELPERS ----------------
function getLocalUsers() {
  const stored = localStorage.getItem('automatashield_local_users');
  if (!stored) {
    localStorage.setItem('automatashield_local_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_USERS;
  }
}

function saveLocalUsers(users) {
  localStorage.setItem('automatashield_local_users', JSON.stringify(users));
}

function getLocalLogs() {
  const stored = localStorage.getItem('automatashield_local_logs');
  if (!stored) {
    localStorage.setItem('automatashield_local_logs', JSON.stringify(DEFAULT_LOGS));
    return DEFAULT_LOGS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return DEFAULT_LOGS;
  }
}

function saveLocalLogs(logs) {
  localStorage.setItem('automatashield_local_logs', JSON.stringify(logs));
}

// ---------------- HIGH LEVEL REPOSITORY API ----------------

export async function fetchAllUsers() {
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').select('*').order('created_at', { ascending: false });
      if (!error && data) return { data, isSupabase: true };
    } catch (e) {
      console.warn('Supabase fetch failed, falling back to local storage:', e);
    }
  }
  return { data: getLocalUsers(), isSupabase: false };
}

export async function registerNewUser(username, password) {
  const client = getClient();
  const cleanName = username.trim().toLowerCase();

  if (client) {
    try {
      // Check existing
      const { data: existing } = await client.from('users').select('id').eq('username', cleanName).single();
      if (existing) {
        return { success: false, message: 'Username already registered.' };
      }

      const { data, error } = await client
        .from('users')
        .insert([{
          username: cleanName,
          password: password,
          failed_attempts: 0,
          is_locked: false
        }])
        .select()
        .single();

      if (error) throw error;

      await logSecurityEvent(cleanName, 'REGISTER', 'LOW', 'q0', 'New account created successfully');
      return { success: true, user: data, isSupabase: true };
    } catch (err) {
      console.warn('Supabase register failed, trying fallback:', err);
      // Fallback
    }
  }

  // Local storage fallback
  const localUsers = getLocalUsers();
  if (localUsers.some(u => u.username.toLowerCase() === cleanName)) {
    return { success: false, message: 'Username already registered.' };
  }

  const newUser = {
    id: 'u_' + Date.now(),
    username: cleanName,
    password: password,
    failed_attempts: 0,
    is_locked: false,
    created_at: new Date().toISOString()
  };

  localUsers.unshift(newUser);
  saveLocalUsers(localUsers);
  await logSecurityEvent(cleanName, 'REGISTER', 'LOW', 'q0', 'New account created in local store');

  return { success: true, user: newUser, isSupabase: false };
}

export async function findUserByUsername(username) {
  const cleanName = username.trim().toLowerCase();
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').select('*').eq('username', cleanName).maybeSingle();
      if (!error && data) return data;
    } catch (e) {
      console.warn('Supabase query error:', e);
    }
  }
  const local = getLocalUsers();
  return local.find(u => u.username.toLowerCase() === cleanName) || null;
}

export async function updateUserState(username, { failed_attempts, is_locked }) {
  const cleanName = username.trim().toLowerCase();
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .update({
          failed_attempts,
          is_locked,
          updated_at: new Date().toISOString()
        })
        .eq('username', cleanName)
        .select()
        .single();
      if (!error && data) return data;
    } catch (e) {
      console.warn('Supabase update error:', e);
    }
  }

  const local = getLocalUsers();
  const index = local.findIndex(u => u.username.toLowerCase() === cleanName);
  if (index !== -1) {
    local[index] = {
      ...local[index],
      failed_attempts,
      is_locked,
      updated_at: new Date().toISOString()
    };
    saveLocalUsers(local);
    return local[index];
  }
  return null;
}

export async function unlockUserAccount(username) {
  const updated = await updateUserState(username, { failed_attempts: 0, is_locked: false });
  await logSecurityEvent(
    username,
    'ACCOUNT_UNLOCKED',
    'LOW',
    'q0',
    'Administrator reset account state and unlocked user.'
  );
  return updated;
}

export async function fetchSecurityLogs(limit = 100) {
  const client = getClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('security_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (!error && data) return { logs: data, isSupabase: true };
    } catch (e) {
      console.warn('Supabase logs fetch error:', e);
    }
  }
  return { logs: getLocalLogs().slice(0, limit), isSupabase: false };
}

export async function logSecurityEvent(username, eventType, riskLevel, dfaState, details = '') {
  const client = getClient();
  const logEntry = {
    username: username || 'ANONYMOUS',
    event_type: eventType,
    risk_level: riskLevel,
    dfa_state: dfaState,
    details: details || '',
    created_at: new Date().toISOString()
  };

  if (client) {
    try {
      const { error } = await client.from('security_logs').insert([logEntry]);
      if (!error) return true;
    } catch (e) {
      console.warn('Supabase insert log error:', e);
    }
  }

  const localLogs = getLocalLogs();
  localLogs.unshift({
    id: 'log_' + Date.now() + Math.random().toString(36).substr(2, 4),
    ...logEntry
  });
  saveLocalLogs(localLogs.slice(0, 500));
  return true;
}

export async function clearAllLogs() {
  const client = getClient();
  if (client) {
    try {
      await client.from('security_logs').delete().neq('username', '__never__');
    } catch (e) {
      console.warn('Supabase delete logs error:', e);
    }
  }
  saveLocalLogs([]);
  return true;
}

export function subscribeToRealtimeChanges(onUsersChanged, onLogsChanged) {
  const client = getClient();
  if (!client) return null;

  try {
    const channel = client
      .channel('automatashield_realtime_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        if (onUsersChanged) onUsersChanged();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'security_logs' }, () => {
        if (onLogsChanged) onLogsChanged();
      })
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  } catch (err) {
    console.warn('Supabase Realtime subscription error:', err);
    return null;
  }
}

