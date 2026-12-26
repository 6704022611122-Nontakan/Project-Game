/**
 * The build that runs inside the Claude app (npm run build:app). There is no game server
 * there, so online play is hidden, and saves also go to the player's own account storage.
 */
export const IN_APP: boolean = import.meta.env?.MODE === 'app';

const SAVE_KEY = 'chronicles_of_aetheria_save_v1';
type Doc = { get(): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>; set(d: Record<string, unknown>): Promise<void>; delete(): Promise<void> };

let doc: Doc | null = null;
let waiting: string | null = null;
let busy = false;

const through = async (data: BlobPart, stream: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
export const pack = async (text: string): Promise<string> => { let s = ''; for (const b of await through(text, new CompressionStream('gzip'))) s += String.fromCharCode(b); return btoa(s); };
export const unpack = async (b64: string): Promise<string> => new TextDecoder().decode(await through(Uint8Array.from(atob(b64), c => c.charCodeAt(0)), new DecompressionStream('gzip')));
const read = (): string | null => { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } };
const stamp = (raw: string | null): number => { try { return raw ? Number(JSON.parse(raw).timestamp) || 0 : 0; } catch { return 0; } };

/**
 * Brings down the account's save if it is newer than this device's. Nothing is ever sent
 * up until this has been read, so an old copy on one device cannot wipe a newer one.
 */
async function connect(isLate: () => boolean): Promise<void> {
  const claude = (window as unknown as { claude?: { use(name: string): Promise<any> } }).claude;
  if (!claude) return;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const id = await user?.id();
  if (!db || !id) return;
  const mine: Doc = db.doc(`data/users/${id}/save`), snap = await mine.get();
  const cloud = snap.data(), local = read();
  if (snap.exists && Number(cloud?.at) > stamp(local)) {
    if (isLate()) return; // the player is already playing: leave the account's copy alone
    localStorage.setItem(SAVE_KEY, await unpack(String(cloud!.save)));
  }
  doc = mine;
  if (local && stamp(local) > Number(cloud?.at || 0)) push(local);
}

/** Waits for the account a few seconds at most, then lets the game start anyway. */
export async function prepareApp(): Promise<void> {
  let late = false;
  const ready = connect(() => late).catch(e => console.warn('Account save unavailable:', e?.code || e));
  await Promise.race([ready, new Promise(r => setTimeout(r, 7000))]);
  late = true;
}

/** One write at a time, always of the latest save. */
export async function push(raw: string): Promise<void> {
  waiting = raw;
  if (!doc || busy) return;
  busy = true;
  try {
    while (waiting) { const next = waiting; waiting = null; await doc.set({ at: stamp(next), save: await pack(next) }); }
  } catch (e) { console.warn('Account save failed; it is still on this device:', (e as { code?: string })?.code || e); }
  busy = false;
}
export function forget(): void { waiting = null; doc?.delete().catch(() => {}); }
