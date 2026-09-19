# CoilGuard Motor Services — website

A multi-file, Firebase-backed version of the site built with responsive UI, comprehensive QA checklist compliance, and OWASP Top 10:2025 security hardening.

## File structure

```
coilguard-website/
├─ index.html              ← main landing page & booking section
├─ 404.html                ← custom branded 404 error page
├─ favicon.svg             ← SVG favicon
├─ css/
│  └─ styles.css           ← responsive tokens, layout, nameplates, table wrappers
├─ js/
│  ├─ firebase-config.js   ← YOUR Firebase project keys go here
│  ├─ data.js               ← motor types, symptoms, testimonials, business info
│  ├─ utils.js              ← HTML escaping, reference & phone validation
│  ├─ render.js              ← renders data-driven sections safely
│  ├─ nav.js                  ← header, mobile menu ARIA, smooth-scroll, Escape handling
│  ├─ wizard.js                ← 5-step booking flow, input sanitization, Firestore write
│  ├─ status.js                 ← reference status checker + contact form
│  └─ main.js                    ← initializes modules & dynamic copyright year
├─ firestore.rules          ← strict schema validation & deny-by-default access rules
├─ firebase.json            ← hosting, security headers (CSP, HSTS, X-Frame-Options)
└─ functions/                ← OPTIONAL — custom email/SMS cloud functions
   ├─ index.js
   └─ package.json           ← pinned dependency versions (OWASP A03 supply chain safety)
```

---

## Security Hardening (OWASP Top 10:2025 Standard)

1. **A01:2025 — Broken Access Control**: Deny-by-default in `firestore.rules`. Visitors cannot list, update, or delete records. Single-record lookup allowed only via exact unguessable reference code regex (`^CG-[A-Z0-9]{6}$`).
2. **A02:2025 — Security Misconfiguration**: Real HTTP security headers served in `firebase.json` (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`). Safe generic error messages displayed to users without stack traces.
3. **A03:2025 — Software Supply Chain Failures**: All pinned dependency versions in `functions/package.json` without wildcard floats. Official SDKs pulled from gstatic CDN.
4. **A04:2025 — Cryptographic Failures**: HTTPS enforced via HSTS headers. Client credentials in `js/firebase-config.js` only expose project identification keys; zero server secrets.
5. **A05:2025 — Injection & XSS**: Strict HTML escaping (`escapeHTML`) on all user-submitted text before inserting into DOM elements across booking steps, status checker, contact forms, and renderer.
6. **A06:2025 — Insecure Design**: Input field length boundaries (`maxlength`) enforced on all inputs (name, location, phone, message). Notification pipeline target hardcoded to business owner email (`BUSINESS.ownerNotifyEmail`).
7. **A07:2025 — Authentication Failures**: No client-side admin password storage or exposed endpoints.
8. **A08:2025 — Software & Data Integrity Failures**: Strict regex and format validation (`isValidRef`, `isValidPhone`) enforced client-side and server-side in Firestore rules.
9. **A09:2025 — Security Logging & Alerting**: Backend audit logs active in Google Cloud / Firebase console.
10. **A10:2025 — Exceptional Conditions**: Fail closed error handling across all async Firestore calls with user-friendly fallbacks.

---

## Part 1 — Get this running with your own Firebase project

1. **Create a project.** Go to [console.firebase.google.com](https://console.firebase.google.com) → *Add project*.
2. **Add a Web app.** In your new project → *Project settings* → *Your apps* → the `</>` icon.
3. **Paste config keys.** Copy those values into `js/firebase-config.js`, replacing the `YOUR_...` placeholders.
4. **Turn on Firestore.** In the console sidebar: *Build → Firestore Database → Create database*. Start in **production mode**.
5. **Deploy the security rules.**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init firestore
   firebase deploy --only firestore:rules
   ```
6. **Serve the site locally.**
   ```bash
   npx serve .
   ```
7. **Deploy to Hosting.**
   ```bash
   firebase deploy --only hosting
   ```

---

## Part 2 — Receiving Notifications

- **Trigger Email from Firestore**: Written documents in the `mail` collection are processed by the official Firebase extension to send alert emails to `BUSINESS.ownerNotifyEmail`.
- **Cloud Functions / Twilio**: `functions/index.js` provides optional SMS alert triggers for immediate technician notifications.
