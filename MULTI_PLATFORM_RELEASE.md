# MEA BOKO multi-platform release

## Current web/PWA target
- The existing React + Vite marketplace remains the single source application.
- GitHub Pages base path is `/COFDEE-MARKET-ETHIOPIA-/`.
- The web manifest and service worker are registered using Vite's base path.
- On Android/desktop Chrome, open the deployed site and choose **Install app** (or **Add to Home screen** on supported Android versions).

## Native app packaging (next release stage)
Use Capacitor to package this same web build for Android and iOS; do not create a second app or duplicate the marketplace code.
1. Add matching Capacitor core, CLI, Android and iOS packages and regenerate the npm lockfile with `npm install`.
2. Add a Capacitor config with app ID `com.meaboko.coffee`, app name `MEA BOKO`, and web directory `dist`.
3. Build the web app with a root asset base for native packaging, then run `npx cap add android` and `npx cap add ios`.
4. Test authentication, Supabase access, uploads, payment handoffs, deep links, keyboard behavior and push notifications on real devices.
5. Sign and publish Android through a Google Play developer account. Publish iOS through an Apple Developer account and App Store Connect; iOS signing and final submission require Apple tooling (normally a Mac/Xcode or a supported cloud build service).

## Important release notes
- PWA offline caching stores only the application shell. Marketplace data, authentication, forms and payments still require a network connection.
- Never place Supabase service-role keys, payment secrets or private credentials in the browser or mobile bundle.
- The current GitHub Pages URL is a project-site URL; a custom domain can be configured later without changing the application architecture.
