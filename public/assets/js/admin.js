'use strict';

(function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg, type = 'info') {
    if (window.SchoolToast) window.SchoolToast(msg, type);
  }

  // ---------------------------------------------------------------------------
  // Admin Login Form
  // ---------------------------------------------------------------------------
  const loginForm = document.getElementById('admin-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('admin-login-error');
      errEl.classList.add('hidden');
      const username = document.getElementById('admin-user').value.trim();
      const password = document.getElementById('admin-pass').value;
      try {
        const recaptcha_token =
          typeof window.getRecaptchaToken === 'function'
            ? await window.getRecaptchaToken('admin_login')
            : '';
        let hidden = loginForm.querySelector('input[name="recaptcha_token"]');
        if (!hidden) {
          hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = 'recaptcha_token';
          loginForm.appendChild(hidden);
        }
        hidden.value = recaptcha_token;
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, recaptcha_token }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Invalid credentials');
        window.location.href = '/admin';
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // Admin Dashboard Logic
  // ---------------------------------------------------------------------------
  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await fetch('/api/admin/logout', { method: 'POST' });
      window.location.href = '/admin';
    });
  }

  // Tab switching
  const tabs = document.querySelectorAll('.admin-tab');
  const panels = document.querySelectorAll('.admin-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach((t) => {
        const active = t === tab;
        t.className = active
          ? 'admin-tab rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-ivory'
          : 'admin-tab rounded-xl border border-ivory-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-gold';
      });
      panels.forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${target}`));
    });
  });

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    if (res.status === 401) {
      window.location.reload();
      return null;
    }
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Request failed');
    return json;
  }

  let cachedBlogs = [];

  async function loadAll() {
    try {
      const [stats, admissions, contacts, gdpr, blogs, staffData] = await Promise.all([
        api('/api/admin/stats'),
        api('/api/admin/admissions'),
        api('/api/admin/contacts'),
        api('/api/admin/gdpr'),
        api('/api/admin/blogs'),
        api('/api/admin/staff'),
      ]);
      if (!stats) return;

      document.getElementById('stat-admissions').textContent = stats.admissionsTotal;
      document.getElementById('stat-admissions-new').textContent = `${stats.admissionsNew} new`;
      document.getElementById('stat-contacts').textContent = stats.contactsTotal;
      document.getElementById('stat-contacts-new').textContent = `${stats.contactsNew} new`;
      document.getElementById('stat-staff').textContent = stats.staffTotal;
      document.getElementById('stat-management').textContent = `${stats.managementTotal} management`;
      document.getElementById('stat-gdpr').textContent = stats.gdprTotal;
      document.getElementById('stat-gdpr-pending').textContent = `${stats.gdprPending} pending`;
      document.getElementById('stat-blogs').textContent = stats.blogsPublished;
      document.getElementById('stat-consents').textContent = stats.consentsTotal;

      renderAdmissions(admissions.items || []);
      renderContacts(contacts.items || []);
      renderStaff(staffData.management || [], staffData.staff || []);
      renderGdpr(gdpr.items || []);
      cachedBlogs = blogs.items || [];
      renderBlogs(cachedBlogs);
    } catch (err) {
      toast(err.message || 'Failed to load dashboard', 'error');
    }
  }

  function renderAdmissions(rows) {
    const tbody = document.getElementById('admissions-tbody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="px-4 py-8 text-center text-ink-muted">No admission enquiries yet.</td></tr>';
      return;
    }
    tbody.innerHTML = rows
      .map(
        (r) => `<tr class="hover:bg-ivory/60">
          <td class="px-4 py-3 font-mono text-xs font-bold text-navy whitespace-nowrap">${esc(r.reference_id)}<div class="text-[11px] font-sans font-normal text-ink-muted">${esc(r.created_at.slice(0, 10))}</div></td>
          <td class="px-4 py-3"><div class="font-bold text-navy">${esc(r.full_name)}</div><div class="text-xs text-ink-muted">${esc(r.email)}</div>${r.guardian_name ? `<div class="text-[11px] text-ink-muted">Guardian: ${esc(r.guardian_name)}</div>` : ''}</td>
          <td class="px-4 py-3 text-xs"><div class="font-semibold text-navy">${esc(r.contact)}</div><div class="text-ink-muted max-w-xs">${esc(r.address)}</div></td>
          <td class="px-4 py-3 text-xs"><div class="font-semibold text-teal-campus">${esc(r.class_applying)}</div><div class="text-ink-muted">${esc(r.stream)}</div></td>
          <td class="px-4 py-3">
            <select data-adm-status="${r.id}" class="rounded-lg border border-ivory-line bg-white px-2.5 py-1 text-xs font-semibold text-navy">
              ${['new', 'contacted', 'scheduled', 'enrolled', 'closed']
                .map((s) => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </td>
          <td class="px-4 py-3">
            <button data-adm-del="${r.id}" type="button" class="text-xs font-bold text-red-600 hover:underline">Delete</button>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-adm-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await api(`/api/admin/admissions/${sel.getAttribute('data-adm-status')}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: sel.value }),
        });
        toast('Status updated', 'success');
        loadAll();
      });
    });
    tbody.querySelectorAll('[data-adm-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this enquiry permanently?')) return;
        await api(`/api/admin/admissions/${btn.getAttribute('data-adm-del')}`, { method: 'DELETE' });
        toast('Enquiry deleted', 'success');
        loadAll();
      });
    });
  }

  function renderContacts(rows) {
    const tbody = document.getElementById('contacts-tbody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-8 text-center text-ink-muted">No contact messages yet.</td></tr>';
      return;
    }
    tbody.innerHTML = rows
      .map(
        (r) => `<tr class="hover:bg-ivory/60">
          <td class="px-4 py-3 font-mono text-xs font-bold text-navy whitespace-nowrap">${esc(r.reference_id)}<div class="text-[11px] font-sans font-normal text-ink-muted">${esc(r.created_at.slice(0, 10))}</div></td>
          <td class="px-4 py-3 text-xs"><div class="font-bold text-navy">${esc(r.full_name)}</div><div class="text-ink-muted">${esc(r.email)} · ${esc(r.contact)}</div><div class="text-ink-muted">${esc(r.address)}</div></td>
          <td class="px-4 py-3 text-xs max-w-sm"><div class="font-bold text-teal-campus">${esc(r.subject)}</div><div class="text-ink-muted mt-0.5">${esc(r.message)}</div></td>
          <td class="px-4 py-3">
            <select data-cnt-status="${r.id}" class="rounded-lg border border-ivory-line bg-white px-2.5 py-1 text-xs font-semibold text-navy">
              ${['new', 'read', 'replied', 'archived']
                .map((s) => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </td>
          <td class="px-4 py-3">
            <button data-cnt-del="${r.id}" type="button" class="text-xs font-bold text-red-600 hover:underline">Delete</button>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-cnt-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await api(`/api/admin/contacts/${sel.getAttribute('data-cnt-status')}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: sel.value }),
        });
        toast('Message status updated', 'success');
        loadAll();
      });
    });
    tbody.querySelectorAll('[data-cnt-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this message?')) return;
        await api(`/api/admin/contacts/${btn.getAttribute('data-cnt-del')}`, { method: 'DELETE' });
        toast('Message deleted', 'success');
        loadAll();
      });
    });
  }

  function renderStaff(management, staff) {
    const tbody = document.getElementById('staff-tbody');
    if (!tbody) return;
    const deptLabel = {
      high_school: 'High School Teaching',
      junior_college: 'Junior College Teaching',
      non_teaching: 'Non-Teaching',
    };
    const mgmtRows = management.map(
      (m) => `<tr class="bg-gold-pale/40">
        <td class="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gold">Management Committee</td>
        <td class="px-4 py-2.5 font-bold text-navy">${esc(m.name)}</td>
        <td class="px-4 py-2.5 text-xs font-semibold text-navy">${esc(m.designation)}</td>
        <td class="px-4 py-2.5 text-xs text-ink-muted">Bharat Education Society, Arvi</td>
      </tr>`
    );
    const staffRows = staff.map(
      (s) => `<tr class="hover:bg-ivory/60">
        <td class="px-4 py-2.5 text-xs font-semibold text-teal-campus">${esc(deptLabel[s.department] || s.department)}</td>
        <td class="px-4 py-2.5 font-bold text-navy">${esc(s.name)}</td>
        <td class="px-4 py-2.5 text-xs font-semibold text-gold">${esc(s.designation)}</td>
        <td class="px-4 py-2.5 text-xs text-ink-muted">${esc(s.subject_role)}</td>
      </tr>`
    );
    tbody.innerHTML = [...mgmtRows, ...staffRows].join('');
  }

  function renderGdpr(rows) {
    const tbody = document.getElementById('gdpr-tbody');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-8 text-center text-ink-muted">No GDPR requests logged.</td></tr>';
      return;
    }
    tbody.innerHTML = rows
      .map(
        (r) => `<tr class="hover:bg-ivory/60">
          <td class="px-4 py-3 font-mono text-xs font-bold text-navy whitespace-nowrap">${esc(r.reference_id)}</td>
          <td class="px-4 py-3 text-xs"><div class="font-bold text-navy">${esc(r.full_name)}</div><div class="text-ink-muted">${esc(r.email)}</div></td>
          <td class="px-4 py-3 text-xs font-bold uppercase text-gold">${esc(r.request_type)}</td>
          <td class="px-4 py-3 text-xs text-ink-muted max-w-sm">${esc(r.details || '—')}</td>
          <td class="px-4 py-3">
            <select data-gdpr-status="${r.id}" class="rounded-lg border border-ivory-line bg-white px-2.5 py-1 text-xs font-semibold text-navy">
              ${['pending', 'in_progress', 'completed']
                .map((s) => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-gdpr-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await api(`/api/admin/gdpr/${sel.getAttribute('data-gdpr-status')}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: sel.value }),
        });
        toast('GDPR request updated', 'success');
        loadAll();
      });
    });
  }

  function renderBlogs(rows) {
    const tbody = document.getElementById('blogs-tbody');
    tbody.innerHTML = rows
      .map(
        (b) => `<tr class="hover:bg-ivory/60">
          <td class="px-4 py-3"><div class="font-bold text-navy">${esc(b.title)}</div><a href="/blogs/${esc(b.slug)}" target="_blank" class="text-xs text-teal-campus hover:underline">/blogs/${esc(b.slug)}</a></td>
          <td class="px-4 py-3 text-xs font-semibold text-navy">${esc(b.category)}</td>
          <td class="px-4 py-3"><span class="rounded-full px-2.5 py-1 text-[11px] font-bold ${b.published ? 'bg-teal-mint text-teal-campus' : 'bg-ivory-warm text-ink-muted'}">${b.published ? 'Published' : 'Draft'}</span></td>
          <td class="px-4 py-3 text-xs text-ink-muted">${esc(b.published_at)}</td>
          <td class="px-4 py-3 space-x-3 whitespace-nowrap">
            <button data-blog-edit="${b.id}" type="button" class="text-xs font-bold text-teal-campus hover:underline">Edit</button>
            <button data-blog-del="${b.id}" type="button" class="text-xs font-bold text-red-600 hover:underline">Delete</button>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-blog-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = cachedBlogs.find((x) => String(x.id) === btn.getAttribute('data-blog-edit'));
        if (!b) return;
        openBlogEditor(b);
      });
    });
    tbody.querySelectorAll('[data-blog-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this blog article permanently?')) return;
        await api(`/api/admin/blogs/${btn.getAttribute('data-blog-del')}`, { method: 'DELETE' });
        toast('Blog deleted', 'success');
        loadAll();
      });
    });
  }

  const blogForm = document.getElementById('blog-editor-form');
  const newBlogBtn = document.getElementById('new-blog-btn');
  const cancelBlogBtn = document.getElementById('blog-cancel-btn');

  function openBlogEditor(post = null) {
    document.getElementById('blog-id').value = post ? post.id : '';
    document.getElementById('blog-editor-title').textContent = post ? 'Edit SEO Blog Post' : 'New SEO Blog Post';
    document.getElementById('blog-title').value = post?.title || '';
    document.getElementById('blog-slug').value = post?.slug || '';
    document.getElementById('blog-meta-title').value = post?.meta_title || '';
    document.getElementById('blog-category').value = post?.category || 'Local Education';
    document.getElementById('blog-meta-desc').value = post?.meta_description || '';
    document.getElementById('blog-meta-keywords').value = post?.meta_keywords || '';
    document.getElementById('blog-cover').value = post?.cover_image || 'assets/images/campus-hero.svg';
    document.getElementById('blog-alt').value = post?.cover_alt || '';
    document.getElementById('blog-excerpt').value = post?.excerpt || '';
    document.getElementById('blog-content').value = post?.content || '';
    document.getElementById('blog-published').checked = post ? Boolean(post.published) : true;
    blogForm.classList.remove('hidden');
    blogForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (newBlogBtn) newBlogBtn.addEventListener('click', () => openBlogEditor(null));
  if (cancelBlogBtn) cancelBlogBtn.addEventListener('click', () => blogForm.classList.add('hidden'));

  if (blogForm) {
    blogForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('blog-id').value;
      const payload = {
        title: document.getElementById('blog-title').value.trim(),
        slug: document.getElementById('blog-slug').value.trim(),
        meta_title: document.getElementById('blog-meta-title').value.trim(),
        category: document.getElementById('blog-category').value.trim(),
        meta_description: document.getElementById('blog-meta-desc').value.trim(),
        meta_keywords: document.getElementById('blog-meta-keywords').value.trim(),
        cover_image: document.getElementById('blog-cover').value,
        cover_alt: document.getElementById('blog-alt').value.trim(),
        excerpt: document.getElementById('blog-excerpt').value.trim(),
        content: document.getElementById('blog-content').value.trim(),
        published: document.getElementById('blog-published').checked ? 1 : 0,
      };
      try {
        await api(id ? `/api/admin/blogs/${id}` : '/api/admin/blogs', {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        });
        blogForm.classList.add('hidden');
        toast(id ? 'Blog updated & sitemap refreshed!' : 'Blog published & added to sitemap!', 'success');
        loadAll();
      } catch (err) {
        toast(err.message, 'error');
      }
    });
  }

  loadAll();
})();
