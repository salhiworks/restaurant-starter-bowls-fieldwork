# Fieldwork Bowls — "Plan view"

Design plan for the starter (Batch 01, row 5). Written before the build and
kept as the reference for later changes.

## Subject, audience, the page's one job

Fieldwork is a fictional bowl counter on Junction Row in Boulder, Colorado:
one long line of pans, a base at one end and the sauces at the other. Most
people order the same way every time, section by section: a base, a protein,
a few toppings, something crunchy, a sauce. Its customers order lunch from a
desk or a phone between meetings and classes, and pick dinner up on the way
home. The site's one job: get a bowl built and ordered without reading a
menu board twice.

## Signature: the plan view

A bowl seen from directly above is a circle cut into sections, like a field
seen from a plane. The site draws every bowl that way: **a ring of sections,
one per option group of the dish, in the order the line builds it**, filled
in as the customer chooses. It is drawn only from the engine's own data: the
item's option groups, their order, their rules (the engine's words, "Choose 1",
"Choose up to 4") and the options the customer picked. It never draws a price
and never decides what may be added: the engine's selection controller does.

- **Home, top:** the photograph of a finished bowl from above, set in a deep
  forest field, with the plan ring drawn around it: one coloured arc per
  section of the build-your-own bowl, each named beside it with its rule.
  "Build your bowl" opens the builder straight away. The owner can switch the
  ring off when their own photograph is framed differently.
- **Menu:** the build-your-own bowl is not a tile. It is a plan card: the
  empty ring on the left, its five sections as columns of choices on the
  right (names only; the prices are the engine's, shown in the builder).
- **The builder (item sheet):** the ring is live. Each section starts as a
  dashed outline with its number; choosing fills it, split into one slice per
  choice, and the legend beside it names what is in each section. On a phone
  the ring sits small at the top of the sheet and stays in view.
- **Tracking:** the same ring, one section per step of the order, filled as
  the kitchen moves it along.

Numbers on the ring mean one thing: the order the line builds a bowl (and, on
tracking, the order of the steps). Nothing else is numbered.

## Palette

| Name | Hex | Use |
|---|---|---|
| Chalk | `#F4F5F0` | the page: a cool, faintly green chalk white (not cream) |
| Field white | `#FFFFFF` | sheets, drawers, cards, forms |
| Forest | `#143628` | text, the ring's outlines, the hero field, the dark band, the footer |
| Forest 2 | `#4A5D53` | secondary text (≥ 6:1 on chalk) |
| Citrus | `#F2661C` | a section colour (toppings), the current tracking step; never small text |
| Radish | `#C42367` | a section colour (sauce); sold-out marks |
| Oat | `#E6D9B8` | a section colour (base) |
| Pine | `#2F6B4C` | a section colour (protein) |
| Corn | `#EFB52E` | a section colour (crunch) |
| Action | `#17402F` | what a customer presses (owner's colour; white on it ≥ 11:1) |

The five section colours go round the ring in group order and repeat past
five. They are fills, never text. Chalk + forest carry the page; the colour
lives in the ring and the food.

## Type

- **Display:** Unbounded (variable, OFL), 500–700: headlines, section and dish
  names, prices in the plan card. A wide, rounded geometric face: the shape of
  a bowl's rim in its round counters. Sentence case, tight tracking, used
  sparingly.
- **Body:** Source Sans 3 (variable, OFL, with italics): everything read at
  length, forms, prices in lists (tabular figures).
- **Labels:** Unbounded 600 at 11–12 px, uppercase, tracked +0.08 em: section
  rules, eyebrows, the tracking steps. No third family.

Distinct from the published four (Archivo/Bodoni Moda, Azeret
Mono/Commissioner, Marcellus/Instrument Sans, Big Shoulders/Public Sans) and
the batch so far (Lowtide: Bricolage Grotesque/Hanken Grotesk; Kaisen:
Shippori Mincho/Geist; Lumbre: Shrikhand/Schibsted Grotesk).

## Photography

One direction for every dish: shot from directly overhead, one wide shallow
chalk-white stoneware bowl (or a plate, a glass) centred on a **matte deep
forest-green surface**, in hard, crisp high-altitude sun from the upper left
with one short sharp shadow. The food is arranged in wedges, as the line
builds it. The hero's field colour is sampled from the photograph so the two
meet without a seam. Menu pictures are shown as circles: the bowl in a disc
of green. The line (pans from above) and the room are the only other
pictures, in the same hard light.

## Layout

```
HOME, desktop
┌─────────────────────────────────────────────────────────────────────┐
│ ◔ Fieldwork Bowls  Junction Row · Boulder   Menu The line Visit Track [Order]│
├──────────────────────────────┬──────────────────────────────────────┤
│ ● Taking orders · ~10 min    │  forest field ┌───── ring ─────┐      │
│ Built from                   │   1 Base      │   ( photo of   │ 2 Protein│
│ the bottom up.               │   Choose 1    │    the bowl )  │ Choose 1 │
│ intro                        │   5 Sauce     │                │ 3 Toppings│
│ [Build your bowl] See menu   │               └── 4 Crunch ────┘      │
├──────────────────────────────┴──────────────────────────────────────┤
│ notice line                                                         │
│ The menu  [Build your own][Field bowls][Sides & stew][Drinks]… sticky│
│ ┌ plan card ─────────────────────────────────────┐ ┌ order column ┐ │
│ │ (ring)  Base | Protein | Toppings | Crunch | Sauce│ │ from 1200 px │ │
│ │ Regular $ · Large $        [Build your bowl]     │ └──────────────┘ │
│ Little bowl: a row                                                  │
│ Field bowls: cards, round photo, name, desc, sizes · 3 across        │
│ sides / drinks / sweet: rows, small round photo where there is one   │
├─────────────────────────────────────────────────────────────────────┤
│ forest band: the line from above + text → The line page             │
│ visit strip: address, phone, the room                               │
│ forest footer                                                       │
└─────────────────────────────────────────────────────────────────────┘

PHONE: header → status, headline, intro, buttons → the forest field with the
bowl and ring, its sections as a list under it → menu (plan card stacked,
bowls one per row) → "View order" bar.
```

Pages: home (the order page), The line (how a bowl is built, a true
sequence), Visit (weekly hours, pickup, delivery areas), order, checkout,
order placed, tracking, and the engine's dashboard at `/admin`.

## Motion

A section of the ring fills with a short fade and sweep when a choice is
made; the item sheet and drawers slide. Nothing loops, nothing moves in the
hero. Reduced motion removes all of it.

## Voice

Plain and practical, like a well-run line: what you choose, in what order,
how long it takes. No wellness words: no "clean", "guilt-free", "nourish",
calories or anything that sounds like a health claim. Food is described by
what it is and how it is cooked.

## Self-critique against the brief and the neighbours

- **The healthy-bowl default** is sage green, leaf icons, a cream page and
  salad photographed in soft light. Here: no leaf anywhere (the mark is a
  bowl in plan, a circle in five sections), deep forest instead of sage, a
  cool chalk page, citrus and radish as the loud colours, and food in hard
  mountain sun on a dark field. The copy never mentions health.
- **Cream-and-serif default:** first draft used a warm off-white page
  (#F4F1EA). Changed to a cooler chalk (#F4F5F0) and a geometric display, so
  the page reads as paper in daylight, not parchment.
- **Kaisen** also shoots from directly above and numbers things. Kaisen is
  high-key on pale stone with soft light and a horizontal row of rolls;
  Fieldwork is a dark field in hard light, and its device is radial (a ring of
  sections) that the customer fills themselves. Numbers here mark the line's
  build order, not pieces.
- **Assembly** labels its hero picture with a list too. Fieldwork's ring is
  drawn from the engine's option groups (not owner-typed labels), it is
  interactive in the builder and returns on tracking, so it is the ordering
  system itself rather than a caption.
- **Lumbre** uses a magenta (#C2185B): Fieldwork's radish only ever fills a
  ring section or marks sold out, never type or a sign, and sits beside
  citrus and forest, not pink and cobalt.
