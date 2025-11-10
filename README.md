    Mitu CDF27 — Deploy-ready ZIP (FastGrow-like UI)

Files included:
- index.html
- dashboard.html
- admin.html
- assets/style.css
- js/firebase.js (your config)
- js/auth.js
- js/dashboard.js
- js/admin.js
- firestore.rules

Deploy steps:
1) Upload this ZIP to Netlify (Sites → Add new site → Deploy manually → Upload ZIP)
2) Firebase Console: enable Authentication (Email/Password), add Authorized Domain (your Netlify domain), create Firestore DB (test mode for now)
3) After users register, set one user's doc id = their email and add { role: 'admin' } to access admin panel
4) For production, update firestore.rules to restrict writes for admin-only

If you want, I can also (a) deploy to Netlify for you (if you provide access), or (b) walk you step-by-step to configure Firebase and test the app.
