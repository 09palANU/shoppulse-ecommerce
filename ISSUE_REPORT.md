# ShopPulse E-Commerce — Round 2 Issue Report

Full-stack storefront, cart, checkout, order tracking, and admin catalog management.

Total challenges: **27** across **7 segregated categories** (Frontend, Backend, Database / MongoDB, Authentication, Redis, Cloudinary, Admin Panel).


## Frontend

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 01 | Missing product thumbnail fallback | Low | Browse `/products` when a product has an empty or broken `imageUrl`. The card renders a broken `<img>` icon instead of a clean fallback. |
| 02 | Stale category response overwrites newer filter | High | Select `Electronics`, throttle the network, immediately switch to `Apparel`. When the older `Electronics` response arrives last, the grid displays Electronics under the Apparel tab. |
| 03 | Double-click on Place Order submits duplicate orders | High | Click **Place Order** twice rapidly in checkout; the button is not disabled while `submitting` is true, creating duplicate orders. |
| 04 | Cart badge retains previous user count after logout | Low | Log out while items remain in cart; `localStorage` cart state is not cleared, leaving stale count in the header. |

## Backend

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 05 | Checkout trusts client-supplied `totalPrice` | High | Submit `POST /api/orders` with `totalPrice: 1` for a $199 product. `CreateOrder` uses `req.TotalPrice` instead of recalculating from MongoDB product prices. |
| 06 | Negative product quantity accepted in order items | Moderate | Send `quantity: -3` in `POST /api/orders`. Validation skips `qty <= 0`, resulting in negative line totals. |
| 07 | Order status allows transitioning `cancelled` to `delivered` | Moderate | Call `PUT /api/orders/:id/status` on a `cancelled` order with `delivered`. No state-transition guard blocks it. |
| 08 | Catalog pagination `limit=0` returns unbounded rows | Low | Request `GET /api/products?limit=0`. Missing lower-bound check bypasses pagination. |

## Database / MongoDB

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 09 | Category filter reads entire `products` collection and filters in Go | Moderate | Filter by `Electronics` on `GET /api/products?category=Electronics`. MongoDB `Find` queries `{}` and filters in Go instead of passing `category` in the BSON filter. |
| 10 | Soft-deleted products still appear in search | Low | Delete a product (`isDeleted: true`); `GET /api/products` omits `isDeleted: {$ne: true}` in the query. |
| 11 | Order `shippedAt` date saved as raw string instead of `time.Time` | Moderate | Update an order's `shippedAt` via `PUT /api/orders/:id`. It persists as a BSON string instead of a Date, breaking date-range queries. |

## Authentication

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 12 | Non-admin user sees Admin Catalog controls | Moderate | Log in as `customer` and open `/admin`. Create/Delete Product buttons render and fail with `403` on click instead of being restricted by role. |
| 13 | Rejected login (`401`) keeps Sign In disabled | Low | Submit a wrong password on `/login`, then fix it. The Sign In button stays disabled until page reload. |
| 14 | Missing password visibility toggle on login | Low | Type into the password field on `/login`; there is no accessible eye toggle to inspect the masked value. |

## Redis

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 15 | Product catalog cache key ignores `category` and `page` | Moderate | Request `GET /api/products?category=Electronics&page=1` then `Apparel&page=2`. `catalogCacheKey` omits `category` and `page`, serving stale Electronics data. |
| 16 | App panics when Redis is disabled or unreachable | Low | Set `REDIS_DISABLED=true` and call `GET /api/products/trending`. Missing `IsRedisAvailable()` guard panics on `nil` `RedisClient`. |
| 17 | Top-selling sorted set `ZRemRangeByRank` trims top products | High | Record >100 sales via `RecordProductSale`. `ZRemRangeByRank(ctx, key, 100, -1)` removes the top-selling products instead of `(0, -101)`. |
| 18 | Product price update does not invalidate catalog cache | Moderate | Update a product price in Admin; `GET /api/products` still returns the old cached price until TTL expires. |

## Cloudinary

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 19 | Wrong multipart field name breaks product image upload | Low | `uploadImage` appends `file` while `UploadImage` reads `r.FormFile("image")`, returning `400 No file uploaded`. |
| 20 | Failed optional image upload wipes product form inputs | Moderate | Trigger a `500` on image upload while creating a product; `catch` clears the entered title/price and blocks submission. |
| 21 | Slow Cloudinary upload times out at `3000ms` | High | Upload a product photo on a throttled connection; `uploadImage` aborts at `3000ms` instead of `30000ms`. |

## Admin Panel

| # | Issue | Severity | Reproduction & Expected Fix |
|---|---|---|---|
| 22 | Admin promo/sale end-date edit stores strings instead of Dates | Moderate | In `admin/` Catalog, edit a product's `endDate` via `PUT /api/products/:id`. Backend persists the raw string instead of `time.Time`, leaving flash-sale status inactive. |
| 23 | Admin customer search is case-sensitive and ignores Customer ID | Low | On `admin/` Customers page, type `cust` or `alex` in lowercase. Matching rows like `CUST001` or `Alex` disappear. |
| 24 | Customer password reset modal reuses previous temp password | Low | Reset Customer A's password in `admin/`, close the modal, and open Reset Password for Customer B. The modal still shows Customer A's generated password. |
| 25 | Admin order table allows approving/shipping a cancelled order | Moderate | In `admin/` Orders, click **Approve** on an already `cancelled` order. Both UI and `UpdateOrderStatus` allow the invalid transition. |
| 26 | Non-super-admin sees Super Admin user creation/delete controls | Moderate | Log into `admin/` as a regular `admin` (not `super_admin`) and open **Customers & Admins**. **Add Admin** and **Delete** buttons render and fail with `403` on click. |
| 27 | Admin audit logs pagination repeats or drops entries | Moderate | Open **Audit Logs** in `admin/` and navigate from Page 1 to Page 2 or past `totalPages`. `GetAuditLogs` skips `(page - 1) * (limit - 1)` and **Next** stays enabled past the last page. |