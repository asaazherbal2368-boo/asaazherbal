# Asaaz Herbal website — setup guide

Next.js 16 + Tailwind 4 + JavaScript, with Supabase (database + logins) and Google Drive (images and videos).

The site already runs without any keys. It shows the starter product and the brand images.
Logins, orders, QR codes and the admin panel start working once you finish steps 1–3.

---

## 1. Supabase (database and logins)

You already have a Supabase project. **Do not paste keys into the chat.** Put them in a file on your computer:

1. In this `web` folder, copy `.env.example` to a new file named `.env.local`.
2. Open https://supabase.com/dashboard → your project → **Project Settings → API Keys** (or **Data API**). Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` / publishable key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` / secret key → `SUPABASE_SERVICE_ROLE_KEY` (secret: never share it, never put it in a `NEXT_PUBLIC_` name)
3. In Supabase, open **SQL Editor → New query**. Paste all of `supabase/schema.sql` and click **Run**.
4. Open **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (later, your real domain)
   - Redirect URLs: add `http://localhost:3000/auth/callback` and `https://YOUR-DOMAIN/auth/callback`
5. Restart the site, open http://localhost:3000/signup and create the owner account.
6. Make that account the admin. Run this in the SQL Editor, using the email you signed up with:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'OWNER_EMAIL_HERE');
   ```
7. Open http://localhost:3000/admin/products → **Load starter product**.

**If you want Claude to make Supabase changes for you:** create a personal access token at
https://supabase.com/dashboard/account/tokens, then set it in your own terminal:
`$env:SUPABASE_ACCESS_TOKEN = "..."`. Don't type it into the chat.

## 2. Google Drive (image and video storage)

Files are stored privately in a folder named **"Asaaz Website Media"** in the Drive account you connect.
The website can only see files it uploaded itself. If the account grows from 5 GB to 15 GB later, the site uses the extra space automatically.

1. Sign in to https://console.cloud.google.com with the **asaazherbal** Google account.
2. Create a project named "Asaaz Website".
3. **APIs & Services → Library**: search for **Google Drive API** and click **Enable**.
4. **APIs & Services → OAuth consent screen** (also called "Google Auth Platform"):
   - User type **External**. App name "Asaaz Herbal". Add your support email.
   - Under Scopes / Data access, add `.../auth/drive.file`.
   - Under **Audience**, click **Publish app** (set it to *In production*). If it stays in *Testing*, Google disconnects it every 7 days.
5. **APIs & Services → Credentials → Create credentials → OAuth client ID** → *Web application*.
   Authorized redirect URIs:
   - `http://localhost:3000/api/drive/callback`
   - `https://YOUR-DOMAIN/api/drive/callback`
6. Copy the Client ID and Client secret into `.env.local` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`), then restart the site.
7. Open **Admin → Settings → Connect Google Drive** and choose the asaazherbal account. If Google shows "unverified app", click **Advanced → Go to Asaaz Herbal**. This is normal for your own app.

## 3. Run it on your computer

```powershell
cd web
npm install
npm run dev
```
Open http://localhost:3000. The admin panel is at http://localhost:3000/admin.

## 4. Put it online (Vercel, free plan)

1. Push the `web` folder to a private GitHub repository. `.env.local` is ignored and won't be pushed.
2. On https://vercel.com: **Add New → Project** → import the repo → Root Directory `web`.
3. Add the same environment variables. Set `NEXT_PUBLIC_SITE_URL` to `https://your-domain`.
   Also add `CRON_SECRET` (copy it from `.env.local`). Vercel uses it to run the daily cleanup in `vercel.json`.
4. Deploy, then under **Settings → Domains** add the domain.
5. Add the real domain's callback URLs in Supabase (step 1.4) and Google (step 2.5).

## 5. How the QR codes work

1. **Admin → QR Codes**: pick a product and how many packs → **Make unique QR codes** → **Print sheet**. Print on A4 sticker paper and put one sticker on each pack.
2. Each QR opens `your-domain/verify/<CODE>`. A customer who scans it sees "Genuine". The first scan counts the pack as **sold**.
   If the same code is scanned again, the customer gets a warning that the pack may be a copy.
3. Selling over the counter: **Admin → Scan Sale** on your phone. Each scan counts the pack as sold.
4. **Admin → Dashboard** shows codes made, packs sold and stock left for each product.

## 6. Install as apps (PWA)

- **Customer app:** open the site on a phone → browser menu → *Add to Home screen / Install app*.
- **Admin app:** open `/admin` → *Install*. It installs as a separate app named "Asaaz Admin" that opens straight into the admin panel.

## 7. Shop setup (do this before going live)

In **Admin → Products → Edit**, set the **price** of every product. Products without a price show "Price coming soon" and can't be added to the cart.
The same screen also has **Featured** (shown first), **Sold out**, and **Options** (one per line, for example sizes or pack counts).

In **Admin → Settings**:
- **Delivery fees:** same city and other cities. Pick-up is always free.
- **Payment accounts:** bank (name, title, account number, IBAN), JazzCash and EasyPaisa. The "Advance payment" choice appears at checkout only after at least one account is filled in.
- **Contact page:** email, Instagram, address, and a Google Maps search text (for example `Asaaz Herbal, Lahore`). The map appears only when this is set.

## 8. Daily work in the admin panel

- **Orders:** search by name, phone or order number, and filter by order status or payment. Open an order to see its items and totals, change its status, WhatsApp the customer, or delete it.
  Advance-payment orders show the customer's receipt: click **Approve payment** or **Reject payment** after checking your bank or wallet.
  Orders with a receipt, and the receipt image, are **deleted automatically after 30 days**.
- **Reviews:** customers' reviews appear on the product page straight away. Delete any you don't want.
- **Messages:** messages from the contact form. Reply by phone, WhatsApp or email.
- **Products:** search, and quick buttons for **Sold out** and **Featured**.

## 9. Check that security still holds

```powershell
node scripts/smoke-test.mjs
```
This places test orders straight into the database, checks that prices can't be faked, that receipts are required and private, and that visitors can't read orders or messages. Then it removes its test data.

## Security in place

- Every table has Row Level Security. Customers can only see their own orders. Only admins can change products, codes or settings, and nobody can make themselves admin.
- Every admin page and action checks admin rights on the server, not only in the browser.
- Every form is checked on the server. Order and login forms have a rate limit, and the order form has a hidden trap field to stop bots.
- The page headers include a strict Content-Security-Policy, HSTS, no iframing, nosniff, and a camera permission limited to this site.
- Secret keys and the Google token stay on the server. The Google token is stored in a database table that browsers cannot read.
- Prices, delivery fees and totals are worked out by the database from the real product prices. Whatever the browser sends is ignored. Sold-out products can't be ordered.
- Payment receipts go to a private storage area. Only an admin can open them, through a link that expires after 10 minutes.
- Uploads accept only images (up to 15 MB) and videos (up to 500 MB) from admins, and go straight from the browser to Google Drive.
