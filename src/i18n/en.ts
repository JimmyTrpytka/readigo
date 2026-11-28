import type { UiKey } from "./cs";

/**
 * English UI (second planned language). Incomplete on purpose for the MVP –
 * missing keys fall back to Czech. `npm test` lists the coverage.
 * Note: UI language ≠ teaching language; English reading content is a separate pack.
 */
export const en: Partial<Record<UiKey, string>> = {
  "app.tagline": "A reading adventure",
  "common.back": "Back",
  "common.next": "Next",
  "common.continue": "Continue",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.delete": "Delete",
  "common.yes": "Yes",
  "common.no": "No",
  "common.listen": "Listen",
  "common.coins": "{n} coins",
  "common.done": "Done",
  "welcome.title": "Who is reading today?",
  "welcome.addProfile": "New reader",
  "welcome.parent": "For parents",
  "home.adventure": "Adventure",
  "home.shop": "Shop",
  "home.album": "Word album",
  "home.book": "Magic book",
  "home.readAloud": "Read with a parent",
  "map.title": "Adventure map",
  "shop.title": "Shop",
  "shop.buy": "Buy",
  "parent.title": "Parent area",
  "parent.exit": "Back to the game",
  "data.export": "Download backup",
  "data.import": "Restore from backup",
};
