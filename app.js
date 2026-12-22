(async function () {
  const loadJSON = async (path) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  };

  // Inject logo SVG
  const logoHost = document.getElementById("brand-logo");
  if (logoHost) {
    try {
      const r = await fetch("assets/svg/ip-logo.svg");
      if (r.ok) logoHost.innerHTML = await r.text();
    } catch (_) {}
  }

  // Portal view
  const servicesHost = document.getElementById("services-list");
  const adminHost = document.getElementById("admin-comm");
  if (servicesHost) {
    const catalog = await loadJSON("data/pqc-services.json");
    const countEl = document.getElementById("catalog-count");
    if (countEl) countEl.textContent = `${catalog.services.length} services (East Africa negotiable)`;
    servicesHost.innerHTML = catalog.services.map(s => `
      <article class="card">
        <h3>${s.id} &bull; ${s.name}</h3>
        <p>${s.summary}</p>
        <div class="price-tag">${s.pricing_ea} (Negotiable)</div>
      </article>
    `).join("");
  }
  if (adminHost) {
    const admin = await loadJSON("data/admin-comm.json");
    adminHost.innerHTML = `
      <h3>${admin.channel}</h3>
      <p><strong>Primary Relay:</strong> ${admin.primary_contact} &bull; <strong>Target Host:</strong> ${admin.deployment_target}</p>
      <p>${admin.sla_note}</p>
    `;
  }

  // Testimonials view
  const testHost = document.getElementById("testimonials-list");
  if (testHost) {
    const data = await loadJSON("data/testimonials.json");
    let currentFilter = "ALL";
    const render = () => {
      const rows = data.records.filter(r => currentFilter === "ALL" || r.status === currentFilter);
      testHost.innerHTML = rows.map(r => `
        <article class="card">
          <h3>Job Card: ${r.job_card_id}</h3>
          <p><strong>Client:</strong> ${r.client} &bull; <strong>Status:</strong> ${r.status}</p>
          <p>"${r.quote}"</p>
          <div class="price-tag">Ref: ${r.evidence_ref}</div>
        </article>
      `).join("");
    };
    document.querySelectorAll("[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter]").forEach(b => b.classList.remove("active-filter"));
        btn.classList.add("active-filter");
        currentFilter = btn.dataset.filter;
        render();
      });
    });
    render();
  }

  // Session call form
  const form = document.getElementById("session-call-form");
  if (form) {
    const catalog = await loadJSON("data/pqc-services.json");
    const select = document.getElementById("service-select");
    select.innerHTML = catalog.services.map(s => `<option value="${s.id}">${s.id} - ${s.name}</option>`).join("");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      payload.fsm_state = "IP_SERVICES";
      payload.submitted_at = new Date().toISOString();
      const out = document.getElementById("session-output");
      out.hidden = false;
      out.textContent = JSON.stringify(payload, null, 2);
    });
  }
})();
