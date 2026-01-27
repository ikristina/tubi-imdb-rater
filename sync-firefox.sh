#!/bin/bash

# Copy shared source files to the firefox folder
cp background.js firefox/background.js
cp content.js firefox/content.js
cp styles.css firefox/styles.css
cp config.js firefox/config.js

echo "✅ Synced files to firefox/ directory."
