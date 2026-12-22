#!/usr/bin/env node
// Builds Fieldwork Bowls' demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_fieldwork_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-fieldwork-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54941';
process.env.RTE_HARNESS_POSTGREST_PORT = '54942';
process.env.RTE_HARNESS_AUTH_PORT = '54943';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@fieldwork-bowls.example', password: 'fieldwork-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5700', gatewayPort: 54941, postgrestPort: 54942, authPort: 54943 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Fieldwork Bowls', phone: '+13035550148', email: 'hello@fieldwork-bowls.example',
      addressLine1: '2045 Junction Row', locality: 'Boulder', region: 'CO', postcode: '80302', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Denver',
      pickupEnabled: true, pickupPrepMinutes: 10, deliveryEnabled: true, deliveryPrepMinutes: 30,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 90450, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Lunch through an early dinner: a bowl counter's day. Shorter on Sunday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(1, '10:30', '21:00'), P(2, '10:30', '21:00'), P(3, '10:30', '21:00'), P(4, '10:30', '21:00'), P(5, '10:30', '21:30'), P(6, '11:00', '21:30'), P(7, '11:00', '20:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Downtown & Whittier', fee: 249, minimum: 1500, freeOver: 4000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'North Boulder', fee: 399, minimum: 1800, active: true, postcodes: [{ postcode: '80304' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Table Mesa', fee: 449, minimum: 2200, active: true, postcodes: [{ postcode: '80305' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Gunbarrel', fee: 599, minimum: 3000, active: false, postcodes: [{ postcode: '80301' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // The build-your-own bowl is five groups in the order the line builds it: base, protein,
  // toppings, crunch, sauce. The website draws one section of the bowl per group, in this order,
  // and fills it as the customer chooses. No defaults: every section starts empty.
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    'Chipotle crema': ['eggs', 'milk'],
    'Cilantro-lime yogurt': ['milk'],
    'Cold soba noodles': ['gluten'],
    'Cotija': ['milk'],
    'Crispy shallots': ['gluten'],
    'Crispy tofu': ['soybeans'],
    'Edamame': ['soybeans'],
    'Furikake': ['fish', 'soybeans', 'sesame'],
    'Jammy egg': ['eggs'],
    'Kimchi': ['fish'],
    'Miso tahini': ['soybeans', 'sesame'],
    'Miso-glazed salmon': ['fish', 'soybeans'],
    'Sesame ginger': ['soybeans', 'sesame'],
    'Toasted almonds': ['nuts'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const base = await group({ name: 'Base', min: 1, max: 1, options: [o('Brown rice'), o('Coconut jasmine rice'), o('Chopped kale'), o('Little gem lettuce'), o('Cold soba noodles', 100), o('Half rice, half kale')] });
  const protein = await group({ name: 'Protein', min: 1, max: 1, options: [o('Chile-lime chicken'), o('Grilled flank steak', 300), o('Miso-glazed salmon', 375), o('Green chile pork', 150), o('Crispy tofu'), o('Spiced chickpeas')] });
  const toppings = await group({ name: 'Toppings', min: 0, max: 4, options: [o('Roasted sweet potato'), o('Charred corn'), o('Pickled red onion'), o('Shaved radish'), o('Cucumber'), o('Black beans'), o('Roasted broccoli'), o('Kimchi'), o('Edamame'), o('Cotija'), o('Jammy egg', 150), o('Avocado', 225)] });
  const crunch = await group({ name: 'Crunch', min: 0, max: 2, options: [o('Toasted pepitas'), o('Crispy shallots'), o('Tortilla strips'), o('Furikake'), o('Toasted almonds')] });
  const sauce = await group({ name: 'Sauce', description: 'Want it on the side? Say so in the note.', min: 1, max: 2, options: [o('Chipotle crema'), o('Miso tahini'), o('Sesame ginger'), o('Salsa verde'), o('Cilantro-lime yogurt'), o('Hot honey', 50)] });
  const little = await group({ name: 'Two toppings', min: 0, max: 2, options: [o('Roasted sweet potato'), o('Charred corn'), o('Cucumber'), o('Black beans'), o('Edamame'), o('Cotija')] });
  const littleSauce = await group({ name: 'Sauce', description: 'Or none at all.', min: 0, max: 1, options: [o('Chipotle crema'), o('Sesame ginger'), o('Cilantro-lime yogurt')] });
  const swap = await group({ name: 'Swap the base', description: 'Each bowl comes on the base in its description.', min: 0, max: 1, options: [o('Brown rice'), o('Coconut jasmine rice'), o('Chopped kale'), o('Cold soba noodles', 100)] });
  const add = await group({ name: 'Add to it', min: 0, max: 3, options: [o('Avocado', 225), o('Jammy egg', 150), o('Extra protein', 350), o('Extra sauce', 50), o('Crispy shallots', 75)] });
  const leave = await group({ name: 'Leave off', min: 0, max: 3, options: [o('No onion'), o('No cheese'), o('No nuts or seeds'), o('No cilantro')] });
  const stewTop = await group({ name: 'On top', min: 0, max: 2, options: [o('Cotija'), o('Tortilla strips'), o('Pickled red onion')] });
  const fresca = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Watermelon-mint', 0, true), o('Hibiscus-lime'), o('Cucumber-jalapeño')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const build = await cat({ name: 'Build your own', description: 'Five sections, filled in the order the line builds them: a base, a protein, up to four toppings, a crunch and a sauce.' });
  const bowls = await cat({ name: 'Field bowls', description: 'Our own combinations, built the same way. Swap the base or add to any of them.' });
  const sides = await cat({ name: 'Sides & stew', description: 'The stew changes with the season. Chips are fried in rice bran oil, nothing else goes in that fryer.' });
  const drinks = await cat({ name: 'Drinks', description: 'Aguas frescas are blended every morning from whole fruit.' });
  const sweet = await cat({ name: 'Something sweet' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...withOptions(i) } })).id; return ids[i.name]; };
  const SIZES = (r, l) => [v('Regular', r), v('Large', l)];
  const SIG = [swap, add, leave];
  await item({ categoryId: build, name: 'Build your own bowl', description: 'Start with a base, finish with a sauce. Every choice is priced as you make it.', variants: SIZES(1195, 1495), groupIds: [base, protein, toppings, crunch, sauce], ...A(['milk', 'eggs', 'soybeans', 'sesame', 'fish'], ['gluten', 'nuts']), maxQuantity: 10 });
  await item({ categoryId: build, name: 'Little bowl', description: 'A smaller bowl for ages ten and under: a base, a protein, two toppings and a mild sauce.', price: 775, groupIds: [base, protein, little, littleSauce], ...A(['milk', 'soybeans', 'sesame'], ['gluten', 'eggs', 'fish']), maxQuantity: 6 });
  await item({ categoryId: bowls, name: 'Front Range', description: 'Chile-lime chicken on brown rice with charred corn, black beans, pickled red onion, cotija, tortilla strips and chipotle crema.', variants: SIZES(1395, 1695), groupIds: SIG, ...A(['milk', 'eggs'], ['gluten']), maxQuantity: 10 });
  await item({ categoryId: bowls, name: 'Miso Salmon', description: 'Miso-glazed salmon on coconut jasmine rice with cucumber, edamame, shaved radish, furikake and sesame ginger.', variants: SIZES(1695, 1995), groupIds: SIG, ...A(['fish', 'soybeans', 'sesame']), dietaryTags: ['dairy_free'], maxQuantity: 10 });
  await item({ categoryId: bowls, name: 'Green Chile Pork', description: 'Slow-cooked pork in Pueblo green chile on half rice, half kale, with roasted sweet potato, pickled red onion, pepitas and salsa verde.', variants: SIZES(1495, 1795), groupIds: SIG, ...A([]), dietaryTags: ['spicy', 'gluten_free', 'dairy_free'], maxQuantity: 10 });
  await item({ categoryId: bowls, name: 'Steak & Kimchi', description: 'Grilled flank steak on brown rice with kimchi, cucumber, a jammy egg, crispy shallots and sesame ginger.', variants: SIZES(1645, 1945), groupIds: SIG, ...A(['eggs', 'soybeans', 'sesame', 'fish'], ['gluten']), dietaryTags: ['dairy_free'], maxQuantity: 10 });
  await item({ categoryId: bowls, name: 'Crispy Tofu Soba', description: 'Cold soba noodles with crispy tofu, roasted broccoli, edamame, shaved radish, sesame and miso tahini.', variants: SIZES(1395, 1695), groupIds: SIG, ...A(['gluten', 'soybeans', 'sesame']), dietaryTags: ['vegan'], maxQuantity: 10 });
  await item({ categoryId: bowls, name: 'Hot Honey Chicken', description: 'Chile-lime chicken with hot honey over little gem, charred corn, shaved radish, pepitas and cilantro-lime yogurt.', variants: SIZES(1445, 1745), groupIds: SIG, ...A(['milk']), dietaryTags: ['spicy', 'gluten_free'], maxQuantity: 10 });
  await item({ categoryId: sides, name: 'Green chile stew', description: 'Pork shoulder, Pueblo green chiles and hominy, simmered all morning. It has some heat.', variants: [v('Cup', 550), v('Bowl', 850)], groupIds: [stewTop], ...A([]), dietaryTags: ['spicy', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sides, name: 'Smashed potatoes', description: 'Little potatoes boiled, smashed flat and roasted until the edges crackle, with chipotle crema.', price: 650, ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sides, name: 'Chips & salsa verde', description: 'Corn tortilla chips, fried here, with roasted tomatillo salsa.', price: 475, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sides, name: 'Jammy eggs', description: 'Two soft-set eggs with furikake and a little chili crisp.', price: 400, ...A(['eggs', 'sesame', 'soybeans', 'fish']), maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Agua fresca', description: 'Fresh fruit, water and a little cane sugar, blended here every morning.', variants: [v('Regular', 450), v('Large', 575)], groupIds: [fresca], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Cold brew', description: 'Black, over ice.', price: 450, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Iced hibiscus tea', description: 'Unsweetened. Ask for a splash of agave.', price: 375, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Bottled water', price: 250, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sweet, name: 'Brown butter cookie', description: 'Chocolate chunks, brown butter and flaky salt. Baked through the afternoon.', price: 375, ...A(['gluten', 'milk', 'eggs'], ['nuts']), dietaryTags: ['vegetarian'], maxQuantity: 12 });
  await item({ categoryId: sweet, name: 'Coconut rice pudding', description: 'Jasmine rice slow-cooked in coconut milk, with mango and lime zest.', price: 525, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });

  // Tonight: the stew's bowl size and the jammy eggs are gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const stewBowl = all().find((i) => i.id === ids['Green chile stew']).variants.find((x) => x.name === 'Bowl');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: stewBowl.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Jammy eggs'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const tea = all().find((i) => i.id === ids['Iced hibiscus tea']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: tea.id, quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+13035550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name === 'North Boulder' ? '80304' : '80305' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Jammy eggs'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
