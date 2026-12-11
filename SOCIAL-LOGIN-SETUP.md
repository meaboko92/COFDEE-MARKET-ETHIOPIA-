# MEA BOKO Coffee — Social sign-in setup

The website now presents Google, Facebook, Apple and X sign-in buttons using Supabase Auth OAuth. Each provider can create a new account on first successful sign-in and sign in returning users.

## Required one-time Supabase configuration

1. Open Authentication → Sign In / Providers in the Supabase dashboard.
2. Enable Google, Facebook, Apple and Twitter (X) only for providers for which MEA BOKO has valid OAuth client credentials.
3. Enter each provider's client ID and client secret in its provider settings. Keep secrets in Supabase; never put them in Vite environment variables or browser code.
4. Under Authentication → URL Configuration, set the Site URL to the production site and add these allowed redirect URLs:
   - https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/
   - https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/*

## Notes

- Supabase OAuth callback URL shown in the provider configuration must also be registered in each provider's developer console.
- OAuth buttons will show a provider configuration error until that provider is enabled and its credentials are saved.
- Email/password sign-up remains available.
- Public marketplace AI is available to guest visitors. Account-specific actions still require sign-in.
- The AI assistant must never request passwords, payment details or identity documents.
