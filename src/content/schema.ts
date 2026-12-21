// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const FIELDWORK_CONTENT = defineSiteContent({
  starterId: 'bowls-fieldwork',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'Shown in the header, the footer and the browser tab.', default: 'Fieldwork Bowls', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words under the name, like a street or a district.', default: 'Junction Row · Boulder', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour', help: 'Used for what a customer can press: order buttons, chosen options, the order column. White text must stay readable on it.',
          default: '#17402f', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#17402f', '#a3195b', '#a3400c', '#1f2a44'],
        },
      ],
    },
    {
      id: 'top',
      label: 'Top of the home page',
      description: 'The home page opens with this, then the menu.',
      fields: [
        { id: 'top.headline', kind: 'text', label: 'Headline', default: 'Built from the bottom up.', maxLength: 44, required: true, help: 'Short: it is set very large.' },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'Two sentences under the headline: what you make and how people get it.', maxLength: 240,
          default: 'Choose a base, a protein, your toppings and a sauce, and watch the bowl fill in as you go. Pick it up on Junction Row, or we bring it across Boulder.',
        },
        {
          id: 'top.bowl', kind: 'image', label: 'The bowl, from above',
          help: 'Square: one bowl photographed from directly above, centred, filling about three quarters of the picture, on a plain dark background. The plan is drawn around it.',
          minWidth: 1000, aspectRatio: 1, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'A grain bowl from directly above on a dark green table: chile-lime chicken, charred corn, black beans, pickled red onion, cotija and tortilla strips over brown rice, with chipotle crema', 1600, 1600),
        },
        { id: 'top.plan', kind: 'toggle', label: 'Show the plan around the bowl', help: 'A ring around the picture with one section for each choice of the build-your-own bowl, named from your menu. Switch it off if your picture is framed differently.', default: true },
      ],
    },
    {
      id: 'notice',
      label: 'Note over the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note above the menu without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s badge, like “This week” or “New”.', default: 'Back', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Green chile stew is back for the cold months: pork shoulder, Pueblo chiles and hominy, by the cup.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'line',
      label: 'The “The line” page',
      description: 'The story page, also previewed on the home page: how a bowl is built, in order. Four to six steps read best.',
      fields: [
        { id: 'line.title', kind: 'text', label: 'Heading', default: 'One line, five sections.', maxLength: 44, required: true },
        {
          id: 'line.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps: how your line works.', maxLength: 360,
          default: 'Every bowl goes down the same line in the same order, whether you built it yourself or picked one of ours. Most of it is cooked in small batches through the day, so nothing sits in the pans for long.',
        },
        {
          id: 'line.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'The base goes in first', text: 'Rice is cooked in small pots through the day, kale is chopped every morning, and the soba is rinsed cold to order.' },
            { title: 'Then the protein', text: 'Chicken and steak come off the grill in small batches; the salmon is glazed and roasted a tray at a time.' },
            { title: 'Toppings in sections', text: 'Each one gets its own wedge of the bowl, so nothing turns soggy and you can taste them one by one.' },
            { title: 'Something crunchy', text: 'Pepitas, shallots and tortilla strips go on just before the sauce, so they stay crisp on the way home.' },
            { title: 'Sauce across the top', text: 'One or two, drizzled over everything, or packed on the side if you ask for it in the note.' },
          ],
        },
        {
          id: 'line.pans', kind: 'image', label: 'The line', help: 'Wide (3:2): your serving line or your ingredients. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/line.jpg', 'The serving line from above: steel pans of rice, kale, grilled chicken, sweet potato, corn, black beans, pickled onion and more, set into a dark green counter', 2000, 1333),
        },
        {
          id: 'line.close', kind: 'image', label: 'Picture', help: 'Upright (4:5), at the end of the page: your ingredients, the counter or a finished bowl.', minWidth: 900, aspectRatio: 4 / 5, altRequired: true,
          default: photo('photos/prep.jpg', 'From above: small white dishes of pickled onion, charred corn, cotija, pepitas, cucumber, radish and chipotle crema on a dark green table', 1200, 1500),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'A long counter on Junction Row.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Pickup orders wait on the shelf at the end of the line, bagged and labelled with your name. If you would rather eat here, there are stools along the window and the afternoon sun to go with them.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Bike racks out front. Two-hour parking on Junction Row; the bus stops at the corner.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the room, the counter or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'The counter: a long dark green plaster front with a birch top and a serving line, birch stools and hard afternoon sun through a tall window', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@fieldwork-bowls.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Allergens are listed on every dish. One line builds every bowl, so traces of anything on it can reach yours: ask us if that matters.', maxLength: 140 },
      ],
    },
  ],
});
