"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("save-coordinator.js", "utf8");
const window = {};
vm.runInNewContext(source, { window });
assert.deepEqual(JSON.parse(JSON.stringify(window.AshesSaveCoordinatorStatus)), {
  available: false,
  reason: "coordinator-not-integrated",
  legacyStoragePreserved: true
});
assert.doesNotMatch(source, /new\s+XMLHttpRequest|(?:^|[^\w$])eval\s*\(/);
process.stdout.write("SaveCoordinator safety checks: passed.\n");
