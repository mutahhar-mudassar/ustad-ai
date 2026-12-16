// Which recorded clip belongs to a line of Arabic. Used by the voice engine (teacher.js) and by
// backend/scripts/build-audio.mjs, so both sides must compute exactly the same key.
// Punctuation and separators are ignored, so "مَا اسْمُكَ؟" and "مَا اسْمُكَ" share a clip.
export function normalizeForAudio(text) {
  return String(text || "").normalize("NFC").replace(/[`*_]/g, "").replace(/[·—–←→≠،,؟?!.:;"'()[\]«»۔]/g, " ").replace(/\s+/g, " ").trim();
}

export function audioKey(text) {
  const norm = normalizeForAudio(text);
  let h = 0x811c9dc5; // FNV-1a over the UTF-16 code units
  for (let i = 0; i < norm.length; i++) {
    const c = norm.charCodeAt(i);
    h ^= c & 0xff; h = Math.imul(h, 16777619);
    h ^= c >>> 8; h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0") + norm.length.toString(36);
}
