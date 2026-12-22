# Notre monde

Pixel art map, served at the root of the site. The previous frontend stays available under `/old`.

```bash
./scripts/backend.sh   # terminal 1: local database, demo accounts leo / aurianne, password demo
npm run dev            # terminal 2: http://localhost:5180
```

- `?heure=22` and `?jour=2027-01-20` preview another moment (Paris time, development only).
- Day and night follow the real height of the sun in Montréal and in Chatou.
- The Christmas theme runs from 1 December to 14 January, see `src/world/season.ts`.
- Pictures added locally stay in `.demo-photos/`, which Git ignores: `scripts/local_storage.py` stands in for S3.
- Every drawing is code, in `src/world/art/`. Inhabitants and their lines are in `src/world/residents.ts`,
  buildings in `src/world/scenery.ts`, places in `src/world/geography.ts`.
- Personal reference photos go in `reference/`, which Git ignores: the repository is public.
