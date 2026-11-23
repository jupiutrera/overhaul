# flawed-app

Test fixture for the UI/UX auditing tool. **This app is intentionally flawed**: it breaks many rules of
`docs/reglas-ui-ux-web.md` and has several frontend code-practice problems on purpose. Do not use it as a reference.

`EXPECTED-FINDINGS.json` lists the planted problems (rule id, Spanish rule text, kind, route, file, description).
The list is the set of planted violations; incidental issues of the same family may also exist.

## Run

```bash
npm install
npm run dev      # http://localhost:5183
npm run build    # type-check + production build
```

Routes: `/`, `/projects`, `/projects/:id`, `/projects/new`, `/settings`. No backend: data is in memory and resets on reload.

Flows that work: create a project (`/projects/new`; a name that already exists fails), delete a project (detail page or
table row), toggle and save settings, add and delete tasks.
