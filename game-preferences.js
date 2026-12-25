/* Bridge the family menu to the existing per-player stores used by the games. */
(function (root) {
  function create(storage) {
    const keys = ['ll.music', 'll.mute', 'll.quality'];
    const scoped = (player, key) => player && /^[A-Za-z0-9-]{1,40}$/.test(player) ? `p:${player}:${key}` : key;
    const read = key => { try { return storage.getItem(key); } catch (_) { return null; } };
    const write = (key, value) => { try { storage.setItem(key, String(value)); } catch (_) {} };
    return {
      get(player, key) {
        const value = read(scoped(player, key));
        return value === null ? read(key) : value;
      },
      set(player, key, value) {
        if (!keys.includes(key)) return;
        write(scoped(player, key), value);
        // Keep compatibility with direct links and the original device settings.
        write(key, value);
      },
      prepare(player) {
        for (const key of keys) {
          const target = scoped(player, key), legacy = read(key);
          // Never overwrite settings changed inside a game, or force a default
          // graphics quality when the game should detect the device itself.
          if (target !== key && read(target) === null && legacy !== null) write(target, legacy);
        }
      }
    };
  }
  if (typeof module === 'object' && module.exports) module.exports = { create };
  else root.ReadingQuestPreferences = { create };
})(typeof window === 'object' ? window : globalThis);
