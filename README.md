# Product Listing & Detail App

A small e-commerce catalogue built on the [DummyJSON products API](https://dummyjson.com/docs/products):
a filterable, paginated product listing and a product detail page.

**Demo:** [_add deployed URL here_](https://e-commerce-demo-pi-ebon.vercel.app/products)

## Features

- **Listing page** (`/products`): filters on the left, product grid on the right, numbered pagination (8 per page).
- **Filters that combine:** category (loaded from `/products/categories`), min/max price, and multi-select brand.
  Header search (title or brand) works with them too.
- **Detail page** (`/product/:id`): image gallery, title, price, discount, rating, brand, category, stock, description and reviews.
- **Filters survive navigation:** going to a product and pressing **Back** (or the browser back button)
  returns to the same filters, page and scroll position. Refreshing or sharing the URL keeps them too.
- **Loading, error and empty states:** skeleton cards, error messages with **Try again**, "no results" with **Clear all filters**,
  and a "Product not found" message for unknown ids.
- **Responsive:** sidebar on desktop, slide-over filter drawer (hamburger) on small screens.

## Setup

Requires Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm run lint
```

### Deploying

It's a static SPA (`dist/`). Deep links such as `/product/5` need to fall back to `index.html`.
The rewrites are included for **Vercel** (`vercel.json`) and **Netlify** (`public/_redirects`).

## Tech stack

React 19 + TypeScript, Vite, React Router 7, Tailwind CSS 4, axios, lucide-react (icons).
No UI component library. The React Compiler is enabled through the Vite Babel plugin.

## Architectural decisions

**Client-side filtering and pagination.** The API can return all products or one category, but it can't filter by
price or brand, or combine filters. Filtering an 8-item server page would give short/empty pages and wrong page counts.
So the listing page fetches the whole set once (`/products?limit=0`, 194 items, or `/products/category/{slug}?limit=0`),
then filters (search, price, brand) and paginates in memory. The data is small, so this is cheap and every filter is instant.

**Filters live in the URL.** Every filter and the page number are query params, e.g.
`/products?category=smartphones&min=100&brand=Apple&brand=Samsung&page=2`. This makes "filters stay applied when you
come back" work without any global state, and refresh, shared links and browser back/forward work too. Changing any
filter removes `page`, which resets the list to page 1.

**Data fetching** is plain `useEffect` + `useState` in the page components, with an `ignore` flag so a slow response for
an old category can't overwrite a newer one. Each result is stored with the request it belongs to, so the page knows
it's loading until the result for the current category arrives. API calls live in `src/api.ts`. Responses are cached
in memory for the session (DummyJSON data never changes), so going back to the list is instant and the scroll position
is restored. Errors aren't cached, so **Try again** really refetches.

**Structure**

```
src/
  main.tsx          routes
  Layout.tsx        header (with search) + page outlet + scroll restoration
  api.ts            API calls, cache, error messages
  types.ts          API response types
  utils.ts          price / category formatting
  pages/
    Products.tsx        URL filters, fetching, filtering, pagination
    ProductDetails.tsx  product page with image gallery and reviews
    ErrorPage.tsx       404 / unexpected error
  components/
    Sidebar.tsx         category, price range and brand filters
    ProductCard.tsx, Pagination.tsx, Rating.tsx, ErrorMessage.tsx
```

## Assumptions

- **Brands follow the category:** the brand list is built from the *currently fetched* products (the spec says "extract
  unique brands from fetched products"). Changing category clears selected brands, since they'd rarely exist in the new one.
  Products without a brand are excluded when any brand is selected.
- **Brand logic:** multi-select brands combine with OR (Apple *or* Samsung). Different filter types combine with AND.
- **Category is single-select,** matching the `/products/category/{slug}` endpoint.
- **Price filter applies on Apply / Enter,** as in the mockup, so the list doesn't change on every keystroke.
  Category and brand apply immediately. Prices are inclusive and in USD; min > max and negative values are rejected.
- **Search** matches product title or brand, case-insensitively. It's not a required filter, but the header in the mockup has a search box.
- **Ratings** show fractional stars (4.6 → four full stars and a 60%-filled fifth) plus the number.
- **Back button** behaviour: after opening a product from the listing, Back goes back in history (restoring filters and
  scroll position). After opening a product link directly, it goes to `/products`.
- Cart and account icons in the header are decorative; the spec doesn't include those features.

## Improvements with more time

- **Tests:** unit tests for the filtering and URL logic, component tests for the filters and pagination
  (Vitest + Testing Library), and an end-to-end flow (filter → open product → back) with Playwright.
- **Data layer:** move the fetching into TanStack Query (caching, retries, prefetching the detail page on hover)
  instead of the hand-written `useEffect` fetching and cache.
- **Split up `Products.tsx`:** the URL-params handling and filtering could move into a custom hook once the page grows.
- **Server-side paths where possible:** use `/products/search?q=` and `limit/skip` when only search or no filters are active,
  so the app doesn't depend on loading the full catalogue if it grew large.
- **Sorting** (price, rating), price range slider with the min/max of the current set, brand search box for long lists.
- **Accessibility pass:** focus trap and `Esc` to close the mobile filter drawer, lock body scroll while it's open,
  announce result counts with an `aria-live` region.
- **Performance:** responsive images (`srcset`), route-level code splitting for the detail page.
- Debounced live search with suggestions.
