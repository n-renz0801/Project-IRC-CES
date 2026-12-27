document.addEventListener("DOMContentLoaded", function () {
  // ---------- Home page card carousel ----------
  var track = document.getElementById("carouselTrack");
  var leftBtn = document.getElementById("carouselLeft");
  var rightBtn = document.getElementById("carouselRight");
  var CARDS_PER_PRESS = 3; // how many cards each arrow click scrolls past

  function getScrollStep() {
    var card = track.querySelector(".carousel-card");
    if (!card) return 280;
    var cardWidth = card.getBoundingClientRect().width;
    var gap = parseFloat(
      getComputedStyle(track).columnGap || getComputedStyle(track).gap || 20,
    );
    return (cardWidth + gap) * CARDS_PER_PRESS;
  }

  if (track) {
    if (leftBtn) {
      leftBtn.addEventListener("click", function () {
        track.scrollBy({ left: -getScrollStep(), behavior: "smooth" });
      });
    }

    if (rightBtn) {
      rightBtn.addEventListener("click", function () {
        track.scrollBy({ left: getScrollStep(), behavior: "smooth" });
      });
    }

    // Let vertical mouse-wheel motion scroll the carousel horizontally.
    // Snap is switched off while the wheel is actively moving and only
    // restored once scrolling settles, otherwise scroll-snap fights
    // every wheel tick and the motion looks choppy.
    var wheelSettleTimer = null;

    track.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();

          track.style.scrollSnapType = "none";
          track.scrollLeft += e.deltaY;

          clearTimeout(wheelSettleTimer);
          wheelSettleTimer = setTimeout(function () {
            track.style.scrollSnapType = "";
          }, 150);
        }
      },
      { passive: false },
    );
  }

  // ---------- Report Prepared By ----------
  // Two jobs, guarded independently so this runs harmlessly on every page:
  //   1. Home page only: auto-save the Name/Position inputs (in the title
  //      row's "Welcome, ___!" greeting) to POST /api/preparer as the user
  //      types -- no Save button. Debounced on input, flushed immediately
  //      on blur so navigating away never drops the last keystrokes.
  //   2. IRC1a-IRC9 pages only: fetch GET /api/preparer and fill in the
  //      "Prepared by" name/position in base.html's report-signatory
  //      footer (see base.html, static/css/base.css).
  var preparerNameInput = document.getElementById("homePreparerName");
  var preparerPositionInput = document.getElementById("homePreparerPosition");
  var preparerSaveTimer = null;

  // Grows/shrinks an input to fit whatever's typed in it, by measuring the
  // text against a hidden same-font span. Keeps the visible box snug to a
  // long name instead of either truncating it or sitting at a fixed width
  // that's mostly empty for a short one.
  function autoSizeInput(input, minWidth, maxWidth) {
    if (!input) return;
    var sizer = document.createElement("span");
    sizer.style.position = "absolute";
    sizer.style.left = "-9999px";
    sizer.style.top = "0";
    sizer.style.visibility = "hidden";
    sizer.style.whiteSpace = "pre";
    sizer.style.font = window.getComputedStyle(input).font;
    document.body.appendChild(sizer);

    function resize() {
      sizer.textContent = input.value || input.placeholder || "";
      var width = sizer.getBoundingClientRect().width + 14; // caret + border room
      width = Math.max(minWidth, Math.min(width, maxWidth));
      input.style.width = width + "px";
    }

    input.addEventListener("input", resize);
    resize();
  }

  autoSizeInput(preparerNameInput, 150, 480);
  autoSizeInput(preparerPositionInput, 100, 380);

  function savePreparer() {
    fetch("/api/preparer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: preparerNameInput.value.trim(),
        position: preparerPositionInput.value.trim(),
      }),
    }).catch(() => {
      /* Best-effort, same convention as irc1b's manual-count autosave. */
    });
  }

  function schedulePreparerSave() {
    clearTimeout(preparerSaveTimer);
    preparerSaveTimer = setTimeout(savePreparer, 600);
  }

  function flushPreparerSave() {
    clearTimeout(preparerSaveTimer);
    savePreparer();
  }

  if (preparerNameInput && preparerPositionInput) {
    [preparerNameInput, preparerPositionInput].forEach(function (input) {
      input.addEventListener("input", schedulePreparerSave);
      input.addEventListener("blur", flushPreparerSave);
    });
  }

  // First visit: if nothing has been saved yet, persist the default
  // name/position so the report footers pick them up too.
  if (
    preparerNameInput &&
    preparerPositionInput &&
    preparerNameInput.value.trim() &&
    preparerPositionInput.value.trim()
  ) {
    savePreparer();
  }

  var preparedByNameEl = document.getElementById("reportPreparedByName");
  var preparedByPositionEl = document.getElementById(
    "reportPreparedByPosition",
  );

  if (preparedByNameEl) {
    fetch("/api/preparer")
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        preparedByNameEl.textContent = data.name || "\u00A0";
        preparedByPositionEl.textContent = data.position || "";
      })
      .catch(function () {
        preparedByNameEl.textContent = "\u00A0";
        preparedByPositionEl.textContent = "";
      });
  }

  // ---------- IRC8A: "Approving Authority" name (footer, IRC8A page only) ----------
  // Only present on the IRC8A page (see base.html's active_tab.id == 'irc8a'
  // check), so this whole block is a no-op everywhere else. Same debounce-
  // on-input / flush-on-blur convention as the Home page preparer fields
  // above, just saved to its own endpoint since this name is scoped to
  // IRC8A rather than shared across every report.
  var approvingAuthorityInput = document.getElementById(
    "irc8aApprovingAuthorityName",
  );

  if (approvingAuthorityInput) {
    var approvingAuthoritySaveTimer = null;

    function saveApprovingAuthority() {
      fetch("/api/irc8a/approving-authority", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: approvingAuthorityInput.value.trim() }),
      }).catch(() => {
        /* Best-effort, same convention as the preparer autosave above. */
      });
    }

    function scheduleApprovingAuthoritySave() {
      clearTimeout(approvingAuthoritySaveTimer);
      approvingAuthoritySaveTimer = setTimeout(saveApprovingAuthority, 600);
    }

    function flushApprovingAuthoritySave() {
      clearTimeout(approvingAuthoritySaveTimer);
      saveApprovingAuthority();
    }

    approvingAuthorityInput.addEventListener(
      "input",
      scheduleApprovingAuthoritySave,
    );
    approvingAuthorityInput.addEventListener(
      "blur",
      flushApprovingAuthoritySave,
    );

    fetch("/api/irc8a/approving-authority")
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        approvingAuthorityInput.value = data.name || "";
      })
      .catch(function () {
        /* leave the field blank on failure */
      });
  }

  // ---------- Report Signatory: date pickers ----------
  // One of these renders under each signatory's position on every
  // report page (Prepared by / Checked by, which are Ratee / Rater on
  // OPCRF I-IV, plus Approving Authority on irc8a and irc8d -- see the
  // signatory_date() macros in base.html and _macros.html).
  //
  // "prepared_by" and "checked_by" are ONE date shared by every page: the
  // server ignores the <tab> part of the URL for those two roles (see
  // _get_signatory_date in app.py). To keep pages that are already open in
  // step with each other this script:
  //   - tells the other tabs/windows of this browser right away
  //     (BroadcastChannel, with a localStorage fallback);
  //   - re-reads the shared dates every SIGNATORY_POLL_MS while the page
  //     is visible, which also covers other computers using the app;
  //   - re-reads them when the page becomes visible again or is restored
  //     with the Back/Forward buttons.
  // "approving_authority" stays per tab and is never broadcast or polled.
  // No-op wherever the footer isn't rendered (Home).
  var signatoryDateEls = document.querySelectorAll(".report-signatory-date");
  var activeTabId = document.body.dataset.activeTab;

  var SHARED_SIGNATORY_ROLES = ["prepared_by", "checked_by"];
  var SIGNATORY_POLL_MS = 10000;
  var SIGNATORY_CHANNEL_NAME = "sgod-signatory-dates";
  var SIGNATORY_STORAGE_PREFIX = "sgod-signatory-";

  function isSharedSignatoryRole(role) {
    return SHARED_SIGNATORY_ROLES.indexOf(role) !== -1;
  }

  function formatSignatoryDate(isoDate) {
    // Parsed as local Y/M/D rather than via `new Date(isoDate)` so the
    // displayed date can't shift a day off in negative-UTC-offset
    // timezones (new Date("YYYY-MM-DD") parses as UTC midnight).
    var parts = isoDate.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  if (activeTabId && signatoryDateEls.length) {
    var signatoryWidgets = []; // { role, input, apply, refresh }

    var signatoryChannel = null;
    try {
      if (typeof BroadcastChannel === "function") {
        signatoryChannel = new BroadcastChannel(SIGNATORY_CHANNEL_NAME);
      }
    } catch (err) {
      signatoryChannel = null;
    }

    // Updates every date control on THIS page for a role (display only --
    // nothing is saved from here, so a received change never echoes back).
    function receiveSignatoryDate(role, isoDate) {
      signatoryWidgets.forEach(function (w) {
        if (w.role === role) w.apply(isoDate);
      });
    }

    // Tells the other open pages that a shared date changed.
    function announceSignatoryDate(role, isoDate) {
      if (signatoryChannel) {
        try {
          signatoryChannel.postMessage({ role: role, date: isoDate });
        } catch (err) {
          /* the poll will catch up */
        }
        return;
      }
      try {
        localStorage.setItem(
          SIGNATORY_STORAGE_PREFIX + role,
          JSON.stringify({ date: isoDate, t: Date.now() }),
        );
      } catch (err) {
        /* the poll will catch up */
      }
    }

    if (signatoryChannel) {
      signatoryChannel.onmessage = function (event) {
        var msg = event.data || {};
        if (isSharedSignatoryRole(msg.role)) {
          receiveSignatoryDate(msg.role, msg.date || null);
        }
      };
    } else {
      window.addEventListener("storage", function (event) {
        if (!event.key || event.key.indexOf(SIGNATORY_STORAGE_PREFIX) !== 0) {
          return;
        }
        var role = event.key.slice(SIGNATORY_STORAGE_PREFIX.length);
        if (!isSharedSignatoryRole(role) || !event.newValue) return;
        try {
          receiveSignatoryDate(role, JSON.parse(event.newValue).date || null);
        } catch (err) {
          /* ignore malformed values */
        }
      });
    }

    signatoryDateEls.forEach(function (wrap) {
      var role = wrap.dataset.signatoryRole;
      var btn = wrap.querySelector(".report-signatory-date-btn");
      var text = wrap.querySelector(".report-signatory-date-text");
      var input = wrap.querySelector(".report-signatory-date-input");
      if (!role || !btn || !text || !input) return;

      var endpoint = "/api/signatory-date/" + activeTabId + "/" + role;
      var saving = 0; // in-flight saves; a refresh must not overwrite them

      function applyDate(isoDate) {
        if (isoDate) {
          input.value = isoDate;
          text.textContent = formatSignatoryDate(isoDate);
          btn.classList.add("has-date");
        } else {
          input.value = "";
          text.textContent = "Set date";
          btn.classList.remove("has-date");
        }
      }

      function refreshDate() {
        return fetch(endpoint, { cache: "no-store" })
          .then(function (res) {
            return res.json();
          })
          .then(function (data) {
            if (!saving) applyDate(data.date || null);
          })
          .catch(function () {
            /* leave it as is on failure */
          });
      }

      signatoryWidgets.push({
        role: role,
        input: input,
        apply: applyDate,
        refresh: refreshDate,
      });

      // Load whatever's already saved (the shared date for prepared_by /
      // checked_by; this tab's own date for approving_authority).
      refreshDate();

      // Clicking the visible button opens the real input's native
      // calendar pop-up. showPicker() (Chrome/Edge) is preferred since it
      // works reliably on a non-visible input; older/other browsers fall
      // back to focusing + clicking the input directly.
      btn.addEventListener("click", function () {
        if (typeof input.showPicker === "function") {
          try {
            input.showPicker();
            return;
          } catch (err) {
            /* fall through to the focus/click fallback below */
          }
        }
        input.focus();
        input.click();
      });

      // Saves as soon as a date is picked -- no separate Save step. Once
      // it's saved, the other open pages are told (shared roles only).
      input.addEventListener("change", function () {
        var isoDate = input.value || null;
        applyDate(isoDate);
        saving += 1;
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: isoDate }),
        })
          .then(function (res) {
            if (res.ok && isSharedSignatoryRole(role)) {
              announceSignatoryDate(role, isoDate);
            }
          })
          .catch(function () {
            /* Best-effort, same convention as the preparer autosave above. */
          })
          .then(function () {
            saving -= 1;
          });
      });
    });

    // Keep the shared dates current: periodically while visible, and the
    // moment the page is shown again. Skipped for a control whose calendar
    // is open, so a refresh never yanks the value out from under the user.
    function refreshSharedSignatoryDates() {
      signatoryWidgets.forEach(function (w) {
        if (isSharedSignatoryRole(w.role) && document.activeElement !== w.input) {
          w.refresh();
        }
      });
    }

    setInterval(function () {
      if (!document.hidden) refreshSharedSignatoryDates();
    }, SIGNATORY_POLL_MS);

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) refreshSharedSignatoryDates();
    });

    window.addEventListener("pageshow", function (event) {
      if (event.persisted) refreshSharedSignatoryDates();
    });
  }
});
