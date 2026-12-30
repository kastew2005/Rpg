/* SaveCoordinator is intentionally disabled.
 *
 * The previous v2 loader concatenated remote script fragments using a synchronous network loader and dynamic code execution. The referenced fragments were incomplete/missing,
 * so this file must never execute dynamically loaded code.
 *
 * The legacy save system remains active until a complete, tested coordinator
 * implementation is committed and explicitly wired into the application boot.
 */
(function (root) {
  "use strict";
  root.AshesSaveCoordinatorStatus = Object.freeze({
    available: false,
    reason: "coordinator-not-integrated",
    legacyStoragePreserved: true
  });
})(typeof window !== "undefined" ? window : this);
