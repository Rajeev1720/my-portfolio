# Rajeev Raj Neeli • Portfolio

A static React site built with Vite, Tailwind CSS, Lucide and locally bundled fonts. The background uses Three.js light trails with a Canvas fallback that respond to project selection with a pause control and reduced-motion support. No backend, credentials or third-party runtime services are needed.

## Local development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open http://localhost:5173/my-portfolio/ or the URL Vite prints if that port is busy.

## Check a release

```sh
npm run lint
npm run build
npm test
npm run preview
```

Tests use Playwright Core with Chromium at /usr/bin/chromium. Set CHROMIUM_PATH to your local Chrome or Chromium executable if needed. The tests serve dist, exercise navigation and project disclosures, check overflow and HTTP errors, and run axe at three viewport sizes. Preview the build at http://localhost:4173/my-portfolio/.

## Content

Edit src/data.js for client history, skills and project details. Edit src/main.jsx for the introduction, education and contact links. Keep personal documents outside the public repository. If renaming the repository, update the base in vite.config.js and the URLs here and in package.json.

## Publish after review

1. Review the design locally and merge the approved pull request into main.
2. As a repository administrator, open Settings → Pages → Build and deployment. Choose GitHub Actions as the source.
3. Open Actions → Publish portfolio → Run workflow. Select main and run it. Repository write access is required. Approve the github-pages deployment if environment protection requires it.
4. Wait for the publish job to succeed and open https://rajeev1720.github.io/my-portfolio/. Check the navigation, contact links and project cards on a phone and desktop.

Run the workflow manually for each release. Pushing or merging alone does not trigger deployment.
