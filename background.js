import { API_KEY } from './config.js';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "fetchRating") {
        const url = `https://www.omdbapi.com/?t=${encodeURIComponent(request.title)}&apikey=${API_KEY}`;

        fetch(url)
            .then(response => response.json())
            .then(data => sendResponse({
                rating: data.imdbRating || "N/A",
                imdbID: data.imdbID || null
            }))
            .catch(error => sendResponse({ rating: "Err", imdbID: null }));

        return true; // Keeps the message channel open for async response
    }
});