/* Jacopo OS Portal V12 — helpers purs pour formats de documents. */
export const JACOPO_META_SHEET = '__JACOPO_META';

export function encodeJacopoSheetMetadata(meta = {}) {
  const payload = {
    version: 1,
    validations: meta.validations && typeof meta.validations === 'object' ? meta.validations : {},
    conditions: meta.conditions && typeof meta.conditions === 'object' ? meta.conditions : {}
  };
  const json = JSON.stringify(payload);
  if (json.length > 28000) {
    throw new Error('Les règles enregistrées du classeur dépassent la limite intégrée. Réduisez le nombre de règles avant export.');
  }
  return json;
}

export function decodeJacopoSheetMetadata(raw) {
  const empty = { version: 1, validations: {}, conditions: {} };
  if (raw === null || raw === undefined || raw === '') return empty;
  try {
    const parsed = JSON.parse(String(raw));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
    return {
      version: 1,
      validations: parsed.validations && typeof parsed.validations === 'object' && !Array.isArray(parsed.validations) ? parsed.validations : {},
      conditions: parsed.conditions && typeof parsed.conditions === 'object' && !Array.isArray(parsed.conditions) ? parsed.conditions : {}
    };
  } catch {
    return empty;
  }
}

export function secondsToSrtTime(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value < 0) throw new RangeError('Le temps SRT doit être un nombre positif ou nul.');
  const ms = Math.round(value * 1000);
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
}

export function srtTimeToSeconds(value) {
  const match = String(value).trim().match(/^(\d{2,}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const millis = Number(match[4]);
  if (minutes > 59 || seconds > 59) return null;
  return hours * 3600 + minutes * 60 + seconds + millis / 1000;
}

export function parseSrtDocument(source) {
  const raw = String(source ?? '').replace(/^\uFEFF/, '').replace(/\r/g, '').trim();
  if (!raw) return [];
  const entries = [];
  for (const block of raw.split(/\u000A\s*\u000A/)) {
    const lines = block.split('\u000A');
    const timeLine = lines.find(line => line.includes('-->'));
    if (!timeLine) continue;
    const match = timeLine.match(/(\d{2,}:\d{2}:\d{2}[,.]\d{3})\s+-->\s+(\d{2,}:\d{2}:\d{2}[,.]\d{3})/);
    if (!match) continue;
    const start = srtTimeToSeconds(match[1]);
    const end = srtTimeToSeconds(match[2]);
    const timeIndex = lines.indexOf(timeLine);
    const text = lines.slice(timeIndex + 1).join('\u000A').trim();
    if (start === null || end === null || end <= start || !text) continue;
    entries.push({ start, end, text: text.slice(0, 500) });
    if (entries.length >= 100) break;
  }
  return entries;
}

export function buildSrtDocument(entries) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('Ajoutez au moins un sous-titre avant l’export.');
  if (entries.length > 100) throw new RangeError('Un projet peut contenir au maximum 100 sous-titres.');
  return entries
    .slice()
    .sort((a, b) => Number(a.start) - Number(b.start))
    .map((entry, index) => {
      const start = Number(entry.start);
      const end = Number(entry.end);
      const text = String(entry.text ?? '').trim();
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start || !text) {
        throw new Error(`Le sous-titre ${index + 1} contient des horaires ou un texte invalides.`);
      }
      return `${index + 1}\u000A${secondsToSrtTime(start)} --> ${secondsToSrtTime(end)}\u000A${text.replace(/-->/g, '→').slice(0, 500)}`;
    })
    .join('\u000A\u000A') + '\u000A';
}
