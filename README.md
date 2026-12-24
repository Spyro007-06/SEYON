# SEYON — boutique showroom site

React + Vite + TypeScript, GSAP for motion. Enquiries and custom-order requests go to WhatsApp. The owner updates pieces and shop details in the admin at `/admin/` (Supabase: sign-in, database, photo storage).

```
npm install
npm run dev        # local preview
npm run build      # typecheck + production build into dist/
npm run lint
npm test           # checks the admin's form cleaning
```

## The admin (`/admin/`)

The owner signs in and can, from a phone or a computer:

- **Pieces:** add a piece by dropping or choosing a photo, add up to 7 more photos of it (back, sleeve, worn), edit its name, category, price and description, replace its photo, move it up or down, hide it, or delete it.
- **Shop details:** WhatsApp, phone, Instagram, address, hours, Google Maps link, custom order answers (stitching time, starting price, measurements, delivery), Our Story and store photo. The menu shows *Our Story* once there is a story, and *Visit Us* once there is an address.

Changes show on the website straight away. Photos are shrunk in the browser to a web-sized WebP (longest side 1400 px) before upload.

### One-time setup

1. Create a project at [supabase.com](https://supabase.com), ideally on an account in the boutique's name, region **Mumbai** (closest to visitors).
2. **SQL Editor:** run `supabase/schema.sql`, then `supabase/seed.sql` (the current pieces and details).
3. **Authentication → Sign In / Providers:** turn off *Allow new users to sign up*.
4. **Authentication → Users → Add user:** the owner's email and a password, with *Auto Confirm User* on. Then in the SQL Editor:
   `insert into public.admins (user_id) select id from auth.users where email = 'OWNER EMAIL';`
5. **Project Settings → API keys:** copy the project URL and the publishable (anon) key into `.env` (see `.env.example`), and set `VITE_SITE_URL` to the website's address. Put the same three values in the hosting's environment variables, then rebuild and deploy. The security headers are in `public/_headers` (Netlify format) and name the Supabase address.

Security comes from the rules in `schema.sql`: anyone can read what the site shows; only accounts listed in `admins` can change anything. The publishable key is meant to be public.

### Good to know

- Once the database is connected, `products.ts` and `site.ts` are only the fallback, used if the database cannot be reached within 2 seconds. Edit in the admin, not in those files.
- The category list stays in `src/content/products.ts`; adding a new category is a code edit.
- Forgotten password: set a new one for the user under Authentication → Users.
- Supabase's free plan pauses projects after a period without activity; check its current terms, or use the paid plan, so the site never falls back to old content.

## Updating the site by hand (without the admin)

| What | Where |
| --- | --- |
| WhatsApp number, phone, Instagram, address, hours, Google Maps link, store photo, custom order answers, Our Story | `src/content/site.ts` |
| Categories and products (name, category, photo, description, price, WhatsApp message) | `src/content/products.ts` |
| Hero, two ways to buy, custom order and details photographs (SEYON's own) | `src/content/imagery.ts` |
| Colours, fonts, sizes, spacing | `src/styles/tokens.css` |
| Title and description in Google and link previews | `index.html` (business details for search follow the admin: `src/lib/search.ts`; the sitemap uses `VITE_SITE_URL`) |
| Font files and loading | `src/styles/fonts.css`, files in `public/fonts/` (Noto Serif Display, Jost; self-hosted, OFL) |

- Product photos go in `public/images/products/` (portrait, about 1200 × 1500, .webp or .jpg). Set `image: '/images/products/<file>'` on the product. Products without a photo show a marked "Photograph to be added" card.
- Any contact detail left as `''` is left off the page. The Visit section appears once there is an address, opening hours or a `storePhoto`. Nothing is invented.
- The 9 products in `products.ts` use photos from SEYON's Instagram. Their names describe the photos; rename them to the boutique's own names. Six are reel covers (360 px wide); swap in the original photos for sharper images.
- Every photograph on the page is SEYON's own, from its Instagram. The details band uses close crops of the original photos.
- The build writes the menu and landing screen into the page itself (`vite.config.ts`), so they show before the site's code arrives. If the landing photo changes, replace the tiny copy of it in `src/components/Hero.module.css` too.
