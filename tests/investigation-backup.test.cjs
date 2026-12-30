"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("investigation.js", "utf8");

const STORAGE_KEY = "ashes-kingdom-investigation-v1";
const BACKUP_KEY = "ashes-kingdom-investigation-backup-v1";
const PREVIOUS_KEY = "ashes-kingdom-investigation-backup-previous-v1";

function createHarness(seed = {}, failSet = () => false, failGet = () => false) {
  const values = new Map(Object.entries(seed));
  const localStorage = {
    getItem(key) {
      if (failGet(key)) throw new Error("Injected storage read failure");
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (failSet(key, String(value))) throw new Error("Injected storage failure");
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); },
    key(index) { return [...values.keys()][index] ?? null; },
    get length() { return values.size; }
  };
  const window = { dispatchEvent() {}, addEventListener() {} };
  const context = { window, localStorage, CustomEvent: class CustomEvent { constructor(type) { this.type = type; } }, console };
  vm.runInNewContext(source, context, { filename: "investigation.js" });
  return { api: window.AshesInvestigation, values };
}

function state(title) {
  return {
    version: 2, caseStatus: "investigating",
    rumors: [{ id: title, title, description: "", sourceId: "", status: "unverified", createdAt: 1, updatedAt: 1, gameTime: { day: 1, minutes: 480 } }],
    clues: [], documents: [], sources: [], notes: [], links: [], contradictions: [], events: [],
    unreadCount: 0, notificationPrefs: { newRecords: true, conflicts: true, changes: true },
    dialogueFlags: {}, updatedAt: 1
  };
}
function backup(data) { return JSON.stringify({ backupVersion: 1, createdAt: 2, data }); }

// 1. Successful restore keeps the source backup byte-for-byte and preserves current state separately.
{
  const current = JSON.stringify(state("current"));
  const sourceBackup = backup(state("restored"));
  const h = createHarness({ [STORAGE_KEY]: current, [BACKUP_KEY]: sourceBackup });
  assert.equal(h.api.restoreBackup(), true);
  assert.equal(h.values.get(BACKUP_KEY), sourceBackup);
  assert.equal(JSON.parse(h.values.get(STORAGE_KEY)).rumors[0].title, "restored");
  assert.equal(JSON.parse(h.values.get(PREVIOUS_KEY)).data.rumors[0].title, "current");
}

// 2. Corrupt primary is quarantined with its exact bytes before recovery.
{
  const corrupt = "{not valid json";
  const sourceBackup = backup(state("recovered"));
  const h = createHarness({ [STORAGE_KEY]: corrupt, [BACKUP_KEY]: sourceBackup });
  assert.equal(h.api.restoreBackup(), true);
  const recoveryKey = [...h.values.keys()].find(key => key.startsWith("ashes-kingdom-investigation-recovery-v1-"));
  assert.ok(recoveryKey, "recovery archive must exist");
  const archive = JSON.parse(h.values.get(recoveryKey));
  assert.equal(archive.primaryRaw, corrupt);
  assert.equal(archive.backupRaw, sourceBackup);
  assert.equal(h.values.get(BACKUP_KEY), sourceBackup);
  assert.equal(JSON.parse(h.values.get(STORAGE_KEY)).rumors[0].title, "recovered");
}

// 3. Failure to preserve the current state aborts restore without touching the primary or source backup.
{
  const current = JSON.stringify(state("keep-me"));
  const sourceBackup = backup(state("must-not-restore"));
  const h = createHarness(
    { [STORAGE_KEY]: current, [BACKUP_KEY]: sourceBackup },
    key => key === PREVIOUS_KEY
  );
  assert.equal(h.api.restoreBackup(), false);
  assert.equal(h.values.get(STORAGE_KEY), current);
  assert.equal(h.values.get(BACKUP_KEY), sourceBackup);
}

// 4. Invalid source backup is rejected without writes.
{
  const current = JSON.stringify(state("keep-me"));
  const invalidBackup = JSON.stringify({ backupVersion: 1, data: { version: 99 } });
  const h = createHarness({ [STORAGE_KEY]: current, [BACKUP_KEY]: invalidBackup });
  assert.equal(h.api.restoreBackup(), false);
  assert.equal(h.values.get(STORAGE_KEY), current);
  assert.equal(h.values.get(BACKUP_KEY), invalidBackup);
}



// 5. An unreadable primary blocks every public mutation; original bytes remain untouched.
{
  const original = "{temporarily unreadable";
  const h = createHarness(
    { [STORAGE_KEY]: original },
    () => false,
    key => key === STORAGE_KEY
  );
  assert.equal(h.api.addRumor({ title: "Must not be written" }), null);
  assert.equal(h.api.setCaseStatus("investigating"), false);
  assert.equal(h.api.createBackup(), false);
  assert.equal(h.values.get(STORAGE_KEY), original);
  assert.equal(h.values.size, 1);
}

// 6. Failed import restores the previous in-memory state and leaves primary bytes unchanged.
{
  const current = JSON.stringify(state("current-state"));
  const incoming = JSON.stringify({
    format: "ashes-kingdom-investigation",
    exportVersion: 1,
    data: state("incoming-state")
  });
  const h = createHarness(
    { [STORAGE_KEY]: current },
    key => key === STORAGE_KEY
  );
  assert.equal(h.api.importData(incoming), false);
  assert.equal(h.api.getSnapshot().rumors[0].title, "current-state");
  assert.equal(h.values.get(STORAGE_KEY), current);
  assert.ok(h.values.has(BACKUP_KEY), "verified backup should be retained after failed import");
}

// 7. Structurally incomplete imports are rejected before backup or mutation.
{
  const current = JSON.stringify(state("must-survive"));
  const malformed = JSON.stringify({
    format: "ashes-kingdom-investigation",
    exportVersion: 1,
    data: { version: 2, rumors: [] }
  });
  const h = createHarness({ [STORAGE_KEY]: current });
  assert.equal(h.api.importData(malformed), false);
  assert.equal(h.values.get(STORAGE_KEY), current);
  assert.equal(h.values.has(BACKUP_KEY), false);
  assert.equal(h.api.getSnapshot().rumors[0].title, "must-survive");
}

process.stdout.write("Investigation backup restore tests: 7 passed.\\n");
