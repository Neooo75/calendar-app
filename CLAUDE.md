# Calendar App — Development Rules

## Tech Stack
- Vue 3 (Composition API, `<script setup>`)
- Vite
- vue-i18n v11 (Composition API mode, `legacy: false`)
- No TypeScript — plain JavaScript

## Naming Conventions

### JavaScript / Vue
- All variables, functions, props, reactive state keys: **camelCase**
  - `currentYear`, `activeTab`, `eventTypeFilters`, `stockCode`, `labelKey`
- Component filenames and `<component>` tags: **PascalCase**
  - `CalendarHeader.vue`, `DayDetail.vue`
- Constants that are module-level configuration objects: **SCREAMING_SNAKE_CASE**
  - `EVENT_TYPES`, `STOCKS`

### CSS
- Class names: **kebab-case** (CSS standard)
  - `.day-cell`, `.is-selected`, `.nav-btn`

### i18n Keys
- All translation keys: **camelCase**, nested with dot notation
  - `calendar.yearMonth`, `eventTypes.earnings`, `dayDetail.noEvents`

## i18n Architecture

### Locale files
```
src/locales/
  zhTW.js    — Traditional Chinese (default locale)
  en.js      — English
src/plugins/
  i18n.js    — createI18n config, imported in main.js
```

### Setup
- i18n is registered as a Vue plugin in `main.js` via `app.use(i18n)`
- Composition API: `const { t, tm, locale } = useI18n()` in every component that needs translation
- Default locale: `zhTW`; fallback: `en`
- Language toggle: `locale.value = locale.value === 'zhTW' ? 'en' : 'zhTW'`

### Key structure
```js
{
  appTitle, tabs, sidebar, calendar, eventTypes, dayDetail, language, common
}
```

### Rules
- **Never hardcode Chinese or English UI text in templates or scripts.** Always use `t('key')`.
- Add every new string to **both** `zhTW.js` and `en.js` simultaneously.
- Use `t('key', { param })` for interpolated strings (e.g. `calendar.yearMonth`).
- Use `tm('key')` when the value is an array (e.g. `calendar.weekdays`).
- Store translatable labels in locale files only; store configuration (colors, codes) in the store.
- In `calendarStore.js` EVENT_TYPES use `labelKey` (an i18n key string) instead of a hardcoded `label`.

## Store (`src/stores/calendarStore.js`)
- Single reactive store using `reactive()` — no Pinia
- Exported via `useCalendarStore()` composable
- All state keys: camelCase (`currentYear`, `currentMonth`, `selectedDate`, `activeTab`, `watchlist`, `eventTypeFilters`)
- All function names: camelCase (`eventsForDate`, `addEvent`, `removeEvent`, `prevMonth`, `nextMonth`, `goToToday`, `toggleEventTypeFilter`)

## File / Folder Structure
```
src/
  assets/          — global CSS
  components/
    calendar/      — app-specific components
    icons/         — SVG icon wrappers
  locales/         — i18n messages (zhTW.js, en.js)
  plugins/         — Vue plugin setup files (i18n.js)
  stores/          — reactive stores
  App.vue
  main.js
```

## General Rules
- Use Composition API (`<script setup>`) only — no Options API.
- No TypeScript.
- No comments unless the WHY is non-obvious.
- CSS: scoped styles in components, global styles in `src/assets/`.
