# Hearth Calendar

A mobile-friendly personal calendar with animated monthly landscapes, customizable shift icons, notes, times and US federal holidays. Entries are saved in the browser on the current device.

## Publish for free with GitHub Pages

1. Create a GitHub repository and upload the contents of this folder, keeping the `icons` folder intact.
2. In the repository’s Settings → Pages, choose Deploy from a branch, select the branch containing these files and the root folder, then save.
3. Open the published HTTPS address on the phone. On iPhone, use Safari → Share → Add to Home Screen. On Android, use the browser menu → Install app or Add to Home screen.

Open the published site once while online and allow it to finish loading before using it offline. Service workers require HTTPS or localhost. The home-screen app has no development-signing expiry. Browser storage can be cleared by the user or operating system, and entries do not sync across devices.

## Use

Select a date to see its details. Choose Add entry or Add to this day to create a shift or note. Choose Shift icons & settings to rename icons, add shift types or hide US federal holidays. Select Edit entry in the day details to update or delete an entry. Use Save backup to download your calendar data and Restore backup to move it to another device or recover it later.

## Local preview

From this folder run `python3 -m http.server 8000` and open `http://localhost:8000`. If publishing an updated version, increment the cache name in `sw.js` so the new offline assets are installed.
