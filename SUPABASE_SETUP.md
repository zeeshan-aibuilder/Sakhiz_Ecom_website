# Supabase and Cloudinary setup

## Environment

If `.env` does not exist, copy `.env.example` to `.env`; otherwise merge its variable names into the existing file. Fill in the project values:

- Supabase: Project URL and the publishable/anon key.
- Admin: the email of the Supabase Auth user and the login username (`Zeeshan-002` by default).
- Cloudinary: cloud name and an unsigned upload preset.

Restart Vite after changing `.env`. Vite variables are bundled into the browser, so only use the Supabase publishable/anon key and Cloudinary unsigned preset here. Never put a Supabase `service_role` key or Cloudinary API secret in a `VITE_` variable.

## Supabase

1. Run `supabase/setup.sql` in the Supabase SQL Editor.
2. In Authentication, create the single admin user using the email in `VITE_ADMIN_EMAIL`. Set the initial temporary password there; do not add it to `.env` or source control.
3. Replace `admin@example.com` at the bottom of `supabase/setup.sql` with that email and run the two seed statements there. They allow-list the account and require a password update at first sign-in.
4. Sign in at `/admin` with `VITE_ADMIN_USERNAME` and the temporary password. The console will require a new password. Supabase Auth keeps that password and session across visits and devices.

The SQL enables RLS: storefront state is publicly readable, only the allow-listed admin can write it, visitors can submit orders, and only the admin can view/change orders.

## Cloudinary

Create an unsigned upload preset and set its name with the cloud name in `.env`. Restrict allowed formats, file size, and upload folder in the Cloudinary preset settings. The app uploads directly to Cloudinary; the API secret is not needed in the browser.
