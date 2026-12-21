# Fieldwork Bowls — Plan view

**Live demo:** https://restaurant-demo-bowls-fieldwork.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a build-your-own bowl counter, built on the Profit
Studio Restaurant & Ordering Engine. A bowl seen from directly above is a
circle cut into sections, so the site draws it that way: the home page opens
on a bowl photographed from above on a deep forest table, with its plan drawn
around it and each section named (base, protein, toppings, crunch, sauce:
the engine's own option groups, in order); the builder fills that plan section
by section as the customer chooses; tracking fills it one step at a time.
Menu, pickup and delivery, scheduled orders, checkout, live order tracking and
the restaurant's dashboard are included.

Fieldwork Bowls is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5700 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
