# NIVA Dairy Co.

A responsive pre-launch storefront and Express API for NIVA Dairy Co. The storefront uses locally drawn packaging concept illustrations—not photographs of actual manufactured products—and labels configurable launch prices as placeholders. No certification, nutrition, shelf-life, customer review, manufacturer, or business-contact claims have been fabricated.

## Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Lucide React
- Backend: Node.js, Express, Mongoose/MongoDB
- Payments: server-created Razorpay orders and server-side HMAC verification; explicit no-charge demo flow when Razorpay is not configured
- Product uploads: validated JPG/PNG/WebP; local development storage, with optional Cloudinary

## Local setup

Prerequisites: Node.js 20+ and a MongoDB instance.

```sh
npm install
npm install --prefix frontend
npm install --prefix backend
copy backend/.env.example backend/.env
```

Set `MONGODB_URI` in `backend/.env`; keep `DEMO_MODE=true` to exercise the clearly identified demo payment flow. The database is required for orders, newsletter subscriptions, inquiries, coupons and admin product management. Without MongoDB, the storefront and shared catalog remain browsable, while database-backed operations return an explicit service-unavailable message rather than pretending data was saved.

Configure admin access with a unique email, a strong JWT secret and a bcrypt password hash. Generate the hash locally with:

```sh
node -e "require('bcryptjs').hash(process.argv[1], 12).then(console.log)" "choose-a-strong-password"
```

Put the resulting hash in `ADMIN_PASSWORD_HASH`. The plaintext password is never stored in the repository or frontend. Keep `.env` private.

Optional public contact details can be set in `frontend/.env` using `VITE_SUPPORT_EMAIL`, `VITE_BUSINESS_ADDRESS`, `VITE_WHATSAPP_NUMBER` (international digits only), and `VITE_INSTAGRAM_URL`. These are intentionally blank in the example. Set `VITE_API_URL` when the API is hosted separately; configure Cloudinary for product-image URLs that can be served across hosts.

Start both applications from the repository root:

```sh
npm run dev
```

The storefront runs at `http://localhost:5173`, with the API at `http://localhost:5000`.

## Catalog and launch settings

- `shared/products.json` is the canonical launch catalog and editable demo pricing: 200g ₹80, 500g ₹190, 1kg ₹360. These are not confirmed selling prices.
- `shared/commerce.json` centralizes currency, demo delivery assumptions and the `NIVA10` demo coupon.
- Admin product changes are stored in MongoDB and take effect in the storefront and server-side order pricing. MongoDB records augment/override the shared starter catalog.
- Final ingredients, nutrition, storage, manufacturer/FSSAI information, contact details, service area, delivery timings and commercial prices must be supplied and verified by the business.

## Payments

With blank Razorpay keys and `DEMO_MODE=true`, checkout creates a MongoDB order whose payment remains pending until the user explicitly completes the clearly labelled demo step. This makes no gateway request and collects no funds.

To exercise Razorpay's hosted test checkout, configure **Razorpay test-mode** `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` only in the backend environment. The API calculates prices from its catalog, creates the Razorpay order server-side, and verifies the returned signature using the server secret before setting `paymentStatus=paid`. The secret is never returned to the frontend. Do not use live payment credentials until the business is ready and has reviewed its fulfilment, policies and legal requirements. Cash on delivery is not enabled.

## Product image uploads

The admin upload accepts JPG, PNG or WebP under 5 MB. Without Cloudinary settings, development images are written to `backend/uploads/` (ignored by Git). For durable hosted images, configure the three `CLOUDINARY_*` backend environment values. Uploads and product changes require a valid admin token and MongoDB.

## Routes and checks

The app includes home, shop/search, product detail, cart/drawer, checkout, payment outcome, order lookup and tracking, story, quality, contact/FAQ, delivery/refund/privacy/terms, admin login/dashboard with an inquiry inbox, and a 404 route. The API exposes `/api/health` and product, order, auth, coupon, contact/newsletter and upload endpoints.

```sh
npm test
npm run build
```

The final business-specific details and service credentials remain deployment prerequisites; this repository does not include credentials, `.env` files, or generated dependency folders.
