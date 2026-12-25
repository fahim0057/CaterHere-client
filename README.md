# CaterHere

A catering service marketplace. Caterers publish packages with full menus and a fixed price per person, customers book them for their events and pay online after the service is completed, and admins manage the platform.

## Purpose

CaterHere lets people compare catering packages in one place instead of contacting many caterers, and gives catering businesses one dashboard for packages, requests, events and payments. Payments are handled through Stripe Checkout (amounts in BDT), and each role (customer, manager, admin) gets its own dashboard.

## Live URL

| Part | URL |
|---|---|
| Web app (client) | https://cater-here-client.vercel.app |
| API (server) | https://caterhere-server.vercel.app |

## Key features

### For everyone
- Home page with hero, categories, featured packages, "how it works", FAQ, customer testimonials and a partner call-to-action
- Package catalogue with search by name, category and price filters, price sorting and pagination
- Package details with the complete menu and caterer information
- Responsive layout, toast notifications and Motion animations
- AI assistant (Gemini) that recommends packages from live platform data (login required)

### Authentication and roles
- Email/password sign-up and login, plus Google sign-in (Better Auth)
- Password rule: at least 8 characters, with a letter and a number
- Three roles: customer (default), manager, admin. Users cannot choose their own role
- Role-protected dashboards

### Customers
- Book a package with event date, location, guest count and special requirements
- Track booking progress and cancel pending requests
- Pay the full amount after the event is completed, and view payment history
- Review paid bookings (one review per booking)
- Notifications and profile management

### Catering managers
- Create, edit and delete packages with their own menu items
- Accept or reject requests and move events through confirmed, preparation, in progress and completed
- Upcoming, ongoing and completed event views
- Revenue, payment records and booking analytics
- Business and personal profile

### Admins
- Promote customers to manager or admin, activate or deactivate managers
- Manage categories and packages, including visibility
- Search and filter all bookings, and cancel problem bookings
- View all transactions and platform analytics

## Booking and payment rules
- The total is calculated on the server: price per person x guests
- No advance or partial payment
- Payment opens only after the manager marks the booking completed
- A booking is marked Paid only after the server verifies it with Stripe

## npm packages used

| Package | Used for |
|---|---|
| next, react, react-dom | App framework (App Router) and UI |
| better-auth | Authentication (email, Google, JWT plugin) |
| @better-auth/mongo-adapter, mongodb | Auth data in MongoDB |
| tailwindcss, @tailwindcss/postcss, daisyui | Styling and theme |
| motion | Animations |
| recharts | Dashboard charts |
| react-hot-toast | Toast notifications |
| @google/genai | Gemini assistant |

Dev tools: eslint, eslint-config-next.

## Third-party services

MongoDB Atlas, Stripe (test mode), Google OAuth, Google Gemini, ImgBB (image hosting), Vercel (deployment).

## Run locally

Create `.env.local`:

```
MONGODB_URI=
DB_NAME=CaterHere
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
CHATBOT_REQUIRE_AUTH=true
```

Then run `npm install` and `npm run dev`.
