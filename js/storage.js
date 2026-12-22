// Read opened scroll IDs from localStorage
function getOpenIds() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

// Save opened scroll IDs to localStorage
function saveOpenIds(ids) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch (e) {
        // Ignore storage errors
    }
}