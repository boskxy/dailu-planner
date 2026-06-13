/* Imperium — Storage Adapter
   Uses window.storage (Claude artifacts) if available, else localStorage.
   All values JSON-stringified. Every call is try/catch-wrapped. */
(function () {
  'use strict';
  var cs = false;
  try {
    cs = typeof window.storage === 'object' && window.storage !== null &&
         typeof window.storage.getItem === 'function';
  } catch (e) { /* noop */ }

  window.PlannerStore = {
    get: function (k) {
      try {
        var r = cs ? window.storage.getItem(k) : localStorage.getItem(k);
        return r == null ? null : JSON.parse(r);
      } catch (e) { console.warn('[Store] get', k, e); return null; }
    },
    set: function (k, v) {
      try {
        var s = JSON.stringify(v);
        if (cs) window.storage.setItem(k, s);
        else localStorage.setItem(k, s);
      } catch (e) { console.warn('[Store] set', k, e); }
    },
    del: function (k) {
      try {
        if (cs) window.storage.removeItem(k);
        else localStorage.removeItem(k);
      } catch (e) { /* noop */ }
    }
  };
})();
