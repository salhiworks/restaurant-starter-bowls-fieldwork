# Pictures in this starter

Every picture of food, ingredients, the serving line and the room in this
starter is an **AI illustration**. They were generated for the fictional
Fieldwork Bowls on the Profit Studio owner's Higgsfield account (GPT Image
2.6) in December 2026. None of them is a photograph of a real restaurant's
food. While the site runs as a demo or a preview, its footer says so. A live
site says so in one quiet footer line ("Illustrative food pictures made with
AI.") for as long as it still shows one of them; the line goes away by itself
once you have replaced them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The bowl from above, the line, the closing picture and the room:**
  replace them in the dashboard's Website Editor.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.jpg` | One bowl from directly above on a dark green table, its toppings in wedges | Home page, top, inside the plan (Website Editor: "The bowl, from above") |
| `share.jpg` | The same picture, cropped wide | Link previews (`index.html`) |
| `front-range.jpg` | The same bowl, cropped square for the menu | The menu: Field bowls |
| `miso-salmon.jpg` … `hot-honey.jpg` (5) | Each of the other field bowls, from above | The menu: Field bowls |
| `stew.jpg`, `potatoes.jpg`, `chips.jpg` | Green chile stew and two sides | The menu: Sides & stew |
| `agua-fresca.jpg` | A watermelon agua fresca over ice | The menu: Drinks |
| `cookie.jpg` | A brown butter chocolate chunk cookie | The menu: Something sweet |
| `line.jpg` | The serving line from above: steel pans of every base and topping | Home page and The line (Website Editor: "The line") |
| `prep.jpg` | From above: small dishes of toppings and a sauce | The line, at the end |
| `room.jpg` | The counter: dark green plaster, birch top and stools, a tall window | Home page and the visit page (Website Editor: "The room") |

The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. The
food pictures were all made from one reference shot (the hero bowl), so they
share the same view (straight down), the same dark green table, the same
white bowls and the same hard late-afternoon light from the upper left, and
the menu reads as one set (the discs behind them are that same green). Keep
that when you replace them: one camera position, one table and one light for
every dish. 15 pictures were generated; one study of the hero was not used.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds each original's
  signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Unbounded and Source Sans 3, both under the SIL Open Font License,
self-hosted through Fontsource.
