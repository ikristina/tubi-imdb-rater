# Tubi IMDb Rater

A Chrome extension that displays IMDb ratings on Tubi TV title pages.

![Tubi IMDb Rater Screenshot](screenshot.png)

## Features

- **Automatic Rating Fetch**: Retrieves IMDb ratings using the OMDb API.
- **Inline Display**: Shows the rating badge directly in the metadata line (next to Year and Duration) on movie detail pages.
- **Seamless Integration**: Designed to look like a native part of the Tubi TV interface.

![Screenshot](screenshot.png)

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
3.  Navigate to the `firefox/` folder inside the project.
4.  Select `manifest.json`.
5.  The extension is now active.
Also, you will need to reload the extension every time you make changes to the source files.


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

## Development

### Syncing with Firefox
The `firefox/` folder contains copies of the source files (symlinks are blocked by Firefox).
When you edit code in the root directory, run the sync script to update the Firefox extension:

```bash
./sync-firefox.sh
```

Unfortunately, Firefox does not support symlinks, so you will need to run the sync script every time you make changes to the source files.


## Files

- **`manifest.json`**: Chrome configuration (Root folder).
- **`firefox/manifest.json`**: Firefox configuration.
- `content.js`, `background.js`: Shared code (Symlinked in `firefox/`).

- `background.js`: Service worker/background script that handles API requests to OMDb.
- `styles.css`: Styles for the rating badge.
