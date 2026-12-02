# External Templates

Purpose:
To simplify development work from our single paged applications by abstracting some styling, metadata, components into our CMS.
We also get rid of the need to implement seperate CI/CD pipelines and unify the language and libraries dev teams are using.

The Main branch will contain all templated components with minimal styling. Each hackathon branch will be pre-fixed with their hackathon names (e.g. cmd-f_main, cmd-f_dev).

## Getting started

<!--- Make sure to include any additional steps like setting env variables] -->

First, grab `.env` from Notion
https://www.notion.so/nwplus/Dev-15c97474537e49788938e588cad1bacf?p=2d2c848fd6d344099e50ee7bf7b6466d

Then, run the development server:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 with your browser to see the result.

## Data

The site reads its FAQs (at build time) and the application deadline (in the browser, refreshed every minute) from the nwPlus platform's public API; see `src/lib/platform-api.ts`. Dev builds read the staging API and `build:prod` reads `https://api.nwplus.io`; set `NEXT_PUBLIC_API_URL` to use another one. Organizers edit both in the platform admin. Nothing reads Firebase: it only hosts the built site.

## Deploying

Sites are hosted on Firebase Hosting and deployed by `.github/workflows/firebase_deploy.yaml`:

- Pushes to `hackcamp2026_dev` build with staging env vars and deploy to the `dev-nwplus-hackcamp2026` site on the `nwplus-ubc-dev` project.
- Pushes to `hackcamp2026_main` build with production env vars and deploy to the `nwplus-hackcamp2026` site on the `nwplus-ubc` project, which serves hackcamp.nwplus.io. Only create `hackcamp2026_main` when the site is ready to launch, since the first push replaces whatever is live there.
- Pull requests get a 10-day preview channel via `.github/workflows/firebase_hosting_pr.yaml`.

The workflow runs `firebase deploy --only hosting:<branch name>`, so the branch name, the `target` in `firebase.json`, and the key in `.firebaserc` must match exactly. To set up a new year, branch from the previous site, rename those entries for the new `_dev` and `_main` branches, and create the two hosting sites in the Firebase console before the first deploy.

## Search and sharing metadata

`src/constants/seo.ts` owns the production URL, shared description, original social image and event facts. `src/app/layout.tsx` renders the canonical and sharing metadata; the homepage renders escaped Event JSON-LD. Dates use the published January 16–17, 2027 range without inventing an arrival or closing time. This markup does not guarantee a Google rich result.

`src/app/sitemap.ts` exports a static sitemap for the single public homepage. `public/robots.txt` advertises it while retaining the profile-image crawler restriction. Keep canonical, sitemap and sharing URLs on `https://nwhacks.io/`, including preview builds; the preview hostname is not the public search destination.

After these changes reach production, a verified owner should select the `nwhacks.io` property in Google Search Console, submit `https://nwhacks.io/sitemap.xml`, run URL Inspection on the homepage and request indexing. Property ownership and actual Google indexing must be checked in Search Console; a successful build or preview does not verify them. Do not submit a PR preview URL for indexing.

## Contributing

Check out our [contribution guidelines](<!--- Link to CONTRIBUTING.md -->)
