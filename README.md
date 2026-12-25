<div align="center">

  <img src="public/assets/images/school-logo.png" alt="Model Highschool And Junior College" width="110" />

  <h1>Model Highschool And Junior College</h1>
  <p><strong>Official Full-Stack School Portal • Karanja Ghadge, Dist. Wardha (MH)</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Est.-1960-C89B3C?style=flat-square&labelColor=0F2A43" alt="Established 1960" />
    <img src="https://img.shields.io/badge/UDISE-27080501213-3B82F6?style=flat-square&labelColor=0F2A43" alt="UDISE Code" />
    <img src="https://img.shields.io/badge/Staff-61_Members-10B981?style=flat-square&labelColor=0F2A43" alt="61 Staff Members" />
    <img src="https://img.shields.io/badge/Node.js-22+-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/SQLite-Embedded-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/Render-Web_Service-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render" />
  </p>

  <br />

  <table>
    <tr>
      <td align="center"><strong>66+</strong><br /><sub>Years of Legacy</sub></td>
      <td align="center"><strong>61</strong><br /><sub>Staff Members</sub></td>
      <td align="center"><strong>3</strong><br /><sub>Jr. College Streams</sub></td>
      <td align="center"><strong>3</strong><br /><sub>Vocational Trades</sub></td>
      <td align="center"><strong>50+</strong><br /><sub>Campus Photos</sub></td>
    </tr>
  </table>

</div>

---

## 📌 Overview

Built for **Bharat Education Society, Arvi's** flagship institution in Karanja Ghadge, this web platform brings school academics, faculty discovery, campus life, news updates, and admission enquiries into one fast, secure, and mobile-first experience.

---

## 🎯 What's Inside

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>👥 Smart Staff Directory</h3>
      <ul>
        <li>Live search by name, role, or department</li>
        <li>Instant department filtering (<i>High School, Jr. College, Non-Teaching</i>)</li>
        <li><b>Cards ↔ Table</b> switcher, pagination & profile modal</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🖼️ Campus Gallery & Lightbox</h3>
      <ul>
        <li>Categorized real campus & event photography</li>
        <li>Lazy-loaded responsive grid for fast mobile loads</li>
        <li>Full-screen lightbox with keyboard arrows & swipe support</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📰 Blogs, News & Enquiries</h3>
      <ul>
        <li>SQLite-powered school blogs & announcements</li>
        <li>Validated Admission & Contact enquiry forms</li>
        <li>Protected <b>Admin Dashboard</b> for full CRUD control</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🔒 SEO, Compliance & Security</h3>
      <ul>
        <li>Dynamic <code>sitemap.xml</code>, <code>robots.txt</code> & JSON-LD Schema</li>
        <li>Privacy, Terms, Cookie Policy & GDPR consent modal</li>
        <li>XSS sanitization, path-traversal & redirect protection</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🧱 Architecture

| Layer | Choice |
| :--- | :--- |
| **UI & Styling** | Semantic HTML5, Tailwind CSS, Vanilla JS |
| **Server** | Node.js + Express (SSR templates in `src/views/`) |
| **Database** | SQLite (`data/school.db`) |
| **Hosting** | Render Web Service (`render.yaml`) |

---

## ⚡ Run Locally
<p>
    <a href="https://school-website-t1vc.onrender.com/" target="_blank">
      <img src="https://img.shields.io/badge/🌐_Live_Demo-Visit_Website-C89B3C?style=for-the-badge&labelColor=0F2A43" alt="Live Demo" />
    </a>
  </p>