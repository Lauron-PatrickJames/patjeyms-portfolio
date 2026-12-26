# patjeyms.dev

My portfolio: one plain page, plus a write-up for each bigger project. HTML and CSS built with Vite, and a little TypeScript for enlarging screenshots.

**Live: [patjeyms.dev](https://patjeyms.dev)**. Every push to `main` deploys on Vercel.

```bash
npm install
npm run dev      # local server
npm run build    # type-check and build into dist/
```

| Path | What |
|---|---|
| `index.html` | Home page |
| `projects/` | Project write-ups (add each new page to `vite.config.ts`) |
| `src/style.css` | Shared styles; colours and fonts are at the top |
| `src/case-study.css` | Extra styles for project pages |
| `public/resume.pdf` | Résumé, without my phone number |
