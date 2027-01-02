
/* =========================================================
   GRAMECO AI 3.0
   FILE 17 / 50 — data-manager.js
   Data Validation, Normalization & Safe Parsing
   ========================================================= */

(function (window) {
  "use strict";

  const CONFIG = window.GramEcoConfig || {};

  const LIMITS = Object.freeze({
    text: 2000,
    array: 5000,
    temperatureMin: -90,
    temperatureMax: 65,
    humidityMin: 0,
    humidityMax: 100,
    latitudeMin: -90,
    latitudeMax: 90,
    longitudeMin: -180,
    longitudeMax: 180,
    soilPHMin: 0,
    soilPHMax: 14
  });

  let initialized = false;

  /* ---------------------------------------------------------
     BASIC HELPERS
     --------------------------------------------------------- */

  function isPlainObject(value) {
    if (value === null || typeof value !== "object") {
      return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return (
      prototype === Object.prototype ||
      prototype === null
    );
  }

  function deepClone(value) {
    if (
      value === undefined ||
      value === null ||
      typeof value !== "object"
    ) {
      return value;
    }

    try {
      return JSON.parse(JSON.stringify(value));
    } catch (error) {
      return null;
    }
  }

  function toFiniteNumber(value) {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function sanitizeText(value, maxLength = LIMITS.text) {
    if (typeof value !== "string") {
      return "";
    }

    return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .trim()
      .slice(0, maxLength);
  }

  function normalizeDate(value) {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date.toISOString();
  }

  function normalizeArray(value, maxLength = LIMITS.array) {
    if (!Array.isArray(value)) {
      return [];
    }

    return value.slice(0, maxLength);
  }

  function parseJSON(input, fallback = null) {
    if (typeof input !== "string") {
      return fallback;
    }

    try {
      const parsed = JSON.parse(input);

      if (
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed) &&
        !isPlainObject(parsed)
      ) {
        return fallback;
      }

      return parsed;
    } catch (error) {
      return fallback;
    }
  }

  function createResult(valid, data, errors = []) {
    return {
      valid: Boolean(valid),
      data: data === undefined ? null : data,
      errors: errors
    };
  }

  function checkRange(value, minimum, maximum) {
    return (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= minimum &&
      value <= maximum
    );
  }

  /* ---------------------------------------------------------
     LOCATION VALIDATION
     --------------------------------------------------------- */

  function validateCoordinates(latitude, longitude) {
    const lat = toFiniteNumber(latitude);
    const lon = toFiniteNumber(longitude);

    const errors = [];

    if (
      lat === null ||
      !checkRange(
        lat,
        LIMITS.latitudeMin,
        LIMITS.latitudeMax
      )
    ) {
      errors.push("INVALID_LATITUDE");
    }

    if (
      lon === null ||
      !checkRange(
        lon,
        LIMITS.longitudeMin,
        LIMITS.longitudeMax
      )
    ) {
      errors.push("INVALID_LONGITUDE");
    }

    if (errors.length) {
      return createResult(false, null, errors);
    }

    return createResult(true, {
      latitude: lat,
      longitude: lon
    });
  }

  /* ---------------------------------------------------------
     SOURCE METADATA
     --------------------------------------------------------- */

  function normalizeMetadata(input) {
    const metadata = isPlainObject(input)
      ? input
      : {};

    return {
      source: sanitizeText(
        metadata.source || "unknown",
        120
      ),

      fetchedAt: normalizeDate(metadata.fetchedAt),

      isDemo: metadata.isDemo === true,

      isEstimated: metadata.isEstimated === true,

      verified: metadata.verified === true
    };
  }

  /* ---------------------------------------------------------
     WEATHER DATA
     --------------------------------------------------------- */

  function normalizeWeather(input) {
    if (!isPlainObject(input)) {
      return null;
    }

    const temperature = toFiniteNumber(
      input.temperature
    );

    const humidity = toFiniteNumber(
      input.humidity
    );

    const precipitation = toFiniteNumber(
      input.precipitation
    );

    const windSpeed = toFiniteNumber(
      input.windSpeed
    );

    const pressure = toFiniteNumber(
      input.pressure
    );

    return {
      temperature:
        temperature !== null &&
        checkRange(
          temperature,
          LIMITS.temperatureMin,
          LIMITS.temperatureMax
        )
          ? temperature
          : null,

      humidity:
        humidity !== null &&
        checkRange(
          humidity,
          LIMITS.humidityMin,
          LIMITS.humidityMax
        )
          ? humidity
          : null,

      precipitation:
        precipitation !== null && precipitation >= 0
          ? precipitation
          : null,

      windSpeed:
        windSpeed !== null && windSpeed >= 0
          ? windSpeed
          : null,

      pressure:
        pressure !== null && pressure > 0
          ? pressure
          : null,

      condition: sanitizeText(
        input.condition || "",
        100
      ),

      timestamp: normalizeDate(input.timestamp),

      metadata: normalizeMetadata(input.metadata)
    };
  }

  function validateWeather(input) {
    if (!isPlainObject(input)) {
      return createResult(false, null, [
        "WEATHER_OBJECT_REQUIRED"
      ]);
    }

    const data = normalizeWeather(input);

    const errors = [];

    if (data.temperature === null) {
      errors.push("INVALID_TEMPERATURE");
    }

    if (data.humidity === null) {
      errors.push("INVALID_HUMIDITY");
    }

    return createResult(
      errors.length === 0,
      data,
      errors
    );
  }

  /* ---------------------------------------------------------
     WEATHER FORECAST
     --------------------------------------------------------- */

  function normalizeForecast(input) {
    const records = normalizeArray(input);

    return records
      .filter(isPlainObject)
      .map(function (item) {
        const temperatureMax = toFiniteNumber(
          item.temperatureMax
        );

        const temperatureMin = toFiniteNumber(
          item.temperatureMin
        );

        const rainfall = toFiniteNumber(
          item.rainfall
        );

        return {
          date: normalizeDate(item.date),

          temperatureMax:
            temperatureMax !== null &&
            checkRange(
              temperatureMax,
              LIMITS.temperatureMin,
              LIMITS.temperatureMax
            )
              ? temperatureMax
              : null,

          temperatureMin:
            temperatureMin !== null &&
            checkRange(
              temperatureMin,
              LIMITS.temperatureMin,
              LIMITS.temperatureMax
            )
              ? temperatureMin
              : null,

          rainfall:
            rainfall !== null && rainfall >= 0
              ? rainfall
              : null,

          condition: sanitizeText(
            item.condition || "",
            100
          )
        };
      });
  }

  /* ---------------------------------------------------------
     SOIL SAMPLE
     --------------------------------------------------------- */

  function validateSoilSample(input) {
    if (!isPlainObject(input)) {
      return createResult(false, null, [
        "SOIL_OBJECT_REQUIRED"
      ]);
    }

    const ph = toFiniteNumber(input.ph);

    const moisture = toFiniteNumber(
      input.moisture
    );

    const organicMatter = toFiniteNumber(
      input.organicMatter
    );

    const errors = [];

    if (
      ph !== null &&
      !checkRange(
        ph,
        LIMITS.soilPHMin,
        LIMITS.soilPHMax
      )
    ) {
      errors.push("INVALID_SOIL_PH");
    }

    if (
      moisture !== null &&
      !checkRange(moisture, 0, 100)
    ) {
      errors.push("INVALID_SOIL_MOISTURE");
    }

    if (
      organicMatter !== null &&
      organicMatter < 0
    ) {
      errors.push("INVALID_ORGANIC_MATTER");
    }

    const coordinates =
      input.latitude !== undefined ||
      input.longitude !== undefined
        ? validateCoordinates(
            input.latitude,
            input.longitude
          )
        : null;

    if (coordinates && !coordinates.valid) {
      errors.push("INVALID_SOIL_COORDINATES");
    }

    const data = {
      id: sanitizeText(input.id || "", 100),

      ph:
        ph !== null &&
        checkRange(ph, 0, 14)
          ? ph
          : null,

      moisture:
        moisture !== null &&
        checkRange(moisture, 0, 100)
          ? moisture
          : null,

      organicMatter:
        organicMatter !== null &&
        organicMatter >= 0
          ? organicMatter
          : null,

      sampleDate: normalizeDate(input.sampleDate),

      location: coordinates && coordinates.valid
        ? coordinates.data
        : null,

      notes: sanitizeText(input.notes || "", 500),

      metadata: normalizeMetadata(input.metadata)
    };

    return createResult(
      errors.length === 0,
      data,
      errors
    );
  }

  /* ---------------------------------------------------------
     GROUNDWATER RECORD
     --------------------------------------------------------- */

  function validateGroundwaterRecord(input) {
    if (!isPlainObject(input)) {
      return createResult(false, null, [
        "GROUNDWATER_OBJECT_REQUIRED"
      ]);
    }

    const depth = toFiniteNumber(input.depth);

    const errors = [];

    if (depth === null || depth < 0) {
      errors.push("INVALID_GROUNDWATER_DEPTH");
    }

    const coordinates =
      input.latitude !== undefined ||
      input.longitude !== undefined
        ? validateCoordinates(
            input.latitude,
            input.longitude
          )
        : null;

    if (coordinates && !coordinates.valid) {
      errors.push("INVALID_GROUNDWATER_COORDINATES");
    }

    const data = {
      depth: depth !== null && depth >= 0
        ? depth
        : null,

      unit: sanitizeText(
        input.unit || "unknown",
        30
      ),

      recordedAt: normalizeDate(input.recordedAt),

      location: coordinates && coordinates.valid
        ? coordinates.data
        : null,

      metadata: normalizeMetadata(input.metadata)
    };

    return createResult(
      errors.length === 0,
      data,
      errors
    );
  }

  /* ---------------------------------------------------------
     RAINFALL RECORD
     --------------------------------------------------------- */

  function validateRainfallRecord(input) {
    if (!isPlainObject(input)) {
      return createResult(false, null, [
        "RAINFALL_OBJECT_REQUIRED"
      ]);
    }

    const rainfall = toFiniteNumber(input.rainfall);

    const errors = [];

    if (rainfall === null || rainfall < 0) {
      errors.push("INVALID_RAINFALL_VALUE");
    }

    const data = {
      rainfall:
        rainfall !== null && rainfall >= 0
          ? rainfall
          : null,

      unit: sanitizeText(
        input.unit || "unknown",
        30
      ),

      date: normalizeDate(input.date),

      location: sanitizeText(
        input.location || "",
        200
      ),

      metadata: normalizeMetadata(input.metadata)
    };

    return createResult(
      errors.length === 0,
      data,
      errors
    );
  }

  /* ---------------------------------------------------------
     CROP RECORD
     --------------------------------------------------------- */

  function validateCropRecord(input) {
    if (!isPlainObject(input)) {
      return createResult(false, null, [
        "CROP_OBJECT_REQUIRED"
      ]);
    }

    const area = toFiniteNumber(input.area);

    const errors = [];

    if (area !== null && area < 0) {
      errors.push("INVALID_CROP_AREA");
    }

    const data = {
      id: sanitizeText(input.id || "", 100),

      name: sanitizeText(input.name || "", 150),

      variety: sanitizeText(
        input.variety || "",
        150
      ),

      season: sanitizeText(
        input.season || "",
        80
      ),

      area:
        area !== null && area >= 0
          ? area
          : null,

      areaUnit: sanitizeText(
        input.areaUnit || "unknown",
        30
      ),

      sowingDate: normalizeDate(input.sowingDate),

      harvestDate: normalizeDate(input.harvestDate),

      metadata: normalizeMetadata(input.metadata)
    };

    if (!data.name) {
      errors.push("CROP_NAME_REQUIRED");
    }

    return createResult(
      errors.length === 0,
      data,
      errors
    );
  }

  /* ---------------------------------------------------------
     GENERIC VALIDATION
     --------------------------------------------------------- */

  function validate(type, input) {
    const validators = {
      coordinates: validateCoordinates,
      weather: validateWeather,
      soil: validateSoilSample,
      groundwater: validateGroundwaterRecord,
      rainfall: validateRainfallRecord,
      crop: validateCropRecord
    };

    const validator = validators[type];

    if (typeof validator !== "function") {
      return createResult(false, null, [
        "UNKNOWN_VALIDATION_TYPE"
      ]);
    }

    if (type === "coordinates") {
      if (!isPlainObject(input)) {
        return createResult(false, null, [
          "COORDINATES_OBJECT_REQUIRED"
        ]);
      }

      return validator(
        input.latitude,
        input.longitude
      );
    }

    return validator(input);
  }

  /* ---------------------------------------------------------
     PENDING DATA SYNC
     --------------------------------------------------------- */

  async function syncPendingData() {
    /*
      Actual synchronization will be connected when
      a verified sync queue and API workflow exist.

      This method intentionally does not claim that
      pending data has been uploaded.
    */

    return false;
  }

  /* ---------------------------------------------------------
     INITIALIZATION
     --------------------------------------------------------- */

  function init() {
    if (initialized) {
      return true;
    }

    initialized = true;

    if (
      window.GramEcoState &&
      typeof window.GramEcoState.setState === "function"
    ) {
      window.GramEcoState.setState(
        "app.dataManagerReady",
        true
      );
    }

    return true;
  }

  /* ---------------------------------------------------------
     PUBLIC API
     --------------------------------------------------------- */

  window.GramEcoData = Object.freeze({
    init: init,

    isPlainObject: isPlainObject,
    deepClone: deepClone,

    sanitizeText: sanitizeText,
    toFiniteNumber: toFiniteNumber,
    clamp: clamp,

    normalizeDate: normalizeDate,
    normalizeArray: normalizeArray,
    parseJSON: parseJSON,

    validateCoordinates: validateCoordinates,

    normalizeMetadata: normalizeMetadata,

    normalizeWeather: normalizeWeather,
    validateWeather: validateWeather,

    normalizeForecast: normalizeForecast,

    validateSoilSample: validateSoilSample,
    validateGroundwaterRecord: validateGroundwaterRecord,
    validateRainfallRecord: validateRainfallRecord,
    validateCropRecord: validateCropRecord,

    validate: validate,

    syncPendingData: syncPendingData,

    getLimits: function () {
      return deepClone(LIMITS);
    },

    getStatus: function () {
      return {
        initialized: initialized,
        version: CONFIG.PROJECT
          ? CONFIG.PROJECT.version || "3.0"
          : "3.0"
      };
    }
  });

})(window);
