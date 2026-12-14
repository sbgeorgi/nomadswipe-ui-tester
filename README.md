# NomadSwipe UI/UX tester (temporary)

**Live:** https://sbgeorgi.github.io/nomadswipe-ui-tester/

A web build of the NomadSwipe app's real screens (Discover, Map, Trips, Profile) running on demo data, for UI/UX testing in a browser. Best viewed at phone width: open your browser's device toolbar (F12, then Ctrl+Shift+M) and pick a phone.

- **No backend, no account.** Every request is answered in the browser from built-in demo data. Nothing you do leaves the page, and a reload resets it.
- **Discover** deals an endless deck of cards that recycle; swipe right or tap the star to save, left or tap X to skip.
- **Demo data:** signed in as `alextester` (Lifetime plan), 4 trips (Lisbon & Porto, Japan, Mexico City, and a shared South America loop), 3 friends and a pending friend request. Location is fixed to Lisbon.
- **Differences from the phone app:** the map uses OpenStreetMap tiles instead of Google Maps, chat messages are empty, and native-only features (notifications, purchases, sign-in, background location) are no-ops.

This repo holds only the compiled static site. Place photos are public-domain or CC0 images; credits are in [`photos/CREDITS.json`](photos/CREDITS.json). Map data © OpenStreetMap contributors.

This is temporary and will be deleted after testing.
