# flawed-landing

Test fixture for the UI/UX auditing tool. **This landing page is intentionally flawed**: it is the archetypal
templated SaaS landing and breaks many rules of `docs/reglas-ui-ux-web.md` on purpose. Do not use it as a reference.

`EXPECTED-FINDINGS.json` lists the planted problems. Entries with `"rule_id": "LANDING"` are landing-specific flaws
that have no rule in the rulebook.

## Run

```bash
npm install
npm run dev      # http://localhost:5184
npm run build
```

Vanilla Vite: `index.html`, `style.css`, `main.js`.
