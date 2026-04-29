const ui = {
  loadProductsBtn: document.getElementById("loadProductsBtn"),
  clearProductsBtn: document.getElementById("clearProductsBtn"),
  statusText: document.getElementById("statusText"),
  sourceText: document.getElementById("sourceText"),
  resultsMeta: document.getElementById("resultsMeta"),
  productsList: document.getElementById("productsList")
};

async function fetchProducts() {
  const response = await fetch("/api/products");
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Unable to fetch products");
  }

  return data;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderProducts(products) {
  if (!products) {
    ui.productsList.innerHTML = `
      <article class="post-card empty-state">
        <h3>No response to show</h3>
        <p>Use the button above to fetch data from the API.</p>
      </article>
    `;
    return;
  }

  const entries = Object.entries(products);
  ui.productsList.innerHTML = `
    <article class="post-card">
      <div class="post-top">
        <span class="post-id">REST API</span>
        <span class="post-user">Web Service</span>
      </div>
      <h3>External API Response</h3>
      <div class="response-list">
        ${entries
          .map(
            ([key, value]) => `
              <div class="response-row">
                <strong>${escapeHtml(key)}</strong>
                <span>${escapeHtml(typeof value === "object" ? JSON.stringify(value) : String(value))}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </article>
  `;
}

async function loadProducts() {
  ui.statusText.textContent = "Loading...";

  try {
    const data = await fetchProducts();
    ui.statusText.textContent = "Success";
    ui.sourceText.textContent = data.source;
    ui.resultsMeta.textContent = `Data loaded successfully from ${data.webServiceUrl} through ${data.restApiRoute}.`;
    renderProducts(data.result);
  } catch (error) {
    ui.statusText.textContent = "Failed";
    ui.resultsMeta.textContent = error.message;
    renderProducts(null);
  }
}

ui.loadProductsBtn.addEventListener("click", loadProducts);

ui.clearProductsBtn.addEventListener("click", () => {
  ui.statusText.textContent = "Ready";
  ui.resultsMeta.textContent = 'Click "Fetch Data" to load the response.';
  renderProducts(null);
});

renderProducts(null);
