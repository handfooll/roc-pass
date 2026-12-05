# ROC study passport

A third take on the Russian Education Centre (Xiamen) landing page. Practice project, not the client's live site.

Idea: the page is a study passport. On desktop the blue cover opens as you scroll and the data page gets three ink
stamps (invitation, visa, Moscow). Each admission step gets its own stamp, and a red route line fills as you read.

- Colours come from the client's logo: blue #3878c0 and red #e02020 on warm paper. The folk flowers are from the logo too.
- System fonts only and no CDN, so it loads the same in mainland China. No libraries: CSS plus one small script.
- Phones, WeChat and reduced motion get the passport already open; stamps press once on load.
- Chinese at `/`, Russian at `/ru/`. Content and logos are read from the client draft at build time.

Build: `node _src/build.mjs` (set `ROC_REPO` if the client draft lives elsewhere, `SITE_URL` for the og:image URL).
