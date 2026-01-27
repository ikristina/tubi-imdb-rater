import { API_KEY } from './config.js';



// Manual aliases for known discrepancies
const TITLE_ALIASES = {
    "Haunting at the Beacon": "The Beacon"
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "fetchRating") {
        let title = request.title.trim();
        const year = request.year;

        // Check for alias
        if (TITLE_ALIASES[title]) {
            console.log(`Tubi IMDb Rater: Alias found for "${title}" -> "${TITLE_ALIASES[title]}"`);
            title = TITLE_ALIASES[title];
        }

        // Helper to fetch from OMDb
        const fetchFromOmdb = async (searchTitle, searchYear) => {
            try {
                let url = `https://www.omdbapi.com/?t=${encodeURIComponent(searchTitle)}&apikey=${API_KEY}`;
                if (searchYear) {
                    url += `&y=${searchYear}`;
                }
                const res = await fetch(url);
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }
                return await res.json();
            } catch (e) {
                console.warn(`Tubi IMDb Rater: Fetch failed for "${searchTitle}":`, e);
                // Return a "safe" object so logic doesn't crash
                return { Response: "False", Error: "NetworkError" };
            }
        };

        // Helper: Try with year, then fallback to no year
        const trySearch = async (t, y) => {
            let data = await fetchFromOmdb(t, y);
            if (data.Response === "True") return data;

            // If failed and year was provided, try without year
            if (y) {
                console.log(`Tubi IMDb Rater: Year mismatch for "${t}". Retrying without year...`);
                const dataNoYear = await fetchFromOmdb(t, null);
                if (dataNoYear.Response === "True") return dataNoYear;
            }
            return data;
        };

        // Async function to handle the search logic
        const performSearch = async () => {
            try {
                // 1. Try Exact Title (Smart Fallback)
                let data = await trySearch(title, year);

                // 2. If not found and title contains ":", try searching for the part AFTER the colon
                if (data.Response === "False" && title.includes(":")) {
                    const parts = title.split(":");
                    if (parts.length > 1) {
                        const subtitle = parts[1].trim();
                        if (subtitle.length > 2) {
                            console.log("Tubi IMDb Rater: Retrying with subtitle:", subtitle);
                            const subData = await trySearch(subtitle, year);
                            if (subData.Response === "True") {
                                data = subData;
                            } else {
                                // 3. If subtitle failed, try the part BEFORE the colon
                                const mainTitle = parts[0].trim();
                                if (mainTitle.length > 2) {
                                    console.log("Tubi IMDb Rater: Retrying with main title:", mainTitle);
                                    const mainData = await trySearch(mainTitle, year);
                                    if (mainData.Response === "True") {
                                        data = mainData;
                                    }
                                }
                            }
                        }
                    }
                }

                sendResponse({
                    rating: data.imdbRating || "N/A",
                    imdbID: data.imdbID || null
                });

            } catch (error) {
                console.error("OMDb Fetch Error:", error);
                sendResponse({ rating: "Err", imdbID: null });
            }
        };

        performSearch();
        return true; // Keep message channel open
    }
});