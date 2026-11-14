# Project Planner API contract

The front end expects one endpoint. Build your Go backend to match this.

## `POST /api/plan`

### Request

```
Content-Type: application/json
```

```json
{
  "idea": "A golf scorecard tracker where I can log rounds and see my handicap"
}
```

### Success response: `200 OK`

```json
{
  "summary": "One or two sentences describing the plan.",
  "steps": [
    { "title": "Define the scope", "description": "Write down the core features for v1..." },
    { "title": "Set up the project", "description": "Create the repo, initialise the module..." }
  ],
  "stack": {
    "languages":   ["Go"],
    "frameworks":  ["net/http"],
    "libraries":   ["pgx"],
    "environment": ["PostgreSQL", "Docker"]
  }
}
```

- `summary` is optional. The UI hides it if it's empty.
- `steps` are shown in the order you send them.
- `stack` keys are all optional. Empty arrays are skipped. Any extra key you add (e.g. `"hosting"`) still shows up, using the key as its heading.

### Error response: any non-2xx status

```json
{ "error": "Idea must not be empty" }
```

The UI shows the `error` string to the user.

## Notes

- The UI uses relative paths, so the simplest setup is for your Go server to serve the `web/` folder **and** handle `/api/plan` on the same port. That way there are no CORS issues.
- Open `index.html?mock` to test the UI with fake data before the backend exists.
