
/**
 * GramEco AI 3.0
 * File: js/core/language-manager.js
 * Purpose: Global Hindi / English language management
 */

(function (window, document) {
    "use strict";

    const STORAGE_KEY = "grameco_language";
    const SUPPORTED_LANGUAGES = ["en", "hi"];
    const DEFAULT_LANGUAGE = "en";

    let currentLanguage = DEFAULT_LANGUAGE;

    /**
     * Validate language code.
     */
    function isValidLanguage(language) {
        return SUPPORTED_LANGUAGES.includes(
            String(language || "").toLowerCase()
        );
    }

    /**
     * Read saved language.
     * Supports both GramEcoStorage and legacy localStorage.
     */
    function readSavedLanguage() {
        try {
            if (
                window.GramEcoStorage &&
                typeof window.GramEcoStorage.load === "function"
            ) {
                const result =
                    window.GramEcoStorage.load("language");

                if (
                    result &&
                    result.success &&
                    isValidLanguage(result.data)
                ) {
                    return result.data;
                }
            }
        } catch (error) {
            console.warn(
                "GramEco: Storage manager read failed.",
                error
            );
        }

        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (isValidLanguage(saved)) {
                return saved.toLowerCase();
            }
        } catch (error) {
            console.warn(
                "GramEco: Browser storage unavailable.",
                error
            );
        }

        return DEFAULT_LANGUAGE;
    }

    /**
     * Save language preference.
     */
    function saveLanguage(language) {
        let saved = false;

        try {
            if (
                window.GramEcoStorage &&
                typeof window.GramEcoStorage.save === "function"
            ) {
                const result =
                    window.GramEcoStorage.save(
                        "language",
                        language
                    );

                saved = !!(result && result.success);
            }
        } catch (error) {
            console.warn(
                "GramEco: Storage manager save failed.",
                error
            );
        }

        // Maintain compatibility with existing project pages.
        try {
            localStorage.setItem(STORAGE_KEY, language);
            saved = true;
        } catch (error) {
            console.warn(
                "GramEco: Could not save language preference.",
                error
            );
        }

        return saved;
    }

    /**
     * Update document language.
     */
    function applyToDocument() {
        document.documentElement.lang = currentLanguage;

        document.documentElement.setAttribute(
            "data-language",
            currentLanguage
        );

        document.documentElement.setAttribute(
            "dir",
            "ltr"
        );
    }

    /**
     * Notify application modules.
     */
    function dispatchLanguageChange() {
        const event = new CustomEvent(
            "grameco:languageChanged",
            {
                detail: {
                    language: currentLanguage,
                    previousLanguage: null
                }
            }
        );

        window.dispatchEvent(event);
    }

    /**
     * Initialize language manager.
     */
    function init() {
        currentLanguage = readSavedLanguage();

        applyToDocument();

        dispatchLanguageChange();

        console.info(
            "GramEco Language Manager initialized:",
            currentLanguage
        );

        return currentLanguage;
    }

    /**
     * Change application language.
     */
    function setLanguage(language) {
        const nextLanguage =
            String(language || "").toLowerCase();

        if (!isValidLanguage(nextLanguage)) {
            console.warn(
                "GramEco: Unsupported language:",
                language
            );

            return {
                success: false,
                language: currentLanguage,
                message: "Unsupported language."
            };
        }

        if (nextLanguage === currentLanguage) {
            return {
                success: true,
                language: currentLanguage,
                changed: false
            };
        }

        const previousLanguage = currentLanguage;

        currentLanguage = nextLanguage;

        saveLanguage(currentLanguage);
        applyToDocument();

        window.dispatchEvent(
            new CustomEvent("grameco:languageChanged", {
                detail: {
                    language: currentLanguage,
                    previousLanguage: previousLanguage
                }
            })
        );

        return {
            success: true,
            language: currentLanguage,
            previousLanguage: previousLanguage,
            changed: true
        };
    }

    /**
     * Get current language.
     */
    function getLanguage() {
        return currentLanguage;
    }

    /**
     * Toggle Hindi / English.
     */
    function toggleLanguage() {
        const nextLanguage =
            currentLanguage === "en" ? "hi" : "en";

        return setLanguage(nextLanguage);
    }

    /**
     * Check whether Hindi is active.
     */
    function isHindi() {
        return currentLanguage === "hi";
    }

    /**
     * Check whether English is active.
     */
    function isEnglish() {
        return currentLanguage === "en";
    }

    /**
     * Get translated text.
     *
     * Expected translation structure:
     * GramEcoTranslations = {
     *   en: { welcome: "Welcome" },
     *   hi: { welcome: "स्वागत है" }
     * };
     */
    function t(key, fallback) {
        const translations = window.GramEcoTranslations;

        if (!translations || typeof translations !== "object") {
            return fallback !== undefined ? fallback : key;
        }

        const languagePack = translations[currentLanguage];

        if (
            languagePack &&
            Object.prototype.hasOwnProperty.call(
                languagePack,
                key
            )
        ) {
            return languagePack[key];
        }

        // Fall back to English if a Hindi translation is missing.
        const englishPack = translations.en;

        if (
            englishPack &&
            Object.prototype.hasOwnProperty.call(
                englishPack,
                key
            )
        ) {
            return englishPack[key];
        }

        return fallback !== undefined ? fallback : key;
    }

    /**
     * Subscribe to language changes.
     */
    function onChange(callback) {
        if (typeof callback !== "function") {
            return function () {};
        }

        window.addEventListener(
            "grameco:languageChanged",
            callback
        );

        return function unsubscribe() {
            window.removeEventListener(
                "grameco:languageChanged",
                callback
            );
        };
    }

    /**
     * Public API.
     */
    window.GramEcoLanguage = {
        init,
        setLanguage,
        getLanguage,
        toggleLanguage,
        isHindi,
        isEnglish,
        isValidLanguage,
        t,
        onChange,
        supportedLanguages: [...SUPPORTED_LANGUAGES]
    };

    // Initialize when the document is ready.
    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );
    } else {
        init();
    }

})(window, document);
