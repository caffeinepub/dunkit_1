import { hashPassword } from "./crypto";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
}

export interface Message {
  id: string;
  senderId: string;
  encryptedContent: string;
  type: "text" | "image" | "video" | "voice";
  attachmentDataUrl?: string;
  timestamp: number;
  deleted: boolean;
}

const USERS_KEY = "dunkit_users";
const MESSAGES_KEY = "dunkit_messages";
const SESSION_KEY = "dunkit_session";

// ──────────────────────────────────────────────
// Seed initial users (called on app init)
// ──────────────────────────────────────────────
export async function seedUsers(): Promise<void> {
  const existing = localStorage.getItem(USERS_KEY);
  if (existing) return;

  const [jordanHash, galHash] = await Promise.all([
    hashPassword("jordan@2020"),
    hashPassword("gal@2020"),
  ]);

  const users: User[] = [
    { id: "jordan", username: "Jordan", passwordHash: jordanHash },
    { id: "gal", username: "Gal", passwordHash: galHash },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// ──────────────────────────────────────────────
// User helpers
// ──────────────────────────────────────────────
export function getUsers(): User[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]") as User[];
  } catch {
    return [];
  }
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function updateUser(
  id: string,
  updates: Partial<Pick<User, "username" | "passwordHash">>,
): void {
  const users = getUsers().map((u) => (u.id === id ? { ...u, ...updates } : u));
  saveUsers(users);
}

// ──────────────────────────────────────────────
// Message helpers
// ──────────────────────────────────────────────
export function getMessages(): Message[] {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_KEY) || "[]") as Message[];
  } catch {
    return [];
  }
}

export function saveMessages(messages: Message[]): void {
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
}

export function addMessage(message: Message): void {
  const messages = getMessages();
  messages.push(message);
  saveMessages(messages);
}

export function deleteAllMessages(): void {
  saveMessages([]);
}

/** Filters out messages older than 7 days and deleted ones, then saves */
export function pruneMessages(): Message[] {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const fresh = getMessages().filter(
    (m) => !m.deleted && m.timestamp >= cutoff,
  );
  saveMessages(fresh);
  return fresh;
}

// ──────────────────────────────────────────────
// Session helpers (sessionStorage)
// ──────────────────────────────────────────────
export function getSession(): { userId: string } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(userId: string): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
