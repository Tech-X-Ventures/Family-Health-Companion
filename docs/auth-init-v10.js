/* Tech-X-Ventures account sign-in for Family Health.
   One account works in PrepPilot, Pocket, Family Health, CodeVault
   and DevDeck: sign in with a 6-digit code emailed to you, or
   continue with Google. Signing in is optional: guest mode keeps
   every feature and all existing data on this device exactly as
   before. A phone number is required for an account: the email
   form asks for it before sending a code, and a Google (or
   restored) session without one is asked before entering. */
(function () {
  "use strict";
  // Session-only guest: sign-in shows first on every fresh open; guest choice lasts only this session.
  var GUEST_KEY = "techx.guest.family.session";
  try { localStorage.removeItem("techx.guest.family.v2"); localStorage.removeItem("techx.guest.family"); } catch (e) {}
  var FAMILY_URL = "https://tech-x-ventures.github.io/Family-Health-Companion/";
  var auth = TechXAuth.create({
    projectUrl: "https://bsszivjcccknkutkeoau.supabase.co",
    publishableKey: "sb_publishable_nai9TbGZrLz_az-K4Xc2bA_h_FGR1Oh"
  });

  var statusEl = document.getElementById("techxAccountStatus");
  var buttonEl = document.getElementById("techxAccountBtn");
  var currentSession = null;

  function render(session) {
    currentSession = session || null;
    var email = currentSession && currentSession.user &&
      currentSession.user.email;
    var displayName = currentSession && currentSession.user &&
      currentSession.user.name;
    if (statusEl) {
      statusEl.textContent = statusEl.getAttribute("data-account-short")
        ? (email || "Guest")
        : email
        ? "Signed in as " + email
        : "You are using Family Health as a guest. Your data stays on this device.";
    }
    if (buttonEl) {
      buttonEl.textContent = email ? "Sign out" : "Sign in";
      buttonEl.title = email
        ? "Signed in as " + (displayName ? displayName + " (" + email + ")" : email)
        : "Sign in with your Tech-X-Ventures account";
    }
  }

  var login = TechXAuthUI.create({
    auth: auth,
    theme: "family",
    mode: "auto",
    appName: "Family Health",
    logoText: "F",
    tagline: "Medicine Companion",
    allowGuest: true,
    googleRedirectUrl: FAMILY_URL,
    onSuccess: function (session) {
      try {
        if (session && session.user && session.user.id) {
          localStorage.setItem("techx.profile.owner", session.user.id);
        }
      } catch (e) {}
      ensurePhoneThen(session, function () { startSignedIn(session); });
    },
    onGuest: function () {
      try { sessionStorage.setItem(GUEST_KEY, "1"); } catch (e) {}
      render(null);
    }
  });

  if (buttonEl) {
    buttonEl.addEventListener("click", function () {
      if (currentSession) {
        auth.signOut().then(function () {
          // Sign-in page shows again after sign out.
          try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
          render(null);
          login.open(); // sign-in page shows again after sign out
        });
      } else {
        login.open();
      }
    });
  }

  auth.onAuthChange(function (session) { render(session); });
  /* If restored data is in storage but the app already rendered its
     empty state, reload once so the app re-reads it. */
  setInterval(function () {
    try {
      var raw = localStorage.getItem("fhc_standalone_v1");
      var members = raw ? (JSON.parse(raw).members || []).length : 0;
      var emptyEl = document.querySelector(".empty .big");
      if (members > 0 && emptyEl &&
          emptyEl.textContent.indexOf("First, add your family members") >= 0 &&
          Date.now() - (+sessionStorage.getItem("techx.sync.family.uiReloadedAt") || 0) > 10000) {
        sessionStorage.setItem("techx.sync.family.uiReloadedAt", String(Date.now()));
        location.reload();
      }
    } catch (e) {}
  }, 1000);

  function cleanHash() {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
  }

  // Phone gate: an account must have a valid phone number before
  // entering the workspace or syncing. A phone already saved for
  // this account (on this device, or on the account profile) passes
  // straight through; otherwise the phone step collects one and
  // saves it to the profile before proceeding. Guest mode is never
  // gated. Signing out from the step returns to guest use.
  function ensurePhoneThen(session, proceed) {
    var u = (session && session.user) || {};
    function savedLocalPhone() {
      try {
        if (localStorage.getItem("techx.profile.owner") !== u.id) return "";
        return TechXAuthUI.normalizePhone(
          localStorage.getItem("techx.profile.phone") || "");
      } catch (e) { return ""; }
    }
    function pass(phone) {
      try {
        localStorage.setItem("techx.profile.phone", phone);
        if (u.id) localStorage.setItem("techx.profile.owner", u.id);
      } catch (e) {}
      proceed();
    }
    var local = savedLocalPhone();
    if (local) { pass(local); return; }
    var profilePromise = auth.getProfile
      ? auth.getProfile("family") : Promise.resolve(null);
    profilePromise.then(function (row) {
      var remote = row ? TechXAuthUI.normalizePhone(row.phone || "") : "";
      if (remote) { pass(remote); return; }
      render(session);
      login.requirePhone({
        onDone: function (phone) { pass(phone); },
        onCancel: function () {
          auth.signOut().then(function () {
            try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
            render(null);
            login.open(); // sign-in page shows again after sign out
          });
        }
      });
    }, function () {
      render(session);
      login.requirePhone({
        onDone: function (phone) { pass(phone); },
        onCancel: function () {
          auth.signOut().then(function () {
            try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
            render(null);
            login.open(); // sign-in page shows again after sign out
          });
        }
      });
    });
  }

  function startSignedIn(session) {
    try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
    render(session);
    auth.syncProfile("family"); // user database row, fire-and-forget
    auth.startDataSync("family"); // app data sync; its owner guard
    // keeps a different user's family records from ever uploading
    // to, or showing in, this account — a new user starts fresh.
  }

  // Never lock anyone out: a stored session (even one due for refresh)
  // or a previous guest choice goes straight into the app.
  function bootStored() {
    var stored = null;
    try { stored = auth.getSession(); } catch (e) {}
    var guest = false;
    try { guest = !!sessionStorage.getItem(GUEST_KEY); } catch (e) {}
    render(stored);
    if (!stored && !guest) login.open();
    document.body.classList.remove('techx-booting'); var _b=document.getElementById('techx-boot'); if(_b)_b.remove(); // techxBootDone: reveal only after auth decision
    auth.getValidSession().then(function (session) {
      if (session) {
        ensurePhoneThen(session, function () { startSignedIn(session); });
      }
    });
  }

  // Google return first: consume the session in the URL hash before
  // deciding whether to show the login screen, so a returning Google
  // user goes straight into the app. Guest use is untouched when
  // there is no OAuth result in the hash.
  var oauthReturn = auth.consumeOAuthReturn
    ? auth.consumeOAuthReturn()
    : Promise.resolve(null);
  oauthReturn.then(function (result) {
    if (result && result.error) {
      cleanHash();
      render(null);
      login.open("Google sign-in did not complete. Please try again, " +
        "or sign in with the 6-digit code we email you.");
      return;
    }
    if (result && result.session) {
      cleanHash();
      var u = result.session.user || {};
      // Google profile name wins; a name typed on the login screen
      // before redirecting is only a fallback. Details saved by a
      // previous account on this device are replaced, never reused.
      var pendingName = "", pendingPhone = "";
      try {
        pendingName = localStorage.getItem("techx.profile.pendingName") || "";
        pendingPhone = localStorage.getItem("techx.profile.pendingPhone") || "";
        localStorage.removeItem("techx.profile.pendingName");
        localStorage.removeItem("techx.profile.pendingPhone");
        var gName = u.name || pendingName ||
          String(u.email || "Family Health user").split("@")[0];
        localStorage.setItem("techx.profile.name", gName);
        pendingPhone = TechXAuthUI.normalizePhone(pendingPhone);
        if (pendingPhone) {
          localStorage.setItem("techx.profile.phone", pendingPhone);
        } else if (localStorage.getItem("techx.profile.owner") !== u.id) {
          // A previous account's phone must not follow this user.
          localStorage.removeItem("techx.profile.phone");
        }
        if (u.id) localStorage.setItem("techx.profile.owner", u.id);
      } catch (e) {}
      ensurePhoneThen(result.session, function () {
        startSignedIn(result.session);
      });
      return;
    }
    bootStored();
  }, function () {
    bootStored();
  });
})();
