/* Legacy save migration v1
 * Deliberately not connected to boot. Keeps all legacy keys intact.
 */
(function () {
  "use strict";

  const SAVE_KEY = "ashes-kingdom-save-v1";
  const INVESTIGATION_KEY = "ashes-kingdom-investigation-v1";
  const INVESTIGATION_BACKUP_KEY = "ashes-kingdom-investigation-backup-v1";
  const ARCHIVE_PREFIX = "ashes-orphan-investigation-v1-";
  const JOURNAL_KEY = "ashes-migration-journal-v1";
  const LOCK_NAME = "ashes-kingdom-save-migration-v1";
  const LEGACY_RACE_KEYS = ["human", "elf", "dwarf", "orc", "dark-elf", "demonkin"];

  function object(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function parse(raw) {
    if (raw === null) return { status: "missing", raw: null, data: null };
    try {
      return { status: "ok", raw: raw, data: JSON.parse(raw) };
    } catch (error) {
      return { status: "corrupt", raw: raw, error: error };
    }
  }

  function clone(value) {
    try { return JSON.parse(JSON.stringify(value)); }
    catch (error) { return null; }
  }

  function readLegacySources() {
    let storage;
    try { storage = window.localStorage; }
    catch (error) { return { status: "unavailable", reason: "local-storage-unavailable" }; }

    try {
      return {
        status: "ok",
        gameplay: parse(storage.getItem(SAVE_KEY)),
        investigation: parse(storage.getItem(INVESTIGATION_KEY)),
        investigationBackup: parse(storage.getItem(INVESTIGATION_BACKUP_KEY))
      };
    } catch (error) {
      return { status: "unavailable", reason: "legacy-read-failed", error: error };
    }
  }

  function normalizeInvestigation(source, now) {
    if (!object(source) || ![1, 2].includes(source.version)) {
      return { ok: false, reason: "legacy-investigation-invalid" };
    }
    const result = clone(source);
    if (!result) return { ok: false, reason: "legacy-investigation-not-json-safe" };

    // Preserve every existing record and unknown field. Only fill the canonical
    // envelope fields required by Hero-Document v1; do not silently filter data.
    result.version = 2;
    ["rumors", "clues", "documents", "sources", "notes", "links", "contradictions", "events"]
      .forEach(function (key) {
        if (result[key] === undefined) result[key] = [];
        if (!Array.isArray(result[key])) result[key] = null;
      });
    if (Object.keys(result).some(function (key) {
      return ["rumors", "clues", "documents", "sources", "notes", "links", "contradictions", "events"].includes(key) && result[key] === null;
    })) return { ok: false, reason: "legacy-investigation-collection-invalid" };

    result.dialogueFlags = object(result.dialogueFlags) ? result.dialogueFlags : {};
    result.notificationPrefs = object(result.notificationPrefs) ? result.notificationPrefs : {
      newRecords: true, conflicts: true, changes: true
    };
    if (!["not_started", "investigating", "ready_for_handoff"].includes(result.caseStatus)) {
      result.caseStatus = "not_started";
    }
    if (!Number.isFinite(result.updatedAt)) result.updatedAt = now;
    if (!Number.isFinite(result.unreadCount)) result.unreadCount = 0;
    return { ok: true, data: result };
  }

  function selectInvestigation(sources, now) {
    const primary = sources.investigation;
    if (primary.status === "ok") {
      const normalized = normalizeInvestigation(primary.data, now);
      if (normalized.ok) return { ok: true, source: "primary", data: normalized.data };
    }

    const backup = sources.investigationBackup;
    if (backup.status === "ok" && object(backup.data) &&
        backup.data.backupVersion === 1 && object(backup.data.data)) {
      const normalizedBackup = normalizeInvestigation(backup.data.data, now);
      if (normalizedBackup.ok) {
        return { ok: true, source: "backup", data: normalizedBackup.data };
      }
    }

    if (primary.status === "missing" && backup.status === "missing") {
      return { ok: true, source: "empty", data: null };
    }

    // If both available legacy copies are absent or unreadable JSON, preserve
    // their raw bytes in the migration snapshot and continue with an empty case.
    // Do not downgrade valid JSON with an unsupported/invalid schema, or any
    // storage-unavailable state: those require explicit recovery.
    const unreadableCopiesOnly =
      (primary.status === "corrupt" && ["missing", "corrupt"].includes(backup.status)) ||
      (primary.status === "missing" && backup.status === "corrupt");
    if (unreadableCopiesOnly) {
      return {
        ok: true,
        source: "empty-after-corruption",
        data: null,
        warning: "investigation-corrupt-preserved-in-legacy-snapshot",
        primaryStatus: primary.status,
        backupStatus: backup.status
      };
    }

    return {
      ok: false,
      reason: primary.status === "corrupt" ? "primary-and-backup-unusable" : "investigation-data-unusable",
      primaryStatus: primary.status,
      backupStatus: backup.status
    };
  }

  function normalizeLegacyGameplay(source, raceKeys) {
    if (!object(source)) return { ok: false, reason: "legacy-gameplay-not-object" };
    const gameplay = clone(source);
    if (!gameplay) return { ok: false, reason: "legacy-gameplay-not-json-safe" };

    if (gameplay.version !== 1 || !object(gameplay.character) ||
        typeof gameplay.character.name !== "string" ||
        gameplay.character.name.trim().length < 2 ||
        typeof gameplay.character.race !== "string" ||
        !Array.isArray(raceKeys) || !raceKeys.includes(gameplay.character.race)) {
      return { ok: false, reason: "legacy-gameplay-identity-invalid" };
    }

    // Match restoreGame(): absent or malformed optional sections receive the
    // same safe defaults instead of making an otherwise loadable save fail.
    gameplay.character.name = gameplay.character.name.trim();
    const savedTime = object(gameplay.gameTime) ? gameplay.gameTime : {};
    gameplay.gameTime = {
      day: Number.isFinite(savedTime.day) ? Math.max(1, Math.floor(savedTime.day)) : 1,
      minutes: Number.isFinite(savedTime.minutes) ?
        Math.max(0, Math.min(1439, Math.floor(savedTime.minutes))) : 8 * 60
    };

    if (!object(gameplay.progression)) gameplay.progression = {};
    if (!object(gameplay.inventory)) gameplay.inventory = {};
    if (!Array.isArray(gameplay.inventory.items)) gameplay.inventory.items = [];
    if (!object(gameplay.inventory.equipment)) gameplay.inventory.equipment = {};
    if (!object(gameplay.world)) gameplay.world = {};
    if (!object(gameplay.quests)) gameplay.quests = {};

    return { ok: true, data: gameplay };
  }

  function inspectCompletedJournal(journal) {
    if (!object(journal) || journal.phase !== "completed") {
      return { status: "recovery-required", reason: "completed-journal-invalid" };
    }
    if (journal.type === "orphan") {
      if (typeof journal.archiveKey !== "string" ||
          journal.archiveKey.indexOf(ARCHIVE_PREFIX) !== 0 ||
          !object(journal.snapshot) || !object(journal.snapshot.sources)) {
        return { status: "blocked", reason: "completed-orphan-journal-invalid" };
      }
      let raw;
      try { raw = window.localStorage.getItem(journal.archiveKey); }
      catch (error) { return { status: "recovery-required", reason: "orphan-archive-read-failed" }; }
      if (raw === null) return { status: "recovery-required", reason: "orphan-archive-missing",
        archiveKey: journal.archiveKey };
      const parsed = parse(raw);
      const archive = parsed.status === "ok" ? parsed.data : null;
      const saved = object(archive) && archive.format === "ashes-kingdom-orphan-investigation" &&
        archive.archiveVersion === 1 && object(archive.legacySnapshot) ?
        archive.legacySnapshot.sources : null;
      const expected = journal.snapshot.sources;
      if (!object(saved) || saved.gameplay !== expected.gameplay ||
          saved.investigation !== expected.investigation ||
          saved.investigationBackup !== expected.investigationBackup) {
        return { status: "recovery-required", reason: "orphan-archive-corrupt-or-mismatched",
          archiveKey: journal.archiveKey };
      }
      return { status: "already-archived", archiveKey: journal.archiveKey,
        heroCreated: false, rosterChanged: false, legacyKeysPreserved: true };
    }

    if (typeof journal.characterId !== "string" || !journal.characterId) {
      return { status: "blocked", reason: "completed-character-journal-invalid" };
    }
    const coordinator = window.AshesSaveCoordinator;
    const hero = coordinator.readHero(journal.characterId);
    if (hero.status !== "ok") {
      return { status: "recovery-required", reason: "completed-hero-" + hero.status,
        detail: hero.reason };
    }
    const expectedGameplay = readJournalGameplay(journal);
    if (!expectedGameplay.ok) {
      return { status: "blocked", reason: expectedGameplay.reason };
    }
    if (hero.data.identity.name !== expectedGameplay.data.character.name ||
        hero.data.identity.race !== expectedGameplay.data.character.race) {
      return { status: "blocked", reason: "completed-hero-snapshot-identity-mismatch" };
    }
    const meta = coordinator.readMeta();
    if (meta.status !== "ok") {
      return { status: "recovery-required", reason: "completed-meta-" + meta.status,
        detail: meta.reason };
    }
    const entry = meta.data.roster.find(function (item) {
      return item.characterId === journal.characterId;
    });
    if (!entry) return { status: "recovery-required", reason: "completed-roster-entry-missing" };
    if (entry.name !== hero.data.identity.name || entry.race !== hero.data.identity.race) {
      return { status: "blocked", reason: "completed-roster-hero-mismatch" };
    }
    return { status: "already-migrated", characterId: journal.characterId,
      legacyKeysPreserved: true };
  }

  function jsonValueEqual(left, right) {
    if (left === right) return true;
    if (left === null || right === null || typeof left !== typeof right) return false;
    if (Array.isArray(left) || Array.isArray(right)) {
      if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
      for (let index = 0; index < left.length; index += 1) {
        if (!jsonValueEqual(left[index], right[index])) return false;
      }
      return true;
    }
    if (typeof left !== "object") return false;
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    if (leftKeys.length !== rightKeys.length) return false;
    for (let index = 0; index < leftKeys.length; index += 1) {
      if (leftKeys[index] !== rightKeys[index] ||
          !jsonValueEqual(left[leftKeys[index]], right[rightKeys[index]])) return false;
    }
    return true;
  }

  function diagnoseCorruptJournal() {
    let storage;
    let raw;
    try {
      storage = window.localStorage;
      raw = storage.getItem(JOURNAL_KEY);
    } catch (error) {
      return { status: "blocked", reason: "migration-journal-unavailable" };
    }
    if (raw === null) return { status: "blocked", reason: "migration-journal-no-longer-present" };

    const coordinator = window.AshesSaveCoordinator;
    if (!coordinator || !coordinator.keys ||
        typeof coordinator.keys.heroPrefix !== "string" || !coordinator.keys.heroPrefix ||
        typeof coordinator.validateHeroDocument !== "function") {
      return { status: "blocked", reason: "forensic-hero-prefix-unavailable",
        mutationPerformed: false };
    }

    // localStorage has no atomic snapshot API. Verify keys and raw values twice;
    // this detects ordinary concurrent changes but cannot rule out ABA changes.
    function captureSnapshot() {
      const keys = [];
      const length = storage.length;
      for (let index = 0; index < length; index += 1) {
        const key = storage.key(index);
        if (typeof key !== "string") return { ok: false, reason: "storage-key-enumeration-incomplete" };
        keys.push(key);
      }
      keys.sort();
      const values = Object.create(null);
      keys.forEach(function (key) { values[key] = storage.getItem(key); });

      const verifyKeys = [];
      const verifyLength = storage.length;
      for (let index = 0; index < verifyLength; index += 1) {
        const key = storage.key(index);
        if (typeof key !== "string") return { ok: false, reason: "storage-key-recheck-incomplete" };
        verifyKeys.push(key);
      }
      verifyKeys.sort();
      if (keys.length !== verifyKeys.length ||
          keys.some(function (key, index) { return key !== verifyKeys[index]; })) {
        return { ok: false, reason: "storage-key-set-changed" };
      }
      for (const key of keys) {
        if (storage.getItem(key) !== values[key]) {
          return { ok: false, reason: "storage-value-changed-during-snapshot" };
        }
      }
      return { ok: true, keys: keys, values: values };
    }

    let initial;
    try { initial = captureSnapshot(); }
    catch (error) {
      return { status: "blocked", reason: "migration-journal-forensic-scan-failed",
        mutationPerformed: false };
    }
    if (!initial.ok) return { status: "recovery-required", reason: "forensic-scan-incomplete",
      mutationPerformed: false, scanReason: initial.reason };
    if (initial.values[JOURNAL_KEY] !== raw) {
      return { status: "recovery-required", reason: "forensic-scan-incomplete",
        mutationPerformed: false, scanReason: "migration-journal-changed-before-scan" };
    }

    const meta = coordinator.readMeta();
    const metaRoster = meta.status === "ok" ? meta.data.roster : [];
    const rosterIds = new Set(metaRoster.map(function (entry) { return entry.characterId; }));
    const sources = {
      status: "ok",
      gameplay: parse(initial.values[SAVE_KEY] === undefined ? null : initial.values[SAVE_KEY]),
      investigation: parse(initial.values[INVESTIGATION_KEY] === undefined ? null : initial.values[INVESTIGATION_KEY]),
      investigationBackup: parse(initial.values[INVESTIGATION_BACKUP_KEY] === undefined ? null :
        initial.values[INVESTIGATION_BACKUP_KEY])
    };
    const gameplay = sources.gameplay.status === "ok" ?
      normalizeLegacyGameplay(sources.gameplay.data,
        Array.isArray(window.AshesLegacyRaceKeys) ? window.AshesLegacyRaceKeys : LEGACY_RACE_KEYS) :
      { ok: false, reason: "legacy-gameplay-" + sources.gameplay.status };
    const expectedGameplay = gameplay.ok ? gameplay.data : null;

    const heroPrefix = coordinator.keys.heroPrefix;
    const heroCandidates = [];
    const unreadableHeroKeys = [];
    const heroKeys = initial.keys.filter(function (key) {
      return key.indexOf(heroPrefix) === 0 && key.slice(-3) === "-v1" &&
        key.slice(-10) !== "-backup-v1";
    });
    heroKeys.forEach(function (key) {
      const characterId = key.slice(heroPrefix.length, -3);
      if (!characterId) return;
      const parsedHero = parse(initial.values[key]);
      const validation = parsedHero.status === "ok" ?
        coordinator.validateHeroDocument(parsedHero.data) :
        { ok: false, reason: parsedHero.status === "corrupt" ? "invalid-json" : "missing-hero-value" };
      if (!validation.ok || parsedHero.data.characterId !== characterId) {
        unreadableHeroKeys.push({ characterId: characterId,
          status: parsedHero.status === "ok" ? "corrupt" : parsedHero.status,
          reason: validation.reason || "hero-key-id-mismatch" });
        return;
      }
      const hero = parsedHero.data;
      heroCandidates.push({
        characterId: characterId,
        inRoster: meta.status === "ok" ? rosterIds.has(characterId) : null,
        identityMatches: !!expectedGameplay &&
          hero.identity.name === expectedGameplay.character.name &&
          hero.identity.race === expectedGameplay.character.race,
        gameplayMatches: !!expectedGameplay && jsonValueEqual(hero.gameplay, expectedGameplay),
        createdAtMatchesLegacySave: Number.isFinite(sources.gameplay.data && sources.gameplay.data.savedAt) &&
          hero.createdAt === sources.gameplay.data.savedAt,
        revision: hero.revision
      });
    });

    const matchingArchives = [];
    const otherArchives = [];
    initial.keys.filter(function (key) { return key.indexOf(ARCHIVE_PREFIX) === 0; })
      .forEach(function (key) {
        const parsed = parse(initial.values[key]);
        const saved = parsed.status === "ok" && object(parsed.data) &&
          parsed.data.format === "ashes-kingdom-orphan-investigation" &&
          parsed.data.archiveVersion === 1 && object(parsed.data.legacySnapshot) ?
          parsed.data.legacySnapshot.sources : null;
        const matches = !!(saved && saved.gameplay === sources.gameplay.raw &&
          saved.investigation === sources.investigation.raw &&
          saved.investigationBackup === sources.investigationBackup.raw);
        (matches ? matchingArchives : otherArchives).push({
          key: key,
          status: saved ? (matches ? "matches-current-legacy" : "different-snapshot") : "invalid"
        });
      });

    let finalSnapshot;
    try { finalSnapshot = captureSnapshot(); }
    catch (error) {
      return { status: "recovery-required", reason: "forensic-scan-incomplete",
        mutationPerformed: false, scanReason: "storage-recheck-failed" };
    }
    if (!finalSnapshot.ok || initial.keys.length !== finalSnapshot.keys.length ||
        initial.keys.some(function (key, index) {
          return key !== finalSnapshot.keys[index] || initial.values[key] !== finalSnapshot.values[key];
        })) {
      return { status: "recovery-required", reason: "forensic-scan-incomplete",
        mutationPerformed: false,
        scanReason: finalSnapshot.ok ? "storage-changed-during-forensic-scan" : finalSnapshot.reason };
    }

    const exactHeroMatches = heroCandidates.filter(function (candidate) {
      return candidate.gameplayMatches;
    }).length;
    const unrosteredCandidates = meta.status === "ok" ?
      heroCandidates.filter(function (candidate) { return !candidate.inRoster; }).length : null;
    const legacyStatuses = [sources.gameplay.status, sources.investigation.status,
      sources.investigationBackup.status];
    const legacySourcesReason = legacyStatuses.every(function (status) { return status === "ok" || status === "missing"; }) ?
      null : "one-or-more-legacy-sources-corrupt";

    return {
      status: "recovery-required",
      reason: "migration-journal-corrupt",
      mutationPerformed: false,
      evidence: {
        scanStatus: "stable-double-checked",
        corruptJournalBytes: raw.length,
        legacySourcesStatus: sources.status,
        legacySourcesReason: legacySourcesReason,
        legacyGameplayStatus: sources.gameplay.status,
        legacyGameplayReason: gameplay.reason || null,
        legacyGameplayValid: !!expectedGameplay,
        metaStatus: meta.status,
        metaReason: meta.reason || null,
        rosterAssessment: meta.status === "ok" ? "known" : "unknown",
        rosterCount: meta.status === "ok" ? metaRoster.length : null,
        heroCandidates: heroCandidates,
        unreadableHeroKeys: unreadableHeroKeys,
        exactHeroMatchCount: exactHeroMatches,
        unrosteredHeroCount: unrosteredCandidates,
        matchingOrphanArchives: matchingArchives,
        otherOrphanArchives: otherArchives
      }
    };
  }

  function inspect() {
    const coordinator = window.AshesSaveCoordinator;
    if (!coordinator) return { status: "blocked", reason: "save-coordinator-not-loaded" };

    const journal = readJournal();
    if (journal.status === "corrupt") return diagnoseCorruptJournal();
    if (journal.status === "unavailable") {
      return { status: "blocked", reason: "migration-journal-unavailable" };
    }
    if (journal.status === "ok" && journal.data.phase === "completed") {
      return inspectCompletedJournal(journal.data);
    }

    const sources = readLegacySources();
    if (sources.status !== "ok") return { status: "blocked", reason: sources.reason };

    const meta = coordinator.readMeta();
    if (!["missing", "ok"].includes(meta.status)) {
      return { status: "blocked", reason: "meta-" + meta.status, detail: meta.reason };
    }

    const now = Date.now();
    const investigation = selectInvestigation(sources, now);
    if (sources.gameplay.status === "missing") {
      if (sources.investigation.status === "missing" &&
          sources.investigationBackup.status === "missing") {
        return { status: "nothing-to-migrate", metaStatus: meta.status };
      }
      if (!investigation.ok) {
        return { status: "blocked", reason: investigation.reason,
          primaryStatus: investigation.primaryStatus, backupStatus: investigation.backupStatus };
      }
      return {
        status: "orphan-investigation",
        policy: "archive-without-hero",
        investigationSource: investigation.source,
        investigationWarning: investigation.warning || null,
        legacyKeysPreserved: true
      };
    }

    if (sources.gameplay.status !== "ok" || !object(sources.gameplay.data)) {
      return { status: "blocked", reason: "legacy-gameplay-" + sources.gameplay.status };
    }
    const raceKeys = Array.isArray(window.AshesLegacyRaceKeys) ? window.AshesLegacyRaceKeys : LEGACY_RACE_KEYS;
    const normalizedGameplay = normalizeLegacyGameplay(sources.gameplay.data, raceKeys);
    if (!normalizedGameplay.ok) {
      return { status: "blocked", reason: normalizedGameplay.reason };
    }
    const gameplay = normalizedGameplay.data;
    if (!investigation.ok) {
      return { status: "blocked", reason: investigation.reason,
        primaryStatus: investigation.primaryStatus, backupStatus: investigation.backupStatus };
    }
    return {
      status: "ready",
      metaStatus: meta.status,
      gameplay: gameplay,
      investigation: investigation.data || coordinator.createEmptyInvestigation(now),
      investigationSource: investigation.source,
      investigationWarning: investigation.warning || null,
      legacyKeysPreserved: true
    };
  }

  function writeVerified(key, value) {
    let storage;
    try {
      storage = window.localStorage;
      const serialized = JSON.stringify(value);
      storage.setItem(key, serialized);
      const readBack = storage.getItem(key);
      if (readBack !== serialized) return { ok: false, reason: "readback-mismatch" };
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: "storage-write-failed", error: error };
    }
  }

  function readJournal() {
    let raw;
    try {
      raw = window.localStorage.getItem(JOURNAL_KEY);
    } catch (error) {
      return { status: "unavailable" };
    }
    if (raw === null) return { status: "missing" };
    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return { status: "corrupt" };
    }
    return object(data) && data.format === "ashes-kingdom-migration-journal" ?
      { status: "ok", data: data } : { status: "corrupt" };
  }

  function makeSnapshot(sources) {
    return {
      format: "ashes-kingdom-legacy-snapshot",
      version: 1,
      capturedAt: Date.now(),
      sources: {
        gameplay: sources.gameplay.raw,
        investigation: sources.investigation.raw,
        investigationBackup: sources.investigationBackup.raw
      }
    };
  }

  function finishJournal(journal) {
    const coordinator = window.AshesSaveCoordinator;
    if (!object(journal) || journal.format !== "ashes-kingdom-migration-journal" ||
        journal.version !== 1 || !["prepared", "hero-written"].includes(journal.phase) ||
        journal.type !== undefined || typeof journal.characterId !== "string" ||
        !journal.characterId || !Number.isFinite(journal.startedAt) ||
        !object(journal.snapshot) ||
        journal.snapshot.format !== "ashes-kingdom-legacy-snapshot" ||
        journal.snapshot.version !== 1 || !object(journal.snapshot.sources) ||
        !Object.prototype.hasOwnProperty.call(journal.snapshot.sources, "gameplay") ||
        !Object.prototype.hasOwnProperty.call(journal.snapshot.sources, "investigation") ||
        !Object.prototype.hasOwnProperty.call(journal.snapshot.sources, "investigationBackup") ||
        ![journal.snapshot.sources.gameplay, journal.snapshot.sources.investigation,
          journal.snapshot.sources.investigationBackup].every(function (value) {
          return value === null || typeof value === "string";
        })) {
      return { ok: false, status: "blocked", reason: "migration-journal-invalid" };
    }

    const sourceSnapshot = journal.snapshot.sources;
    const gameplaySource = parse(sourceSnapshot.gameplay);
    const investigationSource = parse(sourceSnapshot.investigation);
    const backupSource = parse(sourceSnapshot.investigationBackup);
    if (gameplaySource.status !== "ok" || !object(gameplaySource.data)) {
      return { ok: false, status: "blocked", reason: "journal-gameplay-snapshot-invalid" };
    }
    const selected = selectInvestigation({
      gameplay: gameplaySource,
      investigation: investigationSource,
      investigationBackup: backupSource
    }, journal.startedAt);
    if (!selected.ok) return { ok: false, status: "blocked", reason: "journal-investigation-snapshot-invalid" };
    const expectedInvestigation = selected.data ||
      coordinator.createEmptyInvestigation(journal.startedAt);

    const raceKeys = Array.isArray(window.AshesLegacyRaceKeys) ? window.AshesLegacyRaceKeys : LEGACY_RACE_KEYS;
    const normalizedGameplay = normalizeLegacyGameplay(gameplaySource.data, raceKeys);
    if (!normalizedGameplay.ok) {
      return { ok: false, status: "blocked", reason: "journal-" + normalizedGameplay.reason };
    }
    const gameplay = normalizedGameplay.data;

    const expectedCreatedAt = Number.isFinite(gameplay.savedAt) ? gameplay.savedAt : journal.startedAt;
    let hero = coordinator.readHero(journal.characterId);
    if (hero.status === "missing") {
      const created = coordinator.createHeroDocument({
        characterId: journal.characterId,
        createdAt: expectedCreatedAt,
        identity: { name: gameplay.character.name, race: gameplay.character.race },
        gameplay: gameplay,
        investigation: expectedInvestigation
      });
      if (!created.ok) return { ok: false, status: "blocked", reason: created.reason };
      const written = coordinator.writeHero(created.data, { expectedRevision: null });
      if (!written.ok) return { ok: false, status: written.status, reason: written.reason, recoveryRequired: true };
      hero = { status: "ok", data: written.data };
    } else if (hero.status !== "ok") {
      return { ok: false, status: "blocked", reason: "recovery-hero-" + hero.status };
    } else {
      const actualInvestigation = clone(hero.data.investigation);
      const expectedInvestigationComparable = clone(expectedInvestigation);
      if (actualInvestigation) delete actualInvestigation.updatedAt;
      if (expectedInvestigationComparable) delete expectedInvestigationComparable.updatedAt;
      if (hero.data.identity.name !== gameplay.character.name ||
          hero.data.identity.race !== gameplay.character.race ||
          hero.data.createdAt !== expectedCreatedAt ||
          !jsonValueEqual(hero.data.gameplay, gameplay) ||
          !jsonValueEqual(actualInvestigation, expectedInvestigationComparable)) {
        return { ok: false, status: "blocked", reason: "recovery-hero-snapshot-mismatch",
          recoveryRequired: true };
      }
    }

    const meta = coordinator.readMeta();
    if (!["missing", "ok"].includes(meta.status)) {
      return { ok: false, status: "recovery-required", reason: "recovery-meta-" + meta.status };
    }
    const baseMeta = meta.status === "ok" ? meta.data : coordinator.createEmptyMeta();
    const rosterEntry = baseMeta.roster.find(function (entry) {
      return entry.characterId === journal.characterId;
    });
    if (rosterEntry) {
      if (rosterEntry.name !== hero.data.identity.name || rosterEntry.race !== hero.data.identity.race) {
        return { ok: false, status: "blocked", reason: "recovery-roster-hero-mismatch" };
      }
    } else {
      baseMeta.roster.push({
        characterId: journal.characterId,
        name: hero.data.identity.name,
        race: hero.data.identity.race,
        createdAt: hero.data.createdAt,
        updatedAt: hero.data.updatedAt
      });
      if (baseMeta.activeCharacterId === null) baseMeta.activeCharacterId = journal.characterId;
      const metaWrite = coordinator.writeMeta(baseMeta, {
        expectedRevision: meta.status === "ok" ? meta.data.revision : null
      });
      if (!metaWrite.ok) return { ok: false, status: "recovery-required", reason: metaWrite.reason };
    }

    journal.phase = "completed";
    journal.completedAt = Date.now();
    const journalWrite = writeVerified(JOURNAL_KEY, journal);
    if (!journalWrite.ok) return { ok: false, status: "completed-with-journal-warning", characterId: journal.characterId };
    return { ok: true, status: "recovered", characterId: journal.characterId,
      warning: selected.warning || null, legacyKeysPreserved: true };
  }

  function readJournalGameplay(journal) {
    if (!object(journal) || !object(journal.snapshot) ||
        !object(journal.snapshot.sources)) {
      return { ok: false, reason: "migration-journal-snapshot-missing" };
    }
    const parsed = parse(journal.snapshot.sources.gameplay);
    if (parsed.status !== "ok") {
      return { ok: false, reason: "migration-journal-gameplay-snapshot-invalid" };
    }
    const raceKeys = Array.isArray(window.AshesLegacyRaceKeys) ?
      window.AshesLegacyRaceKeys : LEGACY_RACE_KEYS;
    return normalizeLegacyGameplay(parsed.data, raceKeys);
  }

  function verifyCompletedOrphanJournal(journal) {
    if (typeof journal.archiveKey !== "string" ||
        journal.archiveKey.indexOf(ARCHIVE_PREFIX) !== 0 ||
        !object(journal.snapshot) || !object(journal.snapshot.sources)) {
      return { ok: false, status: "blocked", reason: "completed-orphan-journal-invalid" };
    }

    let raw;
    try {
      raw = window.localStorage.getItem(journal.archiveKey);
    } catch (error) {
      return { ok: false, status: "recovery-required", reason: "orphan-archive-read-failed" };
    }

    const expected = journal.snapshot.sources;
    if (raw !== null) {
      const parsed = parse(raw);
      const archive = parsed.status === "ok" ? parsed.data : null;
      const saved = object(archive) && archive.format === "ashes-kingdom-orphan-investigation" &&
        archive.archiveVersion === 1 && object(archive.legacySnapshot) ?
        archive.legacySnapshot.sources : null;
      if (!object(saved) ||
          saved.gameplay !== expected.gameplay ||
          saved.investigation !== expected.investigation ||
          saved.investigationBackup !== expected.investigationBackup) {
        return { ok: false, status: "recovery-required", reason: "completed-orphan-archive-corrupt" };
      }
      return { ok: true, status: "already-archived", archiveKey: journal.archiveKey,
        heroCreated: false, rosterChanged: false, legacyKeysPreserved: true };
    }

    const archive = {
      format: "ashes-kingdom-orphan-investigation",
      archiveVersion: 1,
      archivedAt: Date.now(),
      reason: "legacy-investigation-without-gameplay-save",
      selectedSource: journal.selectedSource || "recovered-from-journal",
      legacySnapshot: journal.snapshot
    };
    const written = writeVerified(journal.archiveKey, archive);
    if (!written.ok) {
      return { ok: false, status: "recovery-required", reason: "orphan-archive-restore-failed",
        detail: written.reason };
    }
    const check = parse(window.localStorage.getItem(journal.archiveKey));
    const saved = check.status === "ok" && object(check.data.legacySnapshot) ?
      check.data.legacySnapshot.sources : null;
    if (!object(saved) || saved.gameplay !== expected.gameplay ||
        saved.investigation !== expected.investigation ||
        saved.investigationBackup !== expected.investigationBackup) {
      return { ok: false, status: "recovery-required", reason: "orphan-archive-restore-verification-failed" };
    }
    return { ok: true, status: "recovered-archive", archiveKey: journal.archiveKey,
      heroCreated: false, rosterChanged: false, legacyKeysPreserved: true };
  }

  function verifyCompletedCharacterJournal(journal) {
    if (typeof journal.characterId !== "string" || !journal.characterId) {
      return { ok: false, status: "blocked", reason: "completed-character-journal-invalid" };
    }
    const coordinator = window.AshesSaveCoordinator;
    const hero = coordinator.readHero(journal.characterId);
    if (hero.status !== "ok") {
      return { ok: false, status: "recovery-required",
        reason: "completed-hero-" + hero.status, detail: hero.reason,
        automaticRecreation: false };
    }
    const expectedGameplay = readJournalGameplay(journal);
    if (!expectedGameplay.ok) {
      return { ok: false, status: "blocked", reason: expectedGameplay.reason };
    }
    if (hero.data.identity.name !== expectedGameplay.data.character.name ||
        hero.data.identity.race !== expectedGameplay.data.character.race) {
      return { ok: false, status: "blocked", reason: "completed-hero-snapshot-identity-mismatch" };
    }

    const meta = coordinator.readMeta();
    if (meta.status !== "ok") {
      return { ok: false, status: "recovery-required",
        reason: "completed-meta-" + meta.status, detail: meta.reason,
        automaticRosterRecreation: false };
    }
    const entry = meta.data.roster.find(function (item) {
      return item.characterId === journal.characterId;
    });
    if (!entry) {
      return { ok: false, status: "recovery-required",
        reason: "completed-roster-entry-missing", automaticRosterRecreation: false };
    }
    if (entry.name !== hero.data.identity.name || entry.race !== hero.data.identity.race) {
      return { ok: false, status: "blocked", reason: "completed-roster-hero-mismatch" };
    }
    return { ok: true, status: "already-migrated", characterId: journal.characterId,
      legacyKeysPreserved: true };
  }

  async function migrateUnlocked() {
    const coordinator = window.AshesSaveCoordinator;

    // An unfinished character migration owns recovery priority. Do this before
    // inspecting mutable legacy keys: they may have changed or disappeared
    // after the Hero-Document was written but before Meta was committed.
    const existingJournal = readJournal();
    if (existingJournal.status === "corrupt") {
      const diagnosis = diagnoseCorruptJournal();
      return { ok: false, status: diagnosis.status, reason: diagnosis.reason,
        evidence: diagnosis.evidence, mutationPerformed: false };
    }
    if (existingJournal.status === "unavailable") {
      return { ok: false, status: "blocked", reason: "migration-journal-unavailable" };
    }
    if (existingJournal.status === "ok" && existingJournal.data.phase !== "completed") {
      return finishJournal(existingJournal.data);
    }
    if (existingJournal.status === "ok" && existingJournal.data.phase === "completed") {
      return existingJournal.data.type === "orphan" ?
        verifyCompletedOrphanJournal(existingJournal.data) :
        verifyCompletedCharacterJournal(existingJournal.data);
    }

    const plan = inspect();
    if (plan.status === "nothing-to-migrate") return { ok: true, status: plan.status };
    if (plan.status === "blocked") return { ok: false, status: "blocked", reason: plan.reason, detail: plan.detail };

    const sources = readLegacySources();
    if (sources.status !== "ok") return { ok: false, status: "blocked", reason: sources.reason };
    const snapshot = makeSnapshot(sources);
    if (plan.status === "orphan-investigation") {
      let archiveKey = null;
      try {
        const storage = window.localStorage;
        for (let index = 0; index < storage.length; index += 1) {
          const key = storage.key(index);
          if (!key || key.indexOf(ARCHIVE_PREFIX) !== 0) continue;
          const existing = parse(storage.getItem(key));
          const savedSources = existing.status === "ok" ? existing.data.legacySnapshot && existing.data.legacySnapshot.sources : null;
          if (object(savedSources) &&
              savedSources.investigation === sources.investigation.raw &&
              savedSources.investigationBackup === sources.investigationBackup.raw &&
              savedSources.gameplay === sources.gameplay.raw) {
            archiveKey = key;
            break;
          }
        }
      } catch (error) {
        return { ok: false, status: "blocked", reason: "orphan-archive-scan-failed" };
      }
      const archiveId = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      archiveKey = archiveKey || (ARCHIVE_PREFIX + archiveId);
      const archive = {
        format: "ashes-kingdom-orphan-investigation",
        archiveVersion: 1,
        archivedAt: Date.now(),
        reason: "legacy-investigation-without-gameplay-save",
        selectedSource: plan.investigationSource,
        legacySnapshot: snapshot
      };
      const archiveWrite = writeVerified(archiveKey, archive);
      if (!archiveWrite.ok) return { ok: false, status: "write-failed", reason: archiveWrite.reason };
      const verified = JSON.parse(window.localStorage.getItem(archiveKey));
      if (!verified || verified.format !== archive.format ||
          !verified.legacySnapshot || verified.legacySnapshot.sources.investigation !== sources.investigation.raw ||
          verified.legacySnapshot.sources.investigationBackup !== sources.investigationBackup.raw) {
        return { ok: false, status: "verification-failed", reason: "orphan-archive-verification-failed" };
      }
      const orphanJournal = {
        format: "ashes-kingdom-migration-journal",
        version: 1,
        type: "orphan",
        phase: "completed",
        archiveKey: archiveKey,
        selectedSource: plan.investigationSource,
        completedAt: Date.now(),
        snapshot: snapshot
      };
      const journalSaved = writeVerified(JOURNAL_KEY, orphanJournal);
      return { ok: true, status: journalSaved.ok ? "orphan-archived" : "orphan-archived-journal-warning",
        archiveKey: archiveKey, warning: plan.investigationWarning || null,
        heroCreated: false, rosterChanged: false, legacyKeysPreserved: true };
    }

    const metaResult = coordinator.readMeta();
    if (!["missing", "ok"].includes(metaResult.status)) {
      return { ok: false, status: "blocked", reason: "meta-" + metaResult.status };
    }

    const idResult = coordinator.createCharacterId();
    if (typeof idResult !== "string") {
      return { ok: false, status: "failed", reason: idResult.reason || "character-id-generation-failed" };
    }
    const now = Date.now();
    const gameplay = plan.gameplay;
    const heroResult = coordinator.createHeroDocument({
      characterId: idResult,
      createdAt: Number.isFinite(gameplay.savedAt) ? gameplay.savedAt : now,
      identity: { name: gameplay.character.name, race: gameplay.character.race },
      gameplay: gameplay,
      investigation: plan.investigation
    });
    if (!heroResult.ok) return { ok: false, status: "blocked", reason: heroResult.reason };

    const prepared = {
      format: "ashes-kingdom-migration-journal",
      version: 1,
      phase: "prepared",
      characterId: idResult,
      startedAt: now,
      snapshot: snapshot,
      metaRevision: metaResult.status === "ok" ? metaResult.data.revision : null
    };
    const journalWrite = writeVerified(JOURNAL_KEY, prepared);
    if (!journalWrite.ok) return { ok: false, status: "write-failed", reason: "migration-journal-write-failed" };

    const heroWrite = coordinator.writeHero(heroResult.data, { expectedRevision: null });
    if (!heroWrite.ok) return { ok: false, status: heroWrite.status, reason: heroWrite.reason, recoveryRequired: true };
    prepared.phase = "hero-written";
    if (!writeVerified(JOURNAL_KEY, prepared).ok) {
      return { ok: false, status: "recovery-required", reason: "journal-update-after-hero-failed", characterId: idResult };
    }

    const latestMeta = coordinator.readMeta();
    if (!["missing", "ok"].includes(latestMeta.status)) {
      return { ok: false, status: "recovery-required", reason: "meta-became-" + latestMeta.status, characterId: idResult };
    }
    const baseMeta = latestMeta.status === "ok" ? latestMeta.data : coordinator.createEmptyMeta();
    if (baseMeta.roster.some(function (entry) { return entry.characterId === idResult; })) {
      return { ok: false, status: "recovery-required", reason: "character-already-in-roster", characterId: idResult };
    }
    baseMeta.roster.push({
      characterId: idResult,
      name: heroWrite.data.identity.name,
      race: heroWrite.data.identity.race,
      createdAt: heroWrite.data.createdAt,
      updatedAt: heroWrite.data.updatedAt
    });
    if (baseMeta.activeCharacterId === null) baseMeta.activeCharacterId = idResult;
    const metaWrite = coordinator.writeMeta(baseMeta, {
      expectedRevision: latestMeta.status === "ok" ? latestMeta.data.revision : null
    });
    if (!metaWrite.ok) {
      return { ok: false, status: "recovery-required", reason: metaWrite.reason, characterId: idResult };
    }

    prepared.phase = "completed";
    prepared.completedAt = Date.now();
    if (!writeVerified(JOURNAL_KEY, prepared).ok) {
      return { ok: false, status: "completed-with-journal-warning", characterId: idResult };
    }
    return { ok: true, status: "migrated", characterId: idResult,
      warning: plan.investigationWarning || null,
      legacyKeysPreserved: true, heroWritten: true, metaWritten: true };
  }

  async function migrate() {
    if (!navigator.locks || typeof navigator.locks.request !== "function") {
      return { ok: false, status: "blocked", reason: "cross-tab-lock-unavailable" };
    }
    try {
      return await navigator.locks.request(LOCK_NAME, { mode: "exclusive" }, migrateUnlocked);
    } catch (error) {
      return { ok: false, status: "failed", reason: "migration-lock-failed", error: error };
    }
  }

  window.AshesSaveMigration = Object.freeze({
    version: 1,
    keys: Object.freeze({
      gameplay: SAVE_KEY,
      investigation: INVESTIGATION_KEY,
      investigationBackup: INVESTIGATION_BACKUP_KEY,
      journal: JOURNAL_KEY,
      orphanArchivePrefix: ARCHIVE_PREFIX
    }),
    inspect: inspect,
    diagnoseCorruptJournal: diagnoseCorruptJournal,
    migrate: migrate,
    recover: migrate
  });
})();