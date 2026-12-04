# Sangeetha Makeup Artist — Luxury Website + Admin

A responsive, GitHub Pages-compatible public website with Firebase-powered content management.

## Included
- Luxury dark espresso / champagne-gold public website.
- Responsive mobile navigation, services, about, bridal gallery, packages, reviews and booking enquiry form.
- WhatsApp enquiry handoff to **+91 90424 68594**.
- Firebase Firestore-backed gallery, packages, testimonials and enquiries.
- Private email/password admin sign-in.
- Admin can upload, edit and delete gallery photos; edit packages and testimonials; view enquiries.
- GitHub Pages deployment (no build step).

## Important architecture note
GitHub Pages is static hosting; it cannot securely store uploads or protect admin data by itself. This project uses Firebase Authentication, Firestore and Storage for the private admin and persistent content. Do not use a fake front-end password or place service-account/private keys in this repository.

The existing booking/payment/staff/tithe manager is not replaced by this website. This is a separate public marketing site and enquiry manager. Connect the existing booking system separately if required.

## Setup

### 1. Create Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a Web App in Project settings.
3. Copy its web configuration into `firebase-config.js`.
4. Enable **Authentication → Sign-in method → Email/Password**.
5. Create your admin user in Authentication → Users. Use a private email address and a strong password.
6. Create a **Cloud Firestore** database.
7. Enable **Storage**.

### 2. Apply security rules
1. Firestore → Rules: paste `firestore.rules`.
2. Replace `REPLACE_WITH_YOUR_ADMIN_EMAIL` with the exact admin email you created.
3. Publish.
4. Storage → Rules: paste `storage.rules`.
5. Replace the same placeholder email and publish.

The public can read gallery/packages/reviews and submit enquiries. Only the exact admin email can read/manage enquiries and write content. Keep the admin email private.

### 3. Add the files to GitHub
1. Download and unzip this project.
2. Open your GitHub repository.
3. Recommended: create a separate repository named `sangeetha-makeup-website` so your existing booking manager stays untouched.
4. Upload all files from this folder to the repository root (not the ZIP itself).
5. Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save.
6. Wait for GitHub Pages to publish. Open the Pages URL.

You may also add these files in a `website/` folder in the existing repo, but GitHub Pages must be configured to publish that folder, and the existing root `index.html` should remain untouched.

### 4. Manage content
- Public site: `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`
- Admin: `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/admin.html`
- Sign in with the Firebase admin email/password.
- Upload JPG, PNG or WebP images (max 8 MB each). Prefer compressed images around 200–500 KB.
- Add gallery items, update package prices/descriptions and add real customer reviews.

### 5. Initial content
Reception Makeup: ₹10,000
Muhurtham Makeup: ₹5,000
WhatsApp: +91 90424 68594
Instagram: @sangeetha.makeup_artist_

Review package inclusions and travel terms before publishing; do not promise services not included.

## Before launch
- Replace the sample stock photography with Sangeetha's own bridal work and obtain each bride's permission.
- Check all package inclusions, artist bio and contact details.
- Test one enquiry from a different phone.
- Test admin login and photo upload.
- Keep Firebase billing alerts and usage limits enabled. Firebase free quotas may change; check current pricing for your project.
