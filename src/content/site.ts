// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, hours and ordering rules come
// from the engine. Fictional business.
export const site = {
  starterId: 'bowls-fieldwork',
  locale: 'en-US',
  /**
   * The engine's menu categories whose dishes are built section by section: each of their
   * items opens the builder (the plan of the bowl beside its choices) and is shown on the
   * menu as a plan card. The first item with choices here is the one the home page's
   * plan names and "Build your bowl" opens.
   */
  builderCategories: ['Build your own'],
  /** The engine's menu categories shown as cards with round photographs (the rest are rows). */
  cardCategories: ['Field bowls'],
} as const;
