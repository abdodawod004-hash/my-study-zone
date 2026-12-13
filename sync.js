/* ==========================================================================
   sync.js — المزامنة بين الأجهزة: نقطة ربط (hook) صريحة، غير مفعّلة.
   --------------------------------------------------------------------------
   IMPORTANT / مهم:
   The original file had a half-written sync layer that called a host API
   (`window.claude.use("db")`) which does not exist in a browser. It could
   never succeed, yet the UI had a "تمت المزامنة ✓" (Synced) state. That state
   was removed. Nothing in this build claims to be synced, because nothing is.

   This file is the only place where sync lives. It is inert until someone
   calls StudySync.configure({...}) with a real endpoint. app.js only reads
   StudySync.status() to render the truth, and calls push()/pull() through it.

   The contract a backend must satisfy (see SYNC.md for the long version):

     PUT    {endpoint}/state      body: {"rev": <int>, "updatedAt": <iso>,
                                        "data": <the exact localStorage object>}
                                  → 200 {"rev": <int>}
                                  → 409 if the caller's rev is stale
     GET    {endpoint}/state      → 200 {"rev": <int>, "updatedAt": <iso>,
                                        "data": <object>}
     Auth: a bearer token the user obtains from the backend. Never ship one
     in this file.

   Nothing here sends data anywhere until configure() runs.
   ========================================================================== */
(function (global) {
  "use strict";

  var cfg = {
    endpoint: null,      // e.g. "https://your-worker.example.workers.dev"
    token: null,         // bearer token from the backend
    accountId: null      // opaque id for the signed-in account, if any
  };

  var state = {
    configured: false,
    lastPushAt: null,
    lastPullAt: null,
    lastError: null,
    pending: false
  };

  function notConfigured() {
    var e = new Error("StudySync is not configured: no backend endpoint is set.");
    e.code = "SYNC_NOT_CONFIGURED";
    return e;
  }

  function headers() {
    var h = { "Content-Type": "application/json" };
    if (cfg.token) h.Authorization = "Bearer " + cfg.token;
    return h;
  }

  var StudySync = {
    /* Wire up a real backend. Until this is called, sync does nothing. */
    configure: function (options) {
      options = options || {};
      cfg.endpoint = typeof options.endpoint === "string" ? options.endpoint.replace(/\/+$/, "") : null;
      cfg.token = options.token || null;
      cfg.accountId = options.accountId || null;
      state.configured = Boolean(cfg.endpoint);
      return state.configured;
    },

    isConfigured: function () { return state.configured; },

    /* What the UI is allowed to say. "local" means: this device only. */
    status: function () {
      return {
        mode: state.configured ? "remote" : "local",
        label: state.configured ? "sync-ready" : "local-only",
        configured: state.configured,
        endpoint: cfg.endpoint,
        lastPushAt: state.lastPushAt,
        lastPullAt: state.lastPullAt,
        lastError: state.lastError,
        pending: state.pending
      };
    },

    /* Push a full snapshot. Resolves with the server revision. */
    push: function (data, rev) {
      if (!state.configured) return Promise.reject(notConfigured());
      state.pending = true;
      return fetch(cfg.endpoint + "/state", {
        method: "PUT",
        headers: headers(),
        body: JSON.stringify({ rev: rev || 0, updatedAt: new Date().toISOString(), data: data })
      }).then(function (r) {
        if (!r.ok) throw new Error("sync push failed: HTTP " + r.status);
        return r.json();
      }).then(function (body) {
        state.pending = false;
        state.lastPushAt = new Date().toISOString();
        state.lastError = null;
        return body && body.rev;
      }).catch(function (e) {
        state.pending = false;
        state.lastError = String(e && e.message || e);
        throw e;
      });
    },

    /* Pull the server snapshot. Resolves with {rev, updatedAt, data}. */
    pull: function () {
      if (!state.configured) return Promise.reject(notConfigured());
      return fetch(cfg.endpoint + "/state", { headers: headers() })
        .then(function (r) {
          if (r.status === 404) return null;
          if (!r.ok) throw new Error("sync pull failed: HTTP " + r.status);
          return r.json();
        }).then(function (body) {
          state.lastPullAt = new Date().toISOString();
          state.lastError = null;
          return body;
        }).catch(function (e) {
          state.lastError = String(e && e.message || e);
          throw e;
        });
    }
  };

  global.StudySync = StudySync;
})(window);
