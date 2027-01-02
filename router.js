
/* =========================================================
   GRAMECO AI 3.0
   FILE 15 / 50 — router.js
   Application Navigation & Routing System
   ========================================================= */

(function (window, document) {
  "use strict";

  /* -------------------------------------------------------
     1. ROUTER CONFIGURATION
  ------------------------------------------------------- */

  const ROUTER_CONFIG = Object.freeze({
    defaultRoute: "dashboard",

    routeAttribute: "data-route",

    targetAttribute: "data-route-target",

    activeClass: "active",

    hiddenClass: "route-hidden",

    useHashNavigation: true,

    scrollToTop: true
  });

  /* -------------------------------------------------------
     2. AVAILABLE ROUTES
  ------------------------------------------------------- */

  const ROUTES = Object.freeze({
    dashboard: {
      id: "dashboard",
      section: "dashboard",
      titleKey: "dashboard",
      description: "Main dashboard"
    },

    weather: {
      id: "weather",
      section: "weather",
      titleKey: "weather",
      description: "Weather information"
    },

    water: {
      id: "water",
      section: "water",
      titleKey: "water",
      description: "Water intelligence"
    },

    groundwater: {
      id: "groundwater",
      section: "groundwater",
      titleKey: "groundwater",
      description: "Groundwater monitoring"
    },

    rainfall: {
      id: "rainfall",
      section: "rainfall",
      titleKey: "rainfall",
      description: "Rainfall analysis"
    },

    irrigation: {
      id: "irrigation",
      section: "irrigation",
      titleKey: "irrigation",
      description: "Irrigation advisory"
    },

    harvesting: {
      id: "harvesting",
      section: "harvesting",
      titleKey: "harvesting",
      description: "Rainwater harvesting"
    },

    agriculture: {
      id: "agriculture",
      section: "agriculture",
      titleKey: "agriculture",
      description: "Agriculture dashboard"
    },

    crops: {
      id: "crops",
      section: "crops",
      titleKey: "crops",
      description: "Crop advisory"
    },

    calendar: {
      id: "calendar",
      section: "calendar",
      titleKey: "calendar",
      description: "Crop calendar"
    },

    soil: {
      id: "soil",
      section: "soil",
      titleKey: "soil",
      description: "Soil analysis"
    },

    soilHealth: {
      id: "soilHealth",
      section: "soil-health",
      titleKey: "soilHealth",
      description: "Soil health"
    },

    pests: {
      id: "pests",
      section: "pests",
      titleKey: "pests",
      description: "Pest monitoring"
    },

    farm: {
      id: "farm",
      section: "farm",
      titleKey: "farm",
      description: "Farm advisory"
    },

    map: {
      id: "map",
      section: "map",
      titleKey: "map",
      description: "Geospatial map"
    },

    analytics: {
      id: "analytics",
      section: "analytics",
      titleKey: "analytics",
      description: "Data analytics"
    },

    notifications: {
      id: "notifications",
      section: "notifications",
      titleKey: "notifications",
      description: "Notifications"
    },

    settings: {
      id: "settings",
      section: "settings",
      titleKey: "settings",
      description: "Application settings"
    }
  });

  /* -------------------------------------------------------
     3. ROUTER STATE
  ------------------------------------------------------- */

  let currentRoute = ROUTER_CONFIG.defaultRoute;

  let initialized = false;

  let navigationHistory = [];

  /* -------------------------------------------------------
     4. HELPERS
  ------------------------------------------------------- */

  function getRoute(name) {
    return ROUTES[name] || null;
  }

  function getCurrentRoute() {
    return currentRoute;
  }

  function isValidRoute(name) {
    return Boolean(getRoute(name));
  }

  function getRouteFromHash() {
    if (!ROUTER_CONFIG.useHashNavigation) {
      return ROUTER_CONFIG.defaultRoute;
    }

    const hash = window.location.hash.replace(
      /^#\/?/,
      ""
    );

    return isValidRoute(hash)
      ? hash
      : ROUTER_CONFIG.defaultRoute;
  }

  /* -------------------------------------------------------
     5. ROUTE VISIBILITY
  ------------------------------------------------------- */

  function showRoute(routeName) {
    const route = getRoute(routeName);

    if (!route) return false;

    const sections = document.querySelectorAll(
      "[" + ROUTER_CONFIG.targetAttribute + "]"
    );

    let targetFound = false;

    sections.forEach(function (section) {
      const target = section.getAttribute(
        ROUTER_CONFIG.targetAttribute
      );

      const isActive = target === route.section;

      section.hidden = !isActive;

      section.classList.toggle(
        ROUTER_CONFIG.hiddenClass,
        !isActive
      );

      if (isActive) {
        targetFound = true;
      }
    });

    /*
      If no matching section exists, do not claim
      that the requested route was displayed.
    */

    return targetFound;
  }

  /* -------------------------------------------------------
     6. ACTIVE NAVIGATION STATE
  ------------------------------------------------------- */

  function updateNavigation(routeName) {
    const links = document.querySelectorAll(
      "[" + ROUTER_CONFIG.routeAttribute + "]"
    );

    links.forEach(function (link) {
      const name = link.getAttribute(
        ROUTER_CONFIG.routeAttribute
      );

      const active = name === routeName;

      link.classList.toggle(
        ROUTER_CONFIG.activeClass,
        active
      );

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* -------------------------------------------------------
     7. BROWSER HASH
  ------------------------------------------------------- */

  function updateHash(routeName, replace) {
    if (!ROUTER_CONFIG.useHashNavigation) return;

    const newHash = "#/" + routeName;

    if (window.location.hash === newHash) return;

    if (replace) {
      window.history.replaceState(
        { route: routeName },
        "",
        newHash
      );
    } else {
      window.history.pushState(
        { route: routeName },
        "",
        newHash
      );
    }
  }

  /* -------------------------------------------------------
     8. SCROLL MANAGEMENT
  ------------------------------------------------------- */

  function scrollToRoute() {
    if (!ROUTER_CONFIG.scrollToTop) return;

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth"
    });
  }

  /* -------------------------------------------------------
     9. NAVIGATION EVENTS
  ------------------------------------------------------- */

  function dispatchNavigationEvent(routeName) {
    document.dispatchEvent(
      new CustomEvent("grameco:navigate", {
        detail: {
          route: routeName,
          section: ROUTES[routeName].section
        }
      })
    );
  }

  /* -------------------------------------------------------
     10. NAVIGATE
  ------------------------------------------------------- */

  function navigate(routeName, options) {
    const settings = Object.assign(
      {
        replace: false,
        scroll: true,
        updateHash: true
      },
      options || {}
    );

    if (!isValidRoute(routeName)) {
      console.warn(
        "[GramEco Router] Unknown route:",
        routeName
      );

      document.dispatchEvent(
        new CustomEvent("grameco:route-error", {
          detail: {
            route: routeName,
            reason: "unknown-route"
          }
        })
      );

      return false;
    }

    const previousRoute = currentRoute;

    const displayed = showRoute(routeName);

    if (!displayed) {
      console.warn(
        "[GramEco Router] Section not found:",
        ROUTES[routeName].section
      );

      document.dispatchEvent(
        new CustomEvent("grameco:route-error", {
          detail: {
            route: routeName,
            reason: "section-not-found"
          }
        })
      );

      return false;
    }

    if (previousRoute !== routeName) {
      navigationHistory.push(previousRoute);

      if (navigationHistory.length > 50) {
        navigationHistory.shift();
      }
    }

    currentRoute = routeName;

    updateNavigation(routeName);

    if (settings.updateHash) {
      updateHash(routeName, settings.replace);
    }

    if (settings.scroll) {
      scrollToRoute();
    }

    dispatchNavigationEvent(routeName);

    return true;
  }

  /* -------------------------------------------------------
     11. BROWSER BACK/FORWARD
  ------------------------------------------------------- */

  function handlePopState() {
    const routeName = getRouteFromHash();

    navigate(routeName, {
      replace: true,
      scroll: false,
      updateHash: false
    });
  }

  /* -------------------------------------------------------
     12. NAVIGATION CLICK HANDLER
  ------------------------------------------------------- */

  function handleNavigationClick(event) {
    const link = event.target.closest(
      "[" + ROUTER_CONFIG.routeAttribute + "]"
    );

    if (!link) return;

    event.preventDefault();

    const routeName = link.getAttribute(
      ROUTER_CONFIG.routeAttribute
    );

    navigate(routeName);
  }

  /* -------------------------------------------------------
     13. DELEGATED NAVIGATION LISTENER
  ------------------------------------------------------- */

  function initializeNavigationListeners() {
    document.addEventListener(
      "click",
      handleNavigationClick
    );

    window.addEventListener(
      "popstate",
      handlePopState
    );

    window.addEventListener(
      "hashchange",
      handlePopState
    );
  }

  /* -------------------------------------------------------
     14. INITIAL ROUTE
  ------------------------------------------------------- */

  function initializeInitialRoute() {
    const routeName = getRouteFromHash();

    const success = navigate(routeName, {
      replace: true,
      scroll: false
    });

    if (!success) {
      navigate(
        ROUTER_CONFIG.defaultRoute,
        {
          replace: true,
          scroll: false
        }
      );
    }
  }

  /* -------------------------------------------------------
     15. ROUTER INITIALIZATION
  ------------------------------------------------------- */

  function init() {
    if (initialized) return;

    initializeNavigationListeners();

    initializeInitialRoute();

    initialized = true;

    console.info(
      "[GramEco Router] Navigation initialized."
    );
  }

  /* -------------------------------------------------------
     16. BACK NAVIGATION
  ------------------------------------------------------- */

  function back() {
    if (navigationHistory.length > 0) {
      const previousRoute =
        navigationHistory.pop();

      return navigate(previousRoute);
    }

    if (window.history.length > 1) {
      window.history.back();
      return true;
    }

    return navigate(
      ROUTER_CONFIG.defaultRoute
    );
  }

  /* -------------------------------------------------------
     17. PUBLIC API
  ------------------------------------------------------- */

  const Router = Object.freeze({
    init: init,

    navigate: navigate,

    back: back,

    getCurrentRoute: getCurrentRoute,

    getRoutes: function () {
      return ROUTES;
    },

    isValidRoute: isValidRoute
  });

  window.GramEcoRouter = Router;

})(window, document);
