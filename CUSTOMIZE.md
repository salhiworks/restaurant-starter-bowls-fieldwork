# Making Fieldwork Bowls yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (bases, proteins, toppings, crunch,
  sauces, swaps and extras), what is sold out, opening and ordering hours,
  closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **The bowl's plan follows the menu.** The sections drawn around the hero
  bowl, on the menu and in the builder are the option groups of your
  build-your-own item, in the order you give them in the dashboard, each with
  the rule you set ("Choose 1", "Choose up to 4"). Add, rename, reorder or
  remove a group and the plan changes with it. Keep it to the sections your
  line really builds: five reads best, two to eight all work.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. A field bowl without one is a card without a picture; a side or
  a drink without one is listed as a plain row. No empty frames.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the restaurant's name, its neighbourhood line, and the
    action colour (four choices, each checked against white text).
  - *Top of the home page:* the headline, the welcome text, "The bowl, from
    above" (a square picture of one bowl shot straight down, centred, on a
    dark green table) and "Show the plan around the bowl". Switch the plan off
    to show the picture alone.
  - *Note over the menu:* one line for news; switch it off when there is
    nothing to say.
  - *The "The line" page:* heading, introduction, the steps (up to six), the
    line picture (also on the home page) and one closing picture.
  - *The visit page:* heading, text, getting here, and the room.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The hero's green:** the right half of the home page's top, the builder's
  left side and the photo discs are `--field` in `src/styles.css`, sampled
  from the table the pictures were shot on so the two meet without a seam
  (the picture's edges also fade out). If your own picture has another
  background, set `--field` to its colour, or shoot it on dark green.
- **Which categories are plans and which are cards:** `src/content/site.ts`
  names the categories drawn as a plan (`builderCategories`: `Build your own`)
  and those shown as cards with a round picture (`cardCategories`: `Field
  bowls`); every other category is a list of rows. If you rename those
  categories in the dashboard, rename them here too.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is the Fieldwork bowl-in-plan mark on
  forest green.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  action colour comes from the dashboard; the rest is set there. Chalk and
  forest carry the page; the five section colours (oat, pine, citrus, corn,
  radish) are only for the plan and its numbers, never for text. Headings,
  names and prices are Unbounded (a wide, rounded geometric face), everything
  read at length is Source Sans 3, both self-hosted from
  `@fontsource-variable`.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The rule that the plan only draws the engine's option groups and the
  customer's picks, and never a price (`src/site/Plan.tsx`).
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
