
/* =========================================================
   GRAMECO AI 3.0
   FILE 14 / 50 — app.js
   Main Application Bootstrap & Controller
   ========================================================= */

(function (window, document) {
  "use strict";

  /* -------------------------------------------------------
     1. APPLICATION INSTANCE
  ------------------------------------------------------- */

  const GramEcoApp = {
    initialized: false,
    initializing: false,
    config: null,
    startTime: null,

    status: {
      online: navigator.onLine,
      serviceWorker: false,
      languageReady: false,
      themeReady: false,
      gpsReady: false
    },

    modules: {}
  };

  /* -------------------------------------------------------
     2. SAFE LOGGER
  ------------------------------------------------------- */

  const Logger = {
    info(message, data) {
      console.info("[GramEco AI]", message, data || "");
    },

    warn(message, data) {
      console.warn("[GramEco AI]", message, data || "");
    },

    error(message, error) {
      console.error("[GramEco AI]", message, error || "");
    }
  };

  /* -------------------------------------------------------
     3. MODULE RESOLVER
  ------------------------------------------------------- */

  function getModule(name) {
    return window[name] || null;
  }

  function callModule(name, method, ...args) {
    const module = getModule(name);

    if (
      module &&
      typeof module[method] === "function"
    ) {
      try {
        return module[method](...args);
      } catch (error) {
        Logger.error(
          name + "." + method + " failed.",
          error
        );
      }
    }

    return null;
  }

  /* -------------------------------------------------------
     4. CONFIGURATION
  ------------------------------------------------------- */

  function loadConfiguration() {
    const config = window.GramEcoConfig;

    if (!config) {
      Logger.error(
        "Configuration file was not found."
      );

      return false;
    }

    GramEcoApp.config = config;

    const validation = config.validate();

    if (!validation.valid) {
      Logger.error(
        "Configuration validation failed.",
        validation.errors
      );
    }

    return true;
  }

  /* -------------------------------------------------------
     5. LANGUAGE INITIALIZATION
  ------------------------------------------------------- */

  function initializeLanguage() {
    const manager = getModule("GramEcoLanguage");

    if (manager) {
      if (typeof manager.init === "function") {
        manager.init();
      } else if (
        typeof manager.initialize === "function"
      ) {
        manager.initialize();
      }

      GramEcoApp.status.languageReady = true;
      return;
    }

    const config = GramEcoApp.config;

    const savedLanguage = localStorage.getItem(
      config.LANGUAGE.storageKey
    );

    const supported = config.LANGUAGE.supported;

    const language =
      savedLanguage && supported[savedLanguage]
        ? savedLanguage
        : config.LANGUAGE.default;

    document.documentElement.lang = language;

    localStorage.setItem(
      config.LANGUAGE.storageKey,
      language
    );

    Logger.warn(
      "Language manager not loaded. Using fallback language."
    );
  }

  /* -------------------------------------------------------
     6. THEME INITIALIZATION
  ------------------------------------------------------- */

  function initializeTheme() {
    const manager = getModule("GramEcoTheme");

    if (manager) {
      if (typeof manager.init === "function") {
        manager.init();
      } else if (
        typeof manager.initialize === "function"
      ) {
        manager.initialize();
      }

      GramEcoApp.status.themeReady = true;
      return;
    }

    const config = GramEcoApp.config;

    const savedTheme = localStorage.getItem(
      config.STORAGE.theme
    );

    const theme = savedTheme || config.APP.defaultTheme;

    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    Logger.warn(
      "Theme manager not loaded. Using default theme."
    );
  }

  /* -------------------------------------------------------
     7. CORE MODULE INITIALIZATION
  ------------------------------------------------------- */

  function initializeCoreModules() {
    const modules = [
      ["GramEcoState", "init"],
      ["GramEcoStorage", "init"],
      ["GramEcoData", "init"],
      ["GramEcoRouter", "init"],
      ["GramEcoNotifications", "init"],
      ["GramEcoErrorHandler", "init"],
      ["GramEcoAccessibility", "init"]
    ];

    modules.forEach(([name, method]) => {
      const module = getModule(name);

      if (!module) {
        Logger.warn(name + " is not loaded.");
        return;
      }

      callModule(name, method);

      GramEcoApp.modules[name] = true;
    });
  }

  /* -------------------------------------------------------
     8. DASHBOARD INITIALIZATION
  ------------------------------------------------------- */

  function initializeDashboard() {
    const dashboard = document.querySelector(
      "[data-grameco-dashboard]"
    );

    if (!dashboard) {
      Logger.info(
        "Dashboard container not found on this page."
      );

      return;
    }

    const dashboardModule = getModule(
      "GramEcoDashboard"
    );

    if (dashboardModule) {
      callModule(
        "GramEcoDashboard",
        "init",
        dashboard
      );
    }

    dashboard.setAttribute(
      "data-dashboard-ready",
      "true"
    );
  }

  /* -------------------------------------------------------
     9. SERVICE WORKER REGISTRATION
  ------------------------------------------------------- */

  async function registerServiceWorker() {
    const config = GramEcoApp.config;

    if (
      !config.APP.enableOfflineMode ||
      !("serviceWorker" in navigator)
    ) {
      return false;
    }

    try {
      const registration =
        await navigator.serviceWorker.register(
          "./sw.js"
        );

      GramEcoApp.status.serviceWorker = true;

      Logger.info(
        "Service Worker registered successfully."
      );

      registration.addEventListener(
        "updatefound",
        function () {
          const worker = registration.installing;

          if (!worker) return;

          worker.addEventListener(
            "statechange",
            function () {
              if (
                worker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                Logger.info(
                  "A new application update is available."
                );

                document.dispatchEvent(
                  new CustomEvent(
                    "grameco:update-available"
                  )
                );
              }
            }
          );
        }
      );

      return true;

    } catch (error) {
      Logger.error(
        "Service Worker registration failed.",
        error
      );

      return false;
    }
  }

  /* -------------------------------------------------------
     10. NETWORK STATUS
  ------------------------------------------------------- */

  function updateNetworkStatus(online) {
    GramEcoApp.status.online = online;

    document.documentElement.setAttribute(
      "data-network",
      online ? "online" : "offline"
    );

    document.dispatchEvent(
      new CustomEvent("grameco:network-change", {
        detail: { online: online }
      })
    );

    if (online) {
      Logger.info("Internet connection restored.");

      callModule(
        "GramEcoData",
        "syncPendingData"
      );
    } else {
      Logger.warn(
        "Internet connection unavailable."
      );
    }
  }

  function initializeNetworkListeners() {
    window.addEventListener("online", function () {
      updateNetworkStatus(true);
    });

    window.addEventListener("offline", function () {
      updateNetworkStatus(false);
    });

    updateNetworkStatus(navigator.onLine);
  }

  /* -------------------------------------------------------
     11. GPS INITIALIZATION
  ------------------------------------------------------- */

  function initializeGPS() {
    if (!GramEcoApp.config.GPS.enabled) {
      return;
    }

    if (!("geolocation" in navigator)) {
      Logger.warn(
        "Geolocation is not supported by this device."
      );

      return;
    }

    const gpsModule = getModule("GramEcoGPS");

    if (gpsModule) {
      callModule("GramEcoGPS", "init");

      GramEcoApp.status.gpsReady = true;
    } else {
      Logger.warn(
        "GPS module is not loaded yet."
      );
    }
  }

  /* -------------------------------------------------------
     12. NOTIFICATION INITIALIZATION
  ------------------------------------------------------- */

  function initializeNotifications() {
    if (!GramEcoApp.config.NOTIFICATIONS.enabled) {
      return;
    }

    callModule(
      "GramEcoNotifications",
      "init"
    );
  }

  /* -------------------------------------------------------
     13. MODULE INITIALIZATION EVENTS
  ------------------------------------------------------- */

  function dispatchReadyEvent() {
    document.dispatchEvent(
      new CustomEvent("grameco:ready", {
        detail: {
          version: GramEcoApp.config.PROJECT.version,
          online: navigator.onLine,
          language: document.documentElement.lang
        }
      })
    );
  }

  /* -------------------------------------------------------
     14. GLOBAL ERROR HANDLING
  ------------------------------------------------------- */

  function initializeErrorListeners() {
    window.addEventListener(
      "error",
      function (event) {
        Logger.error(
          "Application runtime error.",
          event.message
        );
      }
    );

    window.addEventListener(
      "unhandledrejection",
      function (event) {
        Logger.error(
          "Unhandled asynchronous error.",
          event.reason
        );
      }
    );
  }

  /* -------------------------------------------------------
     15. APPLICATION STARTUP
  ------------------------------------------------------- */

  async function initialize() {
    if (
      GramEcoApp.initialized ||
      GramEcoApp.initializing
    ) {
      return;
    }

    GramEcoApp.initializing = true;
    GramEcoApp.startTime = Date.now();

    try {
      Logger.info("Starting GramEco AI 3.0...");

      if (!loadConfiguration()) {
        throw new Error(
          "Application configuration unavailable."
        );
      }

      initializeErrorListeners();

      initializeLanguage();

      initializeTheme();

      initializeCoreModules();

      initializeDashboard();

      initializeNetworkListeners();

      initializeGPS();

      initializeNotifications();

      await registerServiceWorker();

      GramEcoApp.initialized = true;

      dispatchReadyEvent();

      Logger.info(
        "Application initialized successfully."
      );

    } catch (error) {
      Logger.error(
        "Application initialization failed.",
        error
      );

      document.dispatchEvent(
        new CustomEvent("grameco:init-error", {
          detail: {
            message: "Application initialization failed."
          }
        })
      );

    } finally {
      GramEcoApp.initializing = false;
    }
  }

  /* -------------------------------------------------------
     16. PUBLIC APPLICATION API
  ------------------------------------------------------- */

  const PublicAPI = Object.freeze({
    init: initialize,

    getStatus: function () {
      return {
        initialized: GramEcoApp.initialized,
        online: GramEcoApp.status.online,
        serviceWorker: GramEcoApp.status.serviceWorker,
        languageReady: GramEcoApp.status.languageReady,
        themeReady: GramEcoApp.status.themeReady,
        gpsReady: GramEcoApp.status.gpsReady
      };
    },

    getConfig: function () {
      return GramEcoApp.config;
    },

    getVersion: function () {
      return GramEcoApp.config
        ? GramEcoApp.config.PROJECT.version
        : null;
    }
  });

  window.GramEcoApp = PublicAPI;

  /* -------------------------------------------------------
     17. START WHEN DOCUMENT IS READY
  ------------------------------------------------------- */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

})(window, document);
