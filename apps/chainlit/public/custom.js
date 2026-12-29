(function () {
  const HINT_ID = "export-all-welcome-hint";

  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  }

  function findComposerAnchor() {
    const input =
      document.querySelector("textarea") ||
      document.querySelector('input[type="text"]');
    if (!input || !isVisible(input)) return null;

    const form = input.closest("form");
    if (form && form.parentNode) return form;
    return input.parentElement;
  }

  function ensureHint() {
    const anchor = findComposerAnchor();
    if (!anchor || !anchor.parentNode) return;

    let hint = document.getElementById(HINT_ID);
    if (!hint) {
      hint = document.createElement("div");
      hint.id = HINT_ID;
      hint.style.margin = "0.55rem 0 0 0";
      hint.style.fontSize = "0.9rem";
      hint.style.lineHeight = "1.35";
      hint.style.color = "inherit";
      hint.style.opacity = "0.9";
      hint.innerHTML = 'Nutze "<code>/export all</code>" um alle Chats zu exportieren.';
    }

    if (anchor.nextSibling !== hint) {
      anchor.parentNode.insertBefore(hint, anchor.nextSibling);
    }
  }

  const observer = new MutationObserver(function () {
    ensureHint();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("load", ensureHint);
  ensureHint();
})();

/* ── Restore citations panel after chip back-button click ──
 *
 * Chainlit's sideView (used by citation PDF chips) replaces the ElementSidebar
 * content when a chip is opened. Clicking the sideView back arrow closes the
 * entire sidebar instead of returning to the citations Verlauf panel.
 *
 * Fix: track whether a chip was opened on top of the citations panel.
 * If yes, re-click the "Quellen anzeigen" button after back is pressed so the
 * panel re-opens with the citations history.
 *
 * Detection: the sideView back button is an icon-only <button> whose first
 * <path> element starts with "m12 19-7-7" (Lucide ArrowLeft / ChevronLeft).
 * Citation chips are <a class="cursor-pointer uppercase …"> elements.
 */
(function () {
  var _citationsBtn = null;   // last "Quellen anzeigen" button clicked
  var _chipOnTop = false;     // a chip was opened on top of the citations panel

  document.addEventListener("click", function (e) {
    /* Track "Quellen anzeigen" button */
    var btn = e.target.closest("button");
    if (btn && btn.textContent.trim() === "Quellen anzeigen") {
      _citationsBtn = btn;
      _chipOnTop = false;
      return;
    }

    /* Track citation chip clicks */
    var chip = e.target.closest("a");
    if (chip && chip.className.includes("cursor-pointer") && chip.className.includes("uppercase") && _citationsBtn) {
      _chipOnTop = true;
      return;
    }

    /* Detect sideView back-button click */
    if (!_citationsBtn || !_chipOnTop) return;
    var backBtn = e.target.closest("button");
    if (!backBtn) return;
    var path = backBtn.querySelector("path");
    if (!path) return;
    var d = path.getAttribute("d") || "";
    if (!d.startsWith("m12 19-7-7")) return;

    /* Back was clicked while a chip was on top of citations — restore panel */
    _chipOnTop = false;
    var restore = _citationsBtn;
    setTimeout(function () {
      if (restore && document.contains(restore)) {
        restore.click();
      }
    }, 150);
  }, true);
})();

/* ── Auto-resize multiline TextInput fields in settings panel ── */
(function () {
  function autoResize(textarea) {
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
    textarea.style.overflow = "hidden";
  }

  function processAllTextareas() {
    /* Target textareas inside the settings sidebar */
    var sidebar = document.querySelector('[data-testid="chat-settings-sidebar-content"]');
    if (!sidebar) return;
    var areas = sidebar.querySelectorAll("textarea");
    areas.forEach(function (ta) {
      autoResize(ta);
      if (!ta.dataset.gskiAutoResize) {
        ta.dataset.gskiAutoResize = "1";
        ta.addEventListener("input", function () { autoResize(ta); });
      }
    });
  }

  var observer = new MutationObserver(function () {
    processAllTextareas();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener("load", processAllTextareas);
})();
