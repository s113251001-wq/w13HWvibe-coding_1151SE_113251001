let draftItems = [];

async function loadProducts() {
  const category = document.getElementById("category-select").value;
  const keyword = document.getElementById("keyword-input").value.trim();

  const params = new URLSearchParams();
  params.set("active_only", "true");
  if (category && category !== "全部") {
    params.set("category", category);
  }
  if (keyword) {
    params.set("keyword", keyword);
  }

  const grid = document.getElementById("product-grid");
  grid.innerHTML = '<p class="catalogue-empty">載入中...</p>';

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    const products = await res.json();

    if (!products.length) {
      grid.innerHTML = '<p class="catalogue-empty">找不到符合條件的產品。</p>';
      return;
    }

    const useLead = products.length > 1;
    grid.innerHTML = products
      .map((p, index) => {
        const isLead = useLead && index === 0;
        const safeName = p.name.replace(/'/g, "\\'");
        const imgUrl = p.image_url.startsWith("/") ? p.image_url.slice(1) : p.image_url;
        return `
        <article class="product-entry${isLead ? " product-entry--lead" : ""}">
          <figure class="product-thumb">
            <img src="${imgUrl}" alt="${p.name}" width="640" height="480" loading="lazy" />
          </figure>
          <div class="product-body">
            <div class="product-meta">
              <span class="mono-id">${p.id}</span>
              <span class="cat-label">${p.category}</span>
            </div>
            <h3>${p.name}</h3>
            <p class="product-specs">${p.specs}</p>
            <div class="product-foot">
              <div class="price-text">NT$ ${p.price.toLocaleString()}</div>
              <div class="product-actions">
                <button type="button" class="btn btn--quiet btn--sm" onclick="addToDraft('${p.id}', '${safeName}', ${p.price})">加入暫存清單</button>
                <a href="inquiry.html?product=${encodeURIComponent(p.id)}" class="link-action">立即詢價</a>
              </div>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  } catch (err) {
    grid.innerHTML = `<p class="catalogue-error">載入產品失敗：${err.message}</p>`;
  }
}

function addToDraft(id, name, price) {
  draftItems.push({ id, name, price });
  renderDraftList();
}

function renderDraftList() {
  const ul = document.getElementById("draft-list");
  const countEl = document.getElementById("draft-count");
  const totalEl = document.getElementById("draft-total");

  if (countEl) {
    countEl.textContent = String(draftItems.length);
  }
  if (totalEl) {
    const sum = draftItems.reduce((acc, item) => acc + item.price, 0);
    totalEl.textContent = `NT$ ${sum.toLocaleString()}`;
  }

  if (!draftItems.length) {
    ul.innerHTML = '<li class="muted">尚未加入任何產品</li>';
    return;
  }
  ul.innerHTML = draftItems
    .map(
      (item, idx) => `
      <li>
        <span class="draft-item__main">
          <span class="mono-id">#${idx + 1} ${item.id}</span>
          <span>${item.name}</span>
        </span>
        <span class="draft-item__price">NT$ ${item.price.toLocaleString()}</span>
      </li>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderUserPanel();
  loadProducts();

  document.getElementById("btn-search").addEventListener("click", loadProducts);
  document.getElementById("category-select").addEventListener("change", loadProducts);
  document.getElementById("keyword-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      loadProducts();
    }
  });
});
