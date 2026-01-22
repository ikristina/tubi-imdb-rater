# Tubi IMDb Rater

A Chrome extension that displays IMDb ratings on Tubi TV title pages.

## Features

- **Automatic Rating Fetch**: Retrieves IMDb ratings using the OMDb API.
- **Inline Display**: Shows the rating badge directly in the metadata line (next to Year and Duration) on movie detail pages.
- **Seamless Integration**: Designed to look like a native part of the Tubi TV interface.

## Installation

### Chrome

1.  **Clone the Repository**:
    ```bash
    git clone <repository-url>
    ```
2.  **Load into Chrome**:
    - Open Chrome and navigate to `chrome://extensions`.
    - Enable **Developer mode** in the top right corner.
    - Click **Load unpacked**.
    - Select the directory where you cloned/downloaded this project.

### Firefox

1.  Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
2.  Click **Load Temporary Add-on...**.
3.  Select the `manifest.json` file from the project directory.
4.  The extension is now active. Note that temporary add-ons are removed when you restart Firefox.

## Usage

1.  Navigate to any movie detail page on [Tubi TV](https://tubitv.com).
2.  The IMDb rating will appear as a yellow badge in the movie's metadata section.

## Configuration

The extension uses the OMDb API to fetch ratings. You must provide your own API key.

1.  Get a free API key from [OMDb API](https://www.omdbapi.com/).
2.  Create a file named `config.js` in the project root.
3.  Add the following line to `config.js`, replacing `YOUR_API_KEY` with your actual key:

    ```javascript
    export const API_KEY = "YOUR_API_KEY";
    ```

> [!IMPORTANT]
> `config.js` is ignored by git to keep your API key secure. Do not commit this file.

## Files

- `manifest.json`: Extension configuration.
- `content.js`: Script that runs on Tubi TV pages to inject the rating badge.
- `background.js`: Service worker that handles API requests to OMDb.
- `styles.css`: Styles for the rating badge.
