/* SaveCoordinator v2 loader — parts concatenated at load time. Not wired into boot. */
(function () {
  function loadSync(url) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, false);
    xhr.send(null);
    if (xhr.status !== 200 && xhr.status !== 0) {
      throw new Error("Failed to load " + url + " status " + xhr.status);
    }
    return xhr.responseText;
  }
  try {
    var code = loadSync("./save-coordinator-part1.js") + loadSync("./save-coordinator-part2.js");
    (0, eval)(code);
  } catch (error) {
    console.error("SaveCoordinator v2 failed to load", error);
  }
})();
