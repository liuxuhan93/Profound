import { Session } from '@/types/session';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

// Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Read sessions from file
export function getSessions(): Session[] {
  ensureDataDir();
  
  if (!fs.existsSync(SESSIONS_FILE)) {
    return [];
  }

  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading sessions:', error);
    return [];
  }
}

// Write sessions to file
export function saveSessions(sessions: Session[]): void {
  ensureDataDir();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

// Get a single session by ID
export function getSessionById(id: string): Session | null {
  const sessions = getSessions();
  return sessions.find(s => s.id === id) || null;
}

// Create a new session
export function createSession(session: Session): Session {
  const sessions = getSessions();
  sessions.push(session);
  saveSessions(sessions);
  return session;
}

// Delete a session
export function deleteSession(id: string): boolean {
  const sessions = getSessions();
  const filtered = sessions.filter(s => s.id !== id);
  
  if (filtered.length === sessions.length) {
    return false; // Session not found
  }
  
  saveSessions(filtered);
  return true;
}
