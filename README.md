# Model Highschool And Junior College, Karanja Ghadge

Official, SEO-first, GDPR-compliant web application for **Model Highschool And Junior College, Karanja Ghadge**, managed by **Bharat Education Society, Arvi** (Established **1960**).

- **Address:** Court Road, Karanja Ghadge, Dist. Wardha, Maharashtra – 442203
- **UDISE No.:** `27080501213`
- **Official Email:** `model.principal@rediffmail.com`
- **Tech Stack:** HTML5, Tailwind CSS, Vanilla JavaScript, Node.js (`>=22.13.0`), SQLite (`node:sqlite`)
- **Deployment:** Render-ready (`render.yaml`, `.node-version`, `/health`)

---

## Programs & Official Directory

### Education Offered
- **School:** Up to 10th Standard
- **Junior College:** Arts, Commerce, and Science
- **HSC Vocational Courses:** Electrical Technology, Construction Technology, and Automobile Technology

### SQLite-Backed Management & Staff Directory (`/staff` & `/about`)
- **Management Committee:** 3 members (`Late Adv. Dilip N. Kale`, `Adv. Shobha D. Kale`, `Mr. Sandip D. Kale`)
- **High School Teaching Staff:** 27 members (led by Principal `Shri V. B. Kahare`)
- **Junior College Teaching Staff:** 24 members (`JCT`)
- **Non-Teaching Staff:** 10 members (Administration, Accounts & Fees, Scholarship, Library Management, Science Labs, General Services)
- **Total:** **61 Staff Members** + **3 Management Committee Members** = **64 records**

---

## Key Features
- **Public Pages (SSR for peak Google & Bing SEO):**
  - `/` — Home (Est. 1960 stats, Academic & HSC Vocational showcase, Management preview, Facilities, Latest Blogs, FAQs)
  - `/about` — Complete school history, Management Committee profiles, Principal's Message (`Shri V. B. Kahare`), Staff overview, Facilities & Events
  - `/academics` — School (Up to 10th), Arts, Commerce, Science & HSC Vocational Courses (Electrical, Construction, Automobile Technology)
  - `/staff` — Live searchable & filterable Management & Staff Directory (61 staff + 3 management) with Cards / Table view toggle
  - `/admissions` — Admission Enquiry Form (persisted to SQLite with tracking ID `ADM-YYYY-XXXXXX`)
  - `/contact` — Official contact info, UDISE, email, Contact Form (`MSG-YYYY-XXXXXX`), and OpenStreetMap embed
  - `/blogs` — 7 SEO-optimized educational & vocational blog articles (auto-synced with `/sitemap.xml`)
- **SEO & Performance:** Unique meta titles/descriptions/keywords, canonical URLs, Open Graph & Twitter Cards, Local SEO geo tags, JSON-LD `@graph` (`School`, `EducationalOrganization`, `LocalBusiness`, `WebSite`, `BreadcrumbList`, `FAQPage`, `BlogPosting`, `ItemList` directory), dynamic `/sitemap.xml`, allow-all `/robots.txt`, Gzip & ETag caching.
- **Compliance:** `/terms-and-conditions`, `/privacy-policy`, `/cookie-policy`, `/gdpr-compliance` (with live Data Subject Request form), and interactive Cookie Consent Banner + Preferences Modal.
- **Admin Portal (`/admin`):** Protected with `scrypt` hashed credentials and `HttpOnly; SameSite=Strict` cookies (`X-Robots-Tag: noindex, nofollow`). Manage Admissions (+ CSV export), Contact Messages (+ CSV export), Staff & Management Directory view (64 live records), GDPR queue, and SEO Blog CMS.

---

## Local Development

```bash
npm install
npm run build
npm run verify
npm start
```

Open `http://localhost:3000` (on Windows PowerShell use `npm.cmd`).

Default local admin login (override on Render via `ADMIN_USER` / `ADMIN_PASS`):
- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `Admin@MHJC2026`

---

## Deploy on Render

1. Push this repository to GitHub or GitLab.
2. In Render, choose **New + → Blueprint** and select the repo (`render.yaml` is preconfigured).
3. Render runs `npm run build` and `npm start` on Node `22.16.0`, checks `/health`, and sets `RENDER_EXTERNAL_URL` so canonical URLs, JSON-LD, `/sitemap.xml`, and `/robots.txt` automatically use your live HTTPS domain.
4. For persistent SQLite storage across redeploys on a paid plan, attach a Render Disk at `/var/data` and set `DB_PATH=/var/data/school.db`.
