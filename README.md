# ShopLux — Full-Featured E-Commerce App

A complete, production-quality e-commerce storefront built with React, Vite, Tailwind CSS, and Zustand.

## Features

- **Home** — Hero carousel, category highlights, featured products, promo banners, trust badges
- **Shop/Catalog** — Product grid with sidebar filters (category, price, rating), sort options, pagination
- **Product Detail** — Image gallery, size/color/variant selector, quantity picker, add to cart, reviews, related products
- **Cart** — Line items with quantity controls, promo codes (WELCOME10, SAVE20, SUMMER15), tax & shipping calc
- **Checkout** — 3-step form (Shipping → Payment → Review), order summary sidebar, full validation
- **Order Confirmation** — Order number, summary, delivery estimate, status tracker
- **Auth** — Sign up / Sign in / Sign out (mock auth, persisted in localStorage)
- **Profile / Orders** — Past orders list with detail view
- **Wishlist** — Save items, move to cart
- **Dark Mode** — Full dark/light toggle, persisted
- **Responsive** — Mobile, tablet, desktop
- **Toast notifications** — Add to cart, wishlist, errors
- **Loading skeletons** — While fetching data
- **Empty states** — Cart, wishlist, search results
- **404 page**

## Tech Stack

- **React 18** with functional components and hooks
- **React Router v6** for navigation
- **Zustand** for global state (cart, auth, wishlist, theme)
- **Tailwind CSS** for styling with dark mode
- **Axios** for API calls
- **react-hot-toast** for notifications
- **dummyjson.com/products** for product data
- **localStorage** persistence via Zustand persist middleware

## Getting Started

```bash
cd ecommerce-app
npm install
npm run dev
```

Then open http://localhost:5173

## Promo Codes

| Code       | Discount |
|------------|----------|
| WELCOME10  | 10% off  |
| SAVE20     | 20% off  |
| SUMMER15   | 15% off  |

## Demo Auth

Use any email and password (min 4 characters) to sign in or create an account.
