
"use strict";

/**
 * GramEco AI 3.0
 * File: 18/50
 * Name: storage-manager.js
 *
 * Purpose:
 * - Save application data
 * - Load saved data
 * - Update existing data
 * - Remove individual data
 * - Check storage availability
 * - Handle storage errors
 * - Provide testing utilities
 *
 * Storage: Browser localStorage
 * Namespace: grameco_v3_
 */

(function (global) {

    const PREFIX = "grameco_v3_";
    const VERSION = "3.0";

    const memoryStorage = new Map();

    let persistentAvailable = false;

    // --------------------------------
    // STORAGE AVAILABILITY
    // --------------------------------

    function checkStorage() {
        try {
            const testKey = PREFIX + "__test__";

            global.localStorage.setItem(testKey, "ok");
            global.localStorage.removeItem(testKey);

            persistentAvailable = true;

            return true;

        } catch (error) {

            persistentAvailable = false;

            console.warn(
                "[GramEco Storage] Persistent storage unavailable:",
                error
            );

            return false;
        }
    }

    // --------------------------------
    // KEY VALIDATION
    // --------------------------------

    function validateKey(key) {

        if (typeof key !== "string" || !key.trim()) {
            throw new TypeError(
                "Storage key must be a non-empty string."
            );
        }

        return PREFIX + key.trim();
    }

    // --------------------------------
    // SERIALIZATION
    // --------------------------------

    function serialize(value) {

        const result = JSON.stringify(value);

        if (result === undefined) {
            throw new TypeError(
                "This value cannot be stored as JSON."
            );
        }

        return result;
    }

    function deserialize(value) {

        try {
            return JSON.parse(value);

        } catch (error) {

            throw new Error(
                "Stored data is corrupted or invalid JSON."
            );
        }
    }

    // --------------------------------
    // SAVE DATA
    // --------------------------------

    function save(key, value) {

        try {

            const storageKey = validateKey(key);
            const encoded = serialize(value);

            if (persistentAvailable) {

                try {

                    global.localStorage.setItem(
                        storageKey,
                        encoded
                    );

                    return {
                        success: true,
                        persistent: true,
                        key: key,
                        message: "Data saved successfully."
                    };

                } catch (error) {

                    console.error(
                        "[GramEco Storage] Save failed:",
                        error
                    );

                    return {
                        success: false,
                        persistent: false,
                        key: key,
                        error: error.message
                    };
                }
            }

            // Temporary memory fallback.
            memoryStorage.set(storageKey, encoded);

            return {
                success: true,
                persistent: false,
                key: key,
                message: "Data saved temporarily in memory."
            };

        } catch (error) {

            return {
                success: false,
                error: error.message
            };
        }
    }

    // --------------------------------
    // LOAD DATA
    // --------------------------------

    function load(key, defaultValue = null) {

        try {

            const storageKey = validateKey(key);

            let storedValue = null;

            if (persistentAvailable) {

                storedValue =
                    global.localStorage.getItem(storageKey);

            } else {

                storedValue =
                    memoryStorage.get(storageKey) ?? null;
            }

            if (storedValue === null) {

                return {
                    success: true,
                    found: false,
                    value: defaultValue
                };
            }

            return {
                success: true,
                found: true,
                value: deserialize(storedValue)
            };

        } catch (error) {

            console.error(
                "[GramEco Storage] Load failed:",
                error
            );

            return {
                success: false,
                found: false,
                value: defaultValue,
                error: error.message
            };
        }
    }

    // --------------------------------
    // UPDATE DATA
    // --------------------------------

    function update(key, updater, defaultValue = null) {

        try {

            if (typeof updater !== "function") {
                throw new TypeError(
                    "Updater must be a function."
                );
            }

            const result = load(key, defaultValue);

            if (!result.success) {
                return result;
            }

            const updatedValue = updater(result.value);

            if (updatedValue === undefined) {
                throw new Error(
                    "Updater must return a value."
                );
            }

            return save(key, updatedValue);

        } catch (error) {

            return {
                success: false,
                error: error.message
            };
        }
    }

    // --------------------------------
    // DELETE DATA
    // --------------------------------

    function remove(key) {

        try {

            const storageKey = validateKey(key);

            let existed = false;

            if (persistentAvailable) {

                existed =
                    global.localStorage.getItem(storageKey) !== null;

                global.localStorage.removeItem(storageKey);

            } else {

                existed = memoryStorage.has(storageKey);

                memoryStorage.delete(storageKey);
            }

            return {
                success: true,
                existed: existed,
                key: key
            };

        } catch (error) {

            return {
                success: false,
                error: error.message
            };
        }
    }

    // --------------------------------
    // CHECK DATA
    // --------------------------------

    function has(key) {

        try {

            const storageKey = validateKey(key);

            if (persistentAvailable) {

                return global.localStorage.getItem(storageKey) !== null;
            }

            return memoryStorage.has(storageKey);

        } catch (error) {

            console.error(
                "[GramEco Storage] Check failed:",
                error
            );

            return false;
        }
    }

    // --------------------------------
    // GET STORAGE KEYS
    // --------------------------------

    function keys() {

        try {

            const result = [];

            if (persistentAvailable) {

                for (
                    let i = 0;
                    i < global.localStorage.length;
                    i++
                ) {

                    const key =
                        global.localStorage.key(i);

                    if (key && key.startsWith(PREFIX)) {

                        result.push(
                            key.substring(PREFIX.length)
                        );
                    }
                }

            } else {

                for (const key of memoryStorage.keys()) {

                    if (key.startsWith(PREFIX)) {

                        result.push(
                            key.substring(PREFIX.length)
                        );
                    }
                }
            }

            return result;

        } catch (error) {

            console.error(
                "[GramEco Storage] Keys failed:",
                error
            );

            return [];
        }
    }

    // --------------------------------
    // CLEAR GRAMECO DATA ONLY
    // --------------------------------

    function clear() {

        try {

            let deleted = 0;

            if (persistentAvailable) {

                const keysToDelete = [];

                for (
                    let i = 0;
                    i < global.localStorage.length;
                    i++
                ) {

                    const key =
                        global.localStorage.key(i);

                    if (key && key.startsWith(PREFIX)) {
                        keysToDelete.push(key);
                    }
                }

                keysToDelete.forEach(key => {
                    global.localStorage.removeItem(key);
                    deleted++;
                });

            } else {

                deleted = memoryStorage.size;
                memoryStorage.clear();
            }

            return {
                success: true,
                deleted: deleted,
                message: "GramEco storage cleared."
            };

        } catch (error) {

            return {
                success: false,
                error: error.message
            };
        }
    }

    // --------------------------------
    // STORAGE INFORMATION
    // --------------------------------

    function getInfo() {

        return {
            application: "GramEco AI",
            version: VERSION,
            storageType: persistentAvailable
                ? "localStorage"
                : "memory",
            persistent: persistentAvailable,
            totalKeys: keys().length
        };
    }

    // --------------------------------
    // STORAGE CHANGE EVENT
    // --------------------------------

    if (typeof global.addEventListener === "function") {

        global.addEventListener("storage", function (event) {

            if (
                event.key &&
                event.key.startsWith(PREFIX)
            ) {

                global.dispatchEvent(
                    new CustomEvent(
                        "grameco:storage-change",
                        {
                            detail: {
                                key: event.key.substring(PREFIX.length),
                                newValue: event.newValue,
                                oldValue: event.oldValue
                            }
                        }
                    )
                );
            }

        });
    }

    // --------------------------------
    // TESTING SYSTEM
    // --------------------------------

    function runTests() {

        const results = [];

        function test(name, callback) {

            try {

                const passed = callback();

                results.push({
                    name: name,
                    passed: passed === true,
                    status: passed === true
                        ? "PASS"
                        : "FAIL"
                });

            } catch (error) {

                results.push({
                    name: name,
                    passed: false,
                    status: "FAIL",
                    error: error.message
                });
            }
        }

        const testKey = "__storage_test__";

        test(
            "Save data",
            () => save(testKey, { value: 100 }).success
        );

        test(
            "Load data",
            () => load(testKey).value.value === 100
        );

        test(
            "Check existing key",
            () => has(testKey) === true
        );

        test(
            "Update data",
            () => {
                const result = update(
                    testKey,
                    data => ({
                        value: data.value + 50
                    })
                );

                return result.success &&
                    load(testKey).value.value === 150;
            }
        );

        test(
            "List storage keys",
            () => keys().includes(testKey)
        );

        test(
            "Delete data",
            () => {
                remove(testKey);

                return has(testKey) === false;
            }
        );

        test(
            "Default value",
            () => load("__missing_test__", "default").value === "default"
        );

        test(
            "Invalid key handling",
            () => save("", "test").success === false
        );

        const passed = results.filter(
            item => item.passed
        ).length;

        const failed = results.length - passed;

        const report = {
            application: "GramEco AI",
            file: "18/50",
            testCount: results.length,
            passed: passed,
            failed: failed,
            success: failed === 0,
            results: results
        };

        console.table(results);

        console.log(
            "[GramEco Storage Tests]",
            report
        );

        return report;
    }

    // --------------------------------
    // PUBLIC API
    // --------------------------------

    const StorageManager = {

        version: VERSION,

        checkStorage,

        save,
        load,
        update,
        remove,

        has,
        keys,
        clear,

        getInfo,

        runTests
    };

    // Initialize storage availability.
    checkStorage();

    // Export globally.
    global.GramEcoStorage = StorageManager;

    console.log(
        "GramEco Storage Manager v" + VERSION + " initialized."
    );

})(window);
