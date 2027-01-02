
/* =========================================================
   GRAMECO AI 3.0
   FILE 13 / 50 — config.js
   Central Application Configuration
   ========================================================= */

(function (window) {
  "use strict";

  /* -------------------------------------------------------
     1. PROJECT INFORMATION
  ------------------------------------------------------- */

  const PROJECT = Object.freeze({
    name: "GramEco AI",
    version: "3.0",
    fullName: "GramEco AI 3.0",
    description:
      "AI-Powered Water Intelligence, Agricultural Analysis and Geospatial Simulation Platform",

    creator: "Manan Sharma",
    location: "Jobat, Madhya Pradesh, India",

    coordinates: Object.freeze({
      latitude: 22.42,
      longitude: 74.57
    }),

    defaultLanguage: "en",
    supportedLanguages: Object.freeze(["en", "hi"])
  });

  /* -------------------------------------------------------
     2. APPLICATION SETTINGS
  ------------------------------------------------------- */

  const APP = Object.freeze({
    environment: "production",

    debug: false,

    timezone: "Asia/Kolkata",

    dateFormat: "DD/MM/YYYY",

    startupPage: "intro.html",

    dashboardPage: "app.html",

    offlinePage: "offline.html",

    defaultTheme: "dark",

    enableAnimations: true,

    enableNotifications: true,

    enableOfflineMode: true,

    enableGPS: true,

    enableAnalytics: false
  });

  /* -------------------------------------------------------
     3. LANGUAGE CONFIGURATION
  ------------------------------------------------------- */

  const LANGUAGE = Object.freeze({
    storageKey: "grameco_language",

    default: "en",

    supported: Object.freeze({
      en: "English",
      hi: "हिंदी"
    }),

    fallback: "en",

    persistSelection: true
  });

  /* -------------------------------------------------------
     4. SUPABASE CONFIGURATION
  ------------------------------------------------------- */

  const SUPABASE = Object.freeze({
    enabled: true,

    url: "https://mxsprpclaygezmdmkogo.supabase.co",

    publishableKey:
      "sb_publishable_Znsk6JurRzBHpNpRwtJhew_wE4LT0yQ",

    tables: Object.freeze({
      communityVisits: "community_visits"
    }),

    rpc: Object.freeze({
      recordRoleVisit: "record_role_visit",
      getRoleVisitStats: "get_role_visit_stats"
    }),

    timeout: 15000
  });

  /* -------------------------------------------------------
     5. WEATHER CONFIGURATION
  ------------------------------------------------------- */

  const WEATHER = Object.freeze({
    provider: "open-meteo",

    baseUrl: "https://api.open-meteo.com/v1",

    forecastEndpoint: "/forecast",

    latitude: PROJECT.coordinates.latitude,

    longitude: PROJECT.coordinates.longitude,

    currentFields: Object.freeze([
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m"
    ]),

    dailyFields: Object.freeze([
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "precipitation_probability_max",
      "weather_code"
    ]),

    forecastDays: 7,

    timezone: "Asia/Kolkata",

    cacheDuration: 30 * 60 * 1000,

    enabled: true
  });

  /* -------------------------------------------------------
     6. MAP CONFIGURATION
  ------------------------------------------------------- */

  const MAP = Object.freeze({
    provider: "leaflet",

    defaultCenter: Object.freeze([
      PROJECT.coordinates.latitude,
      PROJECT.coordinates.longitude
    ]),

    defaultZoom: 11,

    minimumZoom: 4,

    maximumZoom: 19,

    enableZoom: true,

    enableDragging: true,

    enableLayerControl: true,

    enableMarkers: true,

    enableGPSMarker: true,

    enableSatelliteLayer: true,

    enableTerrainLayer: true,

    defaultLayer: "street",

    supportedLayers: Object.freeze([
      "street",
      "satellite",
      "terrain"
    ])
  });

  /* -------------------------------------------------------
     7. MAP TILE PROVIDERS
  ------------------------------------------------------- */

  const MAP_TILES = Object.freeze({
    street: {
      name: "OpenStreetMap",

      url:
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

      maxZoom: 19
    },

    satellite: {
      name: "Esri World Imagery",

      url:
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",

      attribution:
        "Tiles &copy; Esri and its imagery providers",

      maxZoom: 19
    },

    terrain: {
      name: "OpenTopoMap",

      url:
        "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",

      attribution:
        'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',

      maxZoom: 17
    }
  });

  /* -------------------------------------------------------
     8. AGRICULTURE CONFIGURATION
  ------------------------------------------------------- */

  const AGRICULTURE = Object.freeze({
    enabled: true,

    modules: Object.freeze([
      "crop-advisory",
      "crop-calendar",
      "soil-analysis",
      "soil-health",
      "pest-monitoring",
      "farm-advisory"
    ]),

    defaultUnit: "metric",

    supportedUnits: Object.freeze([
      "metric",
      "imperial"
    ]),

    advisoryMode: "informational",

    requireSoilDataForSoilAnalysis: true,

    requireFieldDataForGroundwaterAnalysis: true
  });

  /* -------------------------------------------------------
     9. WATER INTELLIGENCE CONFIGURATION
  ------------------------------------------------------- */

  const WATER = Object.freeze({
    enabled: true,

    modules: Object.freeze([
      "water-intelligence",
      "groundwater-monitoring",
      "rainfall-analysis",
      "irrigation",
      "rainwater-harvesting"
    ]),

    rainfallUnit: "mm",

    waterVolumeUnit: "litre",

    groundwaterUnit: "metre",

    useVerifiedMeasurementsOnly: true,

    labelEstimatedValues: true
  });

  /* -------------------------------------------------------
     10. GPS CONFIGURATION
  ------------------------------------------------------- */

  const GPS = Object.freeze({
    enabled: true,

    highAccuracy: true,

    timeout: 12000,

    maximumAge: 60000,

    defaultLatitude: PROJECT.coordinates.latitude,

    defaultLongitude: PROJECT.coordinates.longitude,

    requirePermission: true
  });

  /* -------------------------------------------------------
     11. STORAGE CONFIGURATION
  ------------------------------------------------------- */

  const STORAGE = Object.freeze({
    language: "grameco_language",

    theme: "grameco_theme",

    userRole: "grameco_user_role",

    lastLocation: "grameco_last_location",

    cachePrefix: "grameco_ai_",

    saveUserPreferences: true,

    clearCacheOnVersionChange: true
  });

  /* -------------------------------------------------------
     12. NOTIFICATION CONFIGURATION
  ------------------------------------------------------- */

  const NOTIFICATIONS = Object.freeze({
    enabled: true,

    requestPermissionOnUserAction: true,

    showWeatherAlerts: true,

    showWaterAlerts: true,

    showAgricultureAlerts: true,

    maximumVisibleNotifications: 5,

    autoDismissDuration: 6000
  });

  /* -------------------------------------------------------
     13. CACHE CONFIGURATION
  ------------------------------------------------------- */

  const CACHE = Object.freeze({
    enabled: true,

    applicationCacheName: "grameco-ai-static-v3",

    pageCacheName: "grameco-ai-pages-v3",

    weatherCacheDuration: 30 * 60 * 1000,

    mapCacheDuration: 24 * 60 * 60 * 1000,

    apiCacheDuration: 15 * 60 * 1000
  });

  /* -------------------------------------------------------
     14. AI CONFIGURATION
  ------------------------------------------------------- */

  const AI = Object.freeze({
    enabled: true,

    assistantName: "VAMAN AI",

    defaultMode: "informational",

    allowExternalProvider: false,

    exposeSecretKeys: false,

    requireVerifiedSources: true,

    labelGeneratedRecommendations: true
  });

  /* -------------------------------------------------------
     15. FEATURE FLAGS
  ------------------------------------------------------- */

  const FEATURES = Object.freeze({
    dashboard: true,

    weather: true,

    forecast: true,

    waterIntelligence: true,

    groundwaterMonitoring: true,

    rainfallAnalysis: true,

    irrigation: true,

    rainwaterHarvesting: true,

    agriculture: true,

    cropAdvisory: true,

    cropCalendar: true,

    soilAnalysis: true,

    soilHealth: true,

    pestMonitoring: true,

    interactiveMap: true,

    satelliteView: true,

    terrainView: true,

    gps: true,

    charts: true,

    dataExport: true,

    offlineSupport: true,

    notifications: true,

    vamanAI: true
  });

  /* -------------------------------------------------------
     16. API REQUEST SETTINGS
  ------------------------------------------------------- */

  const API = Object.freeze({
    defaultTimeout: 15000,

    retryAttempts: 2,

    retryDelay: 1000,

    requestHeaders: Object.freeze({
      Accept: "application/json"
    }),

    useSecureConnections: true
  });

  /* -------------------------------------------------------
     17. ACCESSIBILITY SETTINGS
  ------------------------------------------------------- */

  const ACCESSIBILITY = Object.freeze({
    keyboardNavigation: true,

    visibleFocus: true,

    reducedMotionSupport: true,

    highContrastSupport: true,

    screenReaderLabels: true
  });

  /* -------------------------------------------------------
     18. EXPORT CONFIGURATION
  ------------------------------------------------------- */

  const EXPORT = Object.freeze({
    enabled: true,

    formats: Object.freeze([
      "json",
      "csv"
    ]),

    defaultFormat: "json",

    includeTimestamp: true,

    filenamePrefix: "grameco-ai"
  });

  /* -------------------------------------------------------
     19. VALIDATION
  ------------------------------------------------------- */

  function validateConfiguration() {
    const errors = [];

    if (!PROJECT.name) {
      errors.push("Project name is missing.");
    }

    if (!PROJECT.coordinates.latitude ||
        !PROJECT.coordinates.longitude) {
      errors.push("Default coordinates are invalid.");
    }

    if (!LANGUAGE.supported[LANGUAGE.default]) {
      errors.push("Default language is not supported.");
    }

    if (
      SUPABASE.enabled &&
      (!SUPABASE.url || !SUPABASE.publishableKey)
    ) {
      errors.push("Supabase configuration is incomplete.");
    }

    if (!MAP_TILES[MAP.defaultLayer]) {
      errors.push("Default map layer is not configured.");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /* -------------------------------------------------------
     20. PUBLIC CONFIGURATION OBJECT
  ------------------------------------------------------- */

  const CONFIG = Object.freeze({
    PROJECT,
    APP,
    LANGUAGE,
    SUPABASE,
    WEATHER,
    MAP,
    MAP_TILES,
    AGRICULTURE,
    WATER,
    GPS,
    STORAGE,
    NOTIFICATIONS,
    CACHE,
    AI,
    FEATURES,
    API,
    ACCESSIBILITY,
    EXPORT,

    validate: validateConfiguration
  });

  /* -------------------------------------------------------
     21. GLOBAL EXPORT
  ------------------------------------------------------- */

  window.GramEcoConfig = CONFIG;

  /* -------------------------------------------------------
     22. CONFIGURATION CHECK
  ------------------------------------------------------- */

  const validation = CONFIG.validate();

  if (!validation.valid) {
    console.error(
      "[GramEco AI] Configuration errors:",
      validation.errors
    );
  } else if (APP.debug) {
    console.info(
      "[GramEco AI] Configuration loaded successfully.",
      PROJECT.version
    );
  }

})(window);
