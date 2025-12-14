// Cache to avoid re-fetching the same data if the badge is wiped by React navigation/re-renders
let stateCache = {
    title: null,
    rating: null,
    imdbID: null
};

function processDetailPage() {
    // 1. If badge exists, we are good.
    if (document.querySelector(".imdb-badge-detail")) {
        return;
    }

    let movieTitle = null;
    let isTvShow = window.location.href.includes("/tv-shows/");

    // Strategy 1: TV Show - Document Title (Most reliable for Series Name)
    // Parsing "Watch Safehaven S01:E02..." -> "Safehaven"
    if (isTvShow) {
        const titleMatch = document.title.match(/^Watch (.+?) S\d+/);
        if (titleMatch && titleMatch[1]) {
            movieTitle = titleMatch[1];
        }
    }

    // Strategy 2: Fallback to H1 (Movies or if Regex fails)
    if (!movieTitle) {
        const titleElement = document.querySelector("h1.c1jX9") || document.querySelector("h1");
        if (titleElement) {
            movieTitle = titleElement.innerText.trim();
        }
    }

    if (!movieTitle) {
        // It's normal to not find a title immediately while page is loading
        return;
    }

    // Check Cache
    if (stateCache.title === movieTitle && stateCache.rating) {
        console.log("Tubi IMDb Rater: Restoring cached rating for", movieTitle);
        createBadge(stateCache.rating, stateCache.imdbID);
        return;
    }

    console.log("Tubi IMDb Rater: Fetching rating for:", movieTitle);

    // Fetch the rating
    chrome.runtime.sendMessage({ action: "fetchRating", title: movieTitle }, (response) => {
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
    const metaContainer = document.querySelector(".web-attributes") || document.querySelector("h1");

    if (metaContainer) {
        metaContainer.appendChild(badge);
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