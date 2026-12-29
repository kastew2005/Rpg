/* SaveCoordinator v1
 * Centralized localStorage primitives for Ashes of the Kingdom.
 * This module is intentionally not wired into app.js yet.
 */
(function () {
  "use strict";

  const META_KEY = "ashes-meta-v1";
  const HERO_PREFIX = "ashes-hero-";
  const BACKUP_PREFIX = "ashes-backup-hero-";
  const BACKUP_SUFFIX = "-backup-v1";
  const META_FORMAT = "ashes-kingdom-meta";
  const HERO_FORMAT = "ashes-kingdom-hero";
  const BACKUP_FORMAT = "ashes-kingdom-hero-backup";
  const EXPORT_FORMAT = "ashes-kingdom-hero-export";
  const SCHEMA_VERSION = 1;
  const DOCUMENT_VERSION = 1;
  const BACKUP_VERSION = 1;
  const MAX_ID_LENGTH = 80;
  let fallbackIdCounter = 0;

  function getStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function cloneJson(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (error) {
      return null;
    }
  }

  function isValidId(value) {
    return typeof value === "string" &&
      value.length >= 8 &&
      value.length <= MAX_ID_LENGTH &&
      /^[a-zA-Z0-9_-]+$/.test(value);
  }

  function heroKey(characterId) {
    return HERO_PREFIX + characterId + "-v1";
  }

  function backupKey(characterId) {
    return BACKUP_PREFIX + characterId + "-v1";
  }

  function legacyBackupKey(characterId) {
    return HERO_PREFIX + characterId + BACKUP_SUFFIX;
  }

  function parseJson(raw) {
    try {
      return { ok: true, value: JSON.parse(raw) };
    } catch (error) {
      return { ok: false, error: error };
    }
  }

  function validateMeta(meta) {
    if (!isObject(meta)) return { ok: false, reason: "invalid-meta-object" };
    if (meta.format !== META_FORMAT) return { ok: false, reason: "invalid-meta-format" };
    if (meta.schemaVersion !== SCHEMA_VERSION) return { ok: false, reason: "unsupported-meta-version" };
    if (!Number.isSafeInteger(meta.revision) || meta.revision < 1) return { ok: false, reason: "invalid-meta-revision" };
    if (!Array.isArray(meta.roster)) return { ok: false, reason: "invalid-roster" };
    if (meta.activeCharacterId !== null && !isValidId(meta.activeCharacterId)) {
      return { ok: false, reason: "invalid-active-character-id" };
    }

    const ids = new Set();
    for (let index = 0; index < meta.roster.length; index += 1) {
      const entry = meta.roster[index];
      if (!isObject(entry) || !isValidId(entry.characterId)) {
        return { ok: false, reason: "invalid-roster-entry", index: index };
      }
      if (ids.has(entry.characterId)) return { ok: false, reason: "duplicate-roster-id", index: index };
      ids.add(entry.characterId);
      if (typeof entry.name !== "string" || !entry.name.trim()) {
        return { ok: false, reason: "invalid-roster-name", index: index };
      }
      if (typeof entry.race !== "string" || !entry.race.trim()) {
        return { ok: false, reason: "invalid-roster-race", index: index };
      }
      if (!Number.isFinite(entry.createdAt) || !Number.isFinite(entry.updatedAt)) {
        return { ok: false, reason: "invalid-roster-timestamps", index: index };
      }
    }

    if (meta.activeCharacterId !== null && !ids.has(meta.activeCharacterId)) {
      return { ok: false, reason: "active-character-not-in-roster" };
    }
    if (!Number.isFinite(meta.updatedAt)) return { ok: false, reason: "invalid-meta-updated-at" };
    return { ok: true };
  }

  function validateInvestigationPayload(payload) {
    if (!isObject(payload) || payload.version !== 2) {
      return { ok: false, reason: "invalid-investigation-version" };
    }
    const collections = ["rumors", "clues", "documents", "sources", "notes", "links", "contradictions", "events"];
    for (let index = 0; index < collections.length; index += 1) {
      if (!Array.isArray(payload[collections[index]])) {
        return { ok: false, reason: "invalid-investigation-collection-" + collections[index] };
      }
    }
    if (!isObject(payload.dialogueFlags) || !isObject(payload.notificationPrefs)) {
      return { ok: false, reason: "invalid-investigation-settings" };
    }
    if (!["not_started", "investigating", "ready_for_handoff"].includes(payload.caseStatus)) {
      return { ok: false, reason: "invalid-investigation-case-status" };
    }
    if (!Number.isFinite(payload.updatedAt)) {
      return { ok: false, reason: "invalid-investigation-updated-at" };
    }
    return { ok: true };
  }

  function validateGameplayPayload(payload) {
    if (!isObject(payload) || payload.version !== 1) {
      return { ok: false, reason: "invalid-gameplay-version" };
    }
    if (!isObject(payload.character) ||
        typeof payload.character.name !== "string" ||
        !payload.character.name.trim() ||
        typeof payload.character.race !== "string" ||
        !payload.character.race.trim()) {
      return { ok: false, reason: "invalid-gameplay-character" };
    }
    if (!isObject(payload.gameTime) ||
        !Number.isFinite(payload.gameTime.day) ||
        !Number.isFinite(payload.gameTime.minutes)) {
      return { ok: false, reason: "invalid-gameplay-time" };
    }
    if (!isObject(payload.progression) ||
        !isObject(payload.inventory) ||
        !Array.isArray(payload.inventory.items) ||
        !isObject(payload.inventory.equipment) ||
        !isObject(payload.world) ||
        !isObject(payload.quests)) {
      return { ok: false, reason: "invalid-gameplay-state" };
    }
    return { ok: true };
  }

  function validateHeroDocument(document) {
    if (!isObject(document)) return { ok: false, reason: "invalid-hero-object" };
    if (document.format !== HERO_FORMAT) return { ok: false, reason: "invalid-hero-format" };
    if (document.documentVersion !== DOCUMENT_VERSION) {
      return { ok: false, reason: "unsupported-hero-version" };
    }
    if (!isValidId(document.characterId)) return { ok: false, reason: "invalid-character-id" };
    if (!Number.isSafeInteger(document.revision) || document.revision < 1) {
      return { ok: false, reason: "invalid-hero-revision" };
    }
    if (!Number.isFinite(document.createdAt) || !Number.isFinite(document.updatedAt)) {
      return { ok: false, reason: "invalid-hero-timestamps" };
    }
    if (!isObject(document.identity) ||
        typeof document.identity.name !== "string" ||
        !document.identity.name.trim() ||
        typeof document.identity.race !== "string" ||
        !document.identity.race.trim()) {
      return { ok: false, reason: "invalid-hero-identity" };
    }
    if (document.identity.characterId !== document.characterId) {
      return { ok: false, reason: "identity-character-id-mismatch" };
    }
    const gameplayValidation = validateGameplayPayload(document.gameplay);
    if (!gameplayValidation.ok) return gameplayValidation;
    if (document.gameplay.character.name !== document.identity.name ||
        document.gameplay.character.race !== document.identity.race) {
      return { ok: false, reason: "hero-identity-gameplay-mismatch" };
    }
    const investigationValidation = validateInvestigationPayload(document.investigation);
    if (!investigationValidation.ok) return investigationValidation;
    return { ok: true };
  }

  function createEmptyInvestigation(now) {
    const timestamp = Number.isFinite(now) ? now : Date.now();
    return {
      version: 2,
      caseStatus: "not_started",
      rumors: [],
      clues: [],
      documents: [],
      sources: [],
      notes: [],
      links: [],
      contradictions: [],
      events: [],
      unreadCount: 0,
      notificationPrefs: { newRecords: true, conflicts: true, changes: true },
      dialogueFlags: {},
      updatedAt: timestamp
    };
  }

  function createHeroDocument(options) {
    const settings = options || {};
    const characterId = settings.characterId;
    const identity = settings.identity;
    const gameplay = cloneJson(settings.gameplay);
    const investigation = cloneJson(
      settings.investigation || createEmptyInvestigation(settings.createdAt)
    );
    const createdAt = Number.isFinite(settings.createdAt) ? settings.createdAt : Date.now();

    if (!isValidId(characterId) || !isObject(identity) ||
        typeof identity.name !== "string" || !identity.name.trim() ||
        typeof identity.race !== "string" || !identity.race.trim() ||
        !gameplay || !investigation) {
      return { ok: false, reason: "invalid-hero-document-input" };
    }

    const document = {
      format: HERO_FORMAT,
      documentVersion: DOCUMENT_VERSION,
      characterId: characterId,
      revision: 1,
      createdAt: createdAt,
      updatedAt: createdAt,
      identity: {
        characterId: characterId,
        name: identity.name.trim(),
        race: identity.race.trim()
      },
      gameplay: gameplay,
      investigation: investigation
    };
    const validation = validateHeroDocument(document);
    if (!validation.ok) return { ok: false, reason: validation.reason };
    return { ok: true, data: document };
  }

  function normalizeHeroDocument(document) {
    const candidate = cloneJson(document);
    if (!candidate) return { ok: false, reason: "hero-is-not-json-safe" };
    const validation = validateHeroDocument(candidate);
    if (!validation.ok) return { ok: false, reason: validation.reason };
    return { ok: true, data: candidate };
  }

  function createEmptyMeta() {
    return {
      format: META_FORMAT,
      schemaVersion: SCHEMA_VERSION,
      revision: 1,
      activeCharacterId: null,
      roster: [],
      updatedAt: Date.now()
    };
  }

  function idExists(characterId) {
    const storage = getStorage();
    if (!storage) return true;
    try {
      if (storage.getItem(heroKey(characterId)) !== null) return true;
      const metaRaw = storage.getItem(META_KEY);
      if (metaRaw === null) return false;
      const parsed = parseJson(metaRaw);
      if (!parsed.ok || !validateMeta(parsed.value).ok) return true;
      return parsed.value.roster.some(function (entry) {
        return entry.characterId === characterId;
      });
    } catch (error) {
      return true;
    }
  }

  function randomId() {
    const cryptoObject = window.crypto;
    if (cryptoObject && typeof cryptoObject.randomUUID === "function") {
      return "hero-" + cryptoObject.randomUUID().replace(/-/g, "");
    }

    if (cryptoObject && typeof cryptoObject.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      cryptoObject.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 15) | 64;
      bytes[8] = (bytes[8] & 63) | 128;
      return "hero-" + Array.from(bytes).map(function (byte) {
        return byte.toString(16).padStart(2, "0");
      }).join("");
    }

    fallbackIdCounter += 1;
    return "hero-" + Date.now().toString(36) + "-" +
      fallbackIdCounter.toString(36) + "-" +
      Math.random().toString(36).slice(2, 14);
  }

  function createCharacterId() {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const candidate = randomId();
      if (isValidId(candidate) && !idExists(candidate)) return candidate;
    }
    return {
      ok: false,
      reason: "could-not-generate-unique-character-id"
    };
  }

  function readMeta() {
    const storage = getStorage();
    if (!storage) return { status: "unavailable", reason: "local-storage-unavailable" };

    let raw;
    try {
      raw = storage.getItem(META_KEY);
    } catch (error) {
      return { status: "unavailable", reason: "meta-read-failed", error: error };
    }
    if (raw === null) return { status: "missing" };

    const parsed = parseJson(raw);
    if (!parsed.ok) return { status: "corrupt", reason: "invalid-json", error: parsed.error };
    const validation = validateMeta(parsed.value);
    if (!validation.ok) {
      return {
        status: validation.reason === "unsupported-meta-version" ? "unsupported" : "corrupt",
        reason: validation.reason
      };
    }
    return { status: "ok", data: cloneJson(parsed.value) };
  }

  function writeMeta(meta, options) {
    const settings = options || {};
    const storage = getStorage();
    if (!storage) return { ok: false, status: "unavailable", reason: "local-storage-unavailable" };
    if (!Object.prototype.hasOwnProperty.call(settings, "expectedRevision")) {
      return { ok: false, status: "invalid", reason: "expected-revision-required" };
    }

    const candidate = cloneJson(meta);
    if (!candidate) return { ok: false, status: "invalid", reason: "meta-is-not-json-safe" };

    let currentRaw;
    try {
      currentRaw = storage.getItem(META_KEY);
    } catch (error) {
      return { ok: false, status: "unavailable", reason: "meta-read-failed", error: error };
    }

    let currentRevision = null;
    if (currentRaw !== null) {
      const parsed = parseJson(currentRaw);
      if (!parsed.ok) return { ok: false, status: "corrupt", reason: "existing-meta-invalid-json" };
      const validation = validateMeta(parsed.value);
      if (!validation.ok) return { ok: false, status: "corrupt", reason: validation.reason };
      currentRevision = parsed.value.revision;
    }

    if (currentRevision !== settings.expectedRevision) {
      return {
        ok: false,
        status: "conflict",
        reason: "meta-revision-mismatch",
        currentRevision: currentRevision
      };
    }

    candidate.format = META_FORMAT;
    candidate.schemaVersion = SCHEMA_VERSION;
    candidate.revision = currentRevision === null ? 1 : currentRevision + 1;
    candidate.updatedAt = Date.now();
    const validation = validateMeta(candidate);
    if (!validation.ok) return { ok: false, status: "invalid", reason: validation.reason };

    const serialized = JSON.stringify(candidate);
    try {
      storage.setItem(META_KEY, serialized);
      const readBack = storage.getItem(META_KEY);
      const parsedBack = readBack === null ? { ok: false } : parseJson(readBack);
      if (!parsedBack.ok || !validateMeta(parsedBack.value).ok ||
          JSON.stringify(parsedBack.value) !== serialized) {
        return { ok: false, status: "verification-failed", reason: "meta-readback-mismatch" };
      }
      return { ok: true, data: cloneJson(candidate) };
    } catch (error) {
      return { ok: false, status: "write-failed", reason: "meta-write-failed", error: error };
    }
  }

  function readHero(characterId) {
    if (!isValidId(characterId)) return { status: "invalid", reason: "invalid-character-id" };
    const storage = getStorage();
    if (!storage) return { status: "unavailable", reason: "local-storage-unavailable" };

    let raw;
    try {
      raw = storage.getItem(heroKey(characterId));
    } catch (error) {
      return { status: "unavailable", reason: "hero-read-failed", error: error };
    }
    if (raw === null) return { status: "missing" };

    const parsed = parseJson(raw);
    if (!parsed.ok) return { status: "corrupt", reason: "invalid-json", error: parsed.error };
    const validation = validateHeroDocument(parsed.value);
    if (!validation.ok) {
      return {
        status: validation.reason === "unsupported-hero-version" ? "unsupported" : "corrupt",
        reason: validation.reason
      };
    }
    if (parsed.value.characterId !== characterId) {
      return { status: "corrupt", reason: "hero-key-id-mismatch" };
    }
    return { status: "ok", data: cloneJson(parsed.value) };
  }

  function writeHero(document, options) {
    const settings = options || {};
    const storage = getStorage();
    if (!storage) return { ok: false, status: "unavailable", reason: "local-storage-unavailable" };
    if (!Object.prototype.hasOwnProperty.call(settings, "expectedRevision")) {
      return { ok: false, status: "invalid", reason: "expected-revision-required" };
    }

    const candidate = cloneJson(document);
    if (!candidate) return { ok: false, status: "invalid", reason: "hero-is-not-json-safe" };
    const initialValidation = validateHeroDocument(candidate);
    if (!initialValidation.ok) return { ok: false, status: "invalid", reason: initialValidation.reason };

    const current = readHero(candidate.characterId);
    if (current.status === "corrupt" || current.status === "unsupported" || current.status === "unavailable") {
      return { ok: false, status: current.status, reason: current.reason };
    }

    const currentRevision = current.status === "ok" ? current.data.revision : null;
    if (currentRevision !== settings.expectedRevision) {
      return {
        ok: false,
        status: "conflict",
        reason: "hero-revision-mismatch",
        currentRevision: currentRevision
      };
    }

    candidate.revision = currentRevision === null ? 1 : currentRevision + 1;
    candidate.updatedAt = Date.now();
    const validation = validateHeroDocument(candidate);
    if (!validation.ok) return { ok: false, status: "invalid", reason: validation.reason };

    const serialized = JSON.stringify(candidate);
    try {
      storage.setItem(heroKey(candidate.characterId), serialized);
      const readBack = storage.getItem(heroKey(candidate.characterId));
      const parsedBack = readBack === null ? { ok: false } : parseJson(readBack);
      const readBackValidation = parsedBack.ok ? validateHeroDocument(parsedBack.value) : { ok: false };
      if (!parsedBack.ok || !readBackValidation.ok ||
          parsedBack.value.characterId !== candidate.characterId ||
          JSON.stringify(parsedBack.value) !== serialized) {
        return { ok: false, status: "verification-failed", reason: "hero-readback-mismatch" };
      }
      return { ok: true, data: cloneJson(candidate) };
    } catch (error) {
      return { ok: false, status: "write-failed", reason: "hero-write-failed", error: error };
    }
  }

  function readBackup(characterId) {
    if (!isValidId(characterId)) return { status: "invalid", reason: "invalid-character-id" };
    const storage = getStorage();
    if (!storage) return { status: "unavailable", reason: "local-storage-unavailable" };

    let raw;
    try {
      raw = storage.getItem(backupKey(characterId));
      if (raw === null) raw = storage.getItem(legacyBackupKey(characterId));
    } catch (error) {
      return { status: "unavailable", reason: "backup-read-failed", error: error };
    }
    if (raw === null) return { status: "missing" };

    const parsed = parseJson(raw);
    if (!parsed.ok) return { status: "corrupt", reason: "invalid-backup-json" };
    const backup = parsed.value;
    if (!isObject(backup) || backup.format !== BACKUP_FORMAT ||
        backup.backupVersion !== BACKUP_VERSION ||
        backup.characterId !== characterId ||
        !Number.isFinite(backup.createdAt) ||
        !isObject(backup.document)) {
      return { status: "corrupt", reason: "invalid-backup-envelope" };
    }
    const validation = validateHeroDocument(backup.document);
    if (!validation.ok || backup.document.characterId !== characterId) {
      return { status: "corrupt", reason: validation.reason || "backup-character-id-mismatch" };
    }
    return { status: "ok", data: cloneJson(backup) };
  }

  function backupHero(characterId, reason) {
    const current = readHero(characterId);
    if (current.status !== "ok") {
      return { ok: false, status: current.status, reason: current.reason || "hero-not-readable" };
    }
    const storage = getStorage();
    if (!storage) return { ok: false, status: "unavailable", reason: "local-storage-unavailable" };

    const backup = {
      format: BACKUP_FORMAT,
      backupVersion: BACKUP_VERSION,
      characterId: characterId,
      createdAt: Date.now(),
      reason: typeof reason === "string" ? reason.slice(0, 120) : "manual",
      document: current.data
    };
    const serialized = JSON.stringify(backup);

    try {
      storage.setItem(backupKey(characterId), serialized);
      const verified = readBackup(characterId);
      if (verified.status !== "ok" ||
          JSON.stringify(verified.data) !== serialized) {
        return { ok: false, status: "verification-failed", reason: "backup-readback-mismatch" };
      }
      return { ok: true, data: verified.data };
    } catch (error) {
      return { ok: false, status: "write-failed", reason: "backup-write-failed", error: error };
    }
  }

  function restoreBackup(characterId) {
    const backup = readBackup(characterId);
    if (backup.status !== "ok") {
      return { ok: false, status: backup.status, reason: backup.reason || "backup-not-available" };
    }

    const current = readHero(characterId);
    if (current.status === "corrupt" || current.status === "unsupported" || current.status === "unavailable") {
      return { ok: false, status: current.status, reason: current.reason || "current-hero-not-readable" };
    }

    if (current.status === "ok") {
      const archived = backupHero(characterId, "before-restore");
      if (!archived.ok) return { ok: false, status: "backup-failed", reason: archived.reason };
    }

    const expectedRevision = current.status === "ok" ? current.data.revision : null;
    const restored = cloneJson(backup.data.document);
    const result = writeHero(restored, { expectedRevision: expectedRevision });
    if (!result.ok) return result;
    return { ok: true, data: result.data };
  }

  function exportHero(characterId) {
    const current = readHero(characterId);
    if (current.status !== "ok") {
      return { ok: false, status: current.status, reason: current.reason || "hero-not-readable" };
    }
    return {
      ok: true,
      text: JSON.stringify({
        format: EXPORT_FORMAT,
        exportVersion: 1,
        exportedAt: Date.now(),
        document: current.data
      }, null, 2)
    };
  }

  function subscribeStorage(callback) {
    if (typeof callback !== "function") return function () {};
    const handler = function (event) {
      if (!event || event.storageArea !== getStorage()) return;
      if (event.key === META_KEY) {
        callback({ type: "meta", key: event.key, newValue: event.newValue });
        return;
      }
      if (typeof event.key !== "string") return;
      if (event.key.indexOf(BACKUP_PREFIX) === 0 ||
          (event.key.indexOf(HERO_PREFIX) === 0 && event.key.slice(-BACKUP_SUFFIX.length) === BACKUP_SUFFIX)) {
        callback({ type: "backup", key: event.key, newValue: event.newValue });
        return;
      }
      if (event.key.indexOf(HERO_PREFIX) !== 0) return;
      if (/-v1$/.test(event.key)) {
        callback({ type: "hero", key: event.key, newValue: event.newValue });
      }
    };
    window.addEventListener("storage", handler);
    return function () {
      window.removeEventListener("storage", handler);
    };
  }

  function getStorageInfo() {
    const storage = getStorage();
    if (!storage) return { available: false, keyCount: null, approximateBytes: null };
    try {
      let approximateBytes = 0;
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key === null) continue;
        const value = storage.getItem(key) || "";
        approximateBytes += (key.length + value.length) * 2;
      }
      return {
        available: true,
        keyCount: storage.length,
        approximateBytes: approximateBytes
      };
    } catch (error) {
      return { available: false, keyCount: null, approximateBytes: null, error: error };
    }
  }

  window.AshesSaveCoordinator = Object.freeze({
    version: 1,
    keys: Object.freeze({
      meta: META_KEY,
      heroPrefix: HERO_PREFIX,
      backupPrefix: BACKUP_PREFIX,
      backupSuffix: BACKUP_SUFFIX
    }),
    createCharacterId: createCharacterId,
    createEmptyMeta: createEmptyMeta,
    validateMeta: validateMeta,
    validateHeroDocument: validateHeroDocument,
    validateGameplayPayload: validateGameplayPayload,
    validateInvestigationPayload: validateInvestigationPayload,
    createEmptyInvestigation: createEmptyInvestigation,
    createHeroDocument: createHeroDocument,
    normalizeHeroDocument: normalizeHeroDocument,
    readMeta: readMeta,
    writeMeta: writeMeta,
    readHero: readHero,
    writeHero: writeHero,
    backupHero: backupHero,
    readBackup: readBackup,
    restoreBackup: restoreBackup,
    exportHero: exportHero,
    subscribeStorage: subscribeStorage,
    getStorageInfo: getStorageInfo
  });
})();
