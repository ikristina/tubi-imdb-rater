// Cache to avoid re-fetching the same data if the badge is wiped by React navigation/re-renders
let stateCache = {
    title: null,
    rating: null,
    imdbID: null
};



// Tubi uses hashed class names, so locate the main title's metadata row structurally:
// start at the (visually hidden) <h1>, walk up until a container holds a standalone
// year span ("2009"), and return that span's parent (the "Genre · 2009 · 1 hr 41 min" row).
// This avoids matching the "You May Also Like" list, which reuses .web-attributes.
function findMainMeta() {
    const h1 = document.querySelector("h1");
    if (!h1) return null;
    for (let node = h1.parentElement, i = 0; node && i < 6; node = node.parentElement, i++) {
        const yearSpan = [...node.querySelectorAll("span")].find(
            (s) => s.children.length === 0 && /^(19|20)\d{2}$/.test(s.textContent.trim())
        );
        if (yearSpan) return { row: yearSpan.parentElement, year: yearSpan.textContent.trim() };
    }
    return null;
}

function processDetailPage() {
    // 1. If badge exists, we are good.
    if (document.querySelector(".imdb-badge-detail")) {
        return;
    }

    let movieTitle = null;
    let isTvShow = /\/(tv-shows|series)\//.test(window.location.pathname);

    // Strategy 1: TV Show - Document Title (Most reliable for Series Name)
    // Parsing "Watch Safehaven S01:E02..." -> "Safehaven"
    if (isTvShow) {
        const titleMatch = document.title.match(/^Watch (.+?) S\d+/);
        if (titleMatch && titleMatch[1]) {
            movieTitle = titleMatch[1];
        }
    }

    // Strategy 2: Fallback to existing H1 logic (Movies or if Regex fails)
    if (!movieTitle) {
        const titleElement = document.querySelector("h1");
        if (titleElement) {
            // textContent: the h1 is sr-only; strip any badge text we may have appended earlier
            movieTitle = titleElement.textContent.replace(/⭐.*$/, "").trim();
        }
    }

    if (!movieTitle) {
        // It's normal to not find a title immediately while page is loading
        return;
    }

    // Attempt to extract Release Year
    // Look for 4 digits in the metadata line (e.g., "2015 · ...")
    // CRITICAL: Only use year for Movies. TV Shows often display episode years (e.g. 2025)
    // which don't match the Series start year (e.g. 2024), causing OMDb to fail.
    let releaseYear = null;
    if (!isTvShow) {
        const meta = findMainMeta();
        if (meta) {
            releaseYear = meta.year;
            console.log("Tubi IMDb Rater: Detected Year:", releaseYear);
        }
    }

    // Check Cache (Include Year in key if possible, but title is usually unique enough for session cache)
    if (stateCache.title === movieTitle && stateCache.rating) {
        console.log("Tubi IMDb Rater: Restoring cached rating for", movieTitle);
        createBadge(stateCache.rating, stateCache.imdbID);
        return;
    }

    console.log("Tubi IMDb Rater: Fetching rating for:", movieTitle, "Year:", releaseYear);

    // Fetch the rating
    chrome.runtime.sendMessage({ action: "fetchRating", title: movieTitle, year: releaseYear }, (response) => {
        if (chrome.runtime.lastError) {
            console.error("Tubi IMDb Rater: Error:", chrome.runtime.lastError);
            return;
        }

        if (response && (response.rating !== "N/A" || response.imdbID)) {
            // Update Cache
            stateCache = {
                title: movieTitle,
                rating: response.rating,
                imdbID: response.imdbID
            };
            createBadge(response.rating, response.imdbID);
        } else {
            console.log("Tubi IMDb Rater: No rating found.");
            // Prevent infinite retry for this title if it has no rating
            stateCache = { title: movieTitle, rating: null, imdbID: null };
        }
    });
}

function createBadge(rating, imdbID) {
    if (document.querySelector(".imdb-badge-detail")) return;

    let badge;
    if (imdbID) {
        badge = document.createElement("a");
        badge.href = `https://www.imdb.com/title/${imdbID}/`;
        badge.target = "_blank";
    } else {
        badge = document.createElement("span");
    }

    badge.className = "imdb-badge-detail";
    badge.innerHTML = `⭐ ${rating}`;
    badge.style.marginLeft = "10px";
    badge.style.fontWeight = "bold";
    badge.style.fontSize = "16px";
    badge.style.display = "inline-flex";
    badge.style.alignItems = "center";

    // Target: Meta container (Movies) or H1 (Fallback/TV)
    const meta = findMainMeta();
    // Never fall back to the h1: it is sr-only on Tubi, so the badge would be invisible.
    if (meta) {
        meta.row.appendChild(badge);
    }
}

// 2. Observer to watch for page navigation (e.g. clicking a new movie)
const observer = new MutationObserver(() => {
    processDetailPage();
});

// Start observing
observer.observe(document.body, { childList: true, subtree: true });

// Run once on load
processDetailPage();