
<script setup>
import { computed, ref } from 'app.vue'
import { Search, ChevronDown } from 'lucide-vue-next'

const search = ref('')
const category = ref('All categories')
const stockStatus = ref('All stock')

const products = ref([
  {
    name: 'Samsung 27" Curved Monitor',
    sku: 'MON-SAM-27C',
    category: 'Monitors',
    cost: 185,
    msrp: 245,
    stock: 4,
    total: 80,
    image: '🖥️'
  },
  {
    name: 'Dell UltraSharp 24"',
    sku: 'MON-DEL-U24',
    category: 'Monitors',
    cost: 220,
    msrp: 299,
    stock: 160,
    total: 240,
    image: '🖥️'
  },
  {
    name: 'Apple iPhone 15',
    sku: 'PHN-APL-IP15',
    category: 'Smartphones',
    cost: 620,
    msrp: 799,
    stock: 246,
    total: 300,
    image: '📱'
  },
  {
    name: 'Samsung Galaxy S24',
    sku: 'PHN-SAM-S24',
    category: 'Smartphones',
    cost: 580,
    msrp: 749,
    stock: 186,
    total: 260,
    image: '📱'
  },
  {
    name: 'Logitech MX Master 3S',
    sku: 'MOU-LOG-MX3',
    category: 'Accessories',
    cost: 68,
    msrp: 95,
    stock: 8,
    total: 100,
    image: '🖱️'
  },
  {
    name: 'Kingston 1TB SSD',
    sku: 'SSD-KIN-1TB',
    category: 'Storage',
    cost: 52,
    msrp: 79,
    stock: 6,
    total: 80,
    image: '💽'
  },
  {
    name: 'Lenovo ThinkPad E14',
    sku: 'LAP-LEN-E14',
    category: 'Laptops',
    cost: 650,
    msrp: 849,
    stock: 92,
    total: 120,
    image: '💻'
  }
])

const filteredProducts = computed(() => {
  return products.value.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.value.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.value.toLowerCase())

    const matchesCategory =
      category.value === 'All categories' ||
      p.category === category.value

    const matchesStock =
      stockStatus.value === 'All stock' ||
      (stockStatus.value === 'Low stock' && p.stock < 20) ||
      (stockStatus.value === 'In stock' && p.stock >= 20)

    return matchesSearch && matchesCategory && matchesStock
  })
})

const categories = [
  'All categories',
  'Monitors',
  'Laptops',
  'Smartphones',
  'Accessories',
  'Storage'
]
</script>

<template>
  <div class="page-container">

    <header class="page-header">
      <div>
        <h1>Products / SKUs</h1>
        <p>Every product, price and stock level in one view.</p>
      </div>

      <button class="primary-btn">+ Add product</button>
    </header>

    <section class="stats-grid">
      <div class="stat-card">
        <span>Total products</span>
        <h2>486</h2>
        <small>6 categories</small>
      </div>

      <div class="stat-card">
        <span>Active SKUs</span>
        <h2>624</h2>
        <small>98% published</small>
      </div>

      <div class="stat-card">
        <span>Inventory value</span>
        <h2>$842,600</h2>
        <small>Current valuation</small>
      </div>
    </section>

    <section class="content-card">

      <div class="toolbar">
        <div class="search-box">
          <Search :size="15" />
          <input
            v-model="search"
            placeholder="Search product or SKU..."
          />
        </div>

        <select v-model="category">
          <option v-for="item in categories" :key="item">
            {{ item }}
          </option>
        </select>

        <select v-model="stockStatus">
          <option>All stock</option>
          <option>In stock</option>
          <option>Low stock</option>
        </select>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Cost</th>
              <th>MSRP</th>
              <th>Stock level</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="product in filteredProducts"
              :key="product.sku"
            >
              <td>
                <div class="product-info">
                  <div class="product-image">
                    {{ product.image }}
                  </div>

                  <div>
                    <strong>{{ product.name }}</strong>
                    <small>{{ product.category }}</small>
                  </div>
                </div>
              </td>

              <td class="muted">{{ product.sku }}</td>
              <td>${{ product.cost.toFixed(2) }}</td>
              <td>${{ product.msrp.toFixed(2) }}</td>

              <td>
                <div
                  class="stock-text"
                  :class="{ low: product.stock < 20 }"
                >
                  {{ product.stock }} / {{ product.total }} units
                </div>

                <div class="progress">
                  <div
                    :class="{ danger: product.stock < 20 }"
                    :style="{
                      width: (product.stock / product.total * 100) + '%'
                    }"
                  ></div>
                </div>
              </td>
            </tr>

            <tr v-if="filteredProducts.length === 0">
              <td colspan="5" class="empty-state">
                No products found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        Showing {{ filteredProducts.length }} products
      </div>

    </section>
  </div>
</template>
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', sans-serif;
  background: #f4f5f9;
  color: #252936;
  font-size: 13px;
}

button, input, select {
  font: inherit;
}

button {
  cursor: pointer;
}

.app-layout {
  display: flex;
  min-height: 100vh;
}

/* SIDEBAR */

.sidebar {
  width: 255px;
  min-width: 255px;
  background: #17191f;
  color: #a5a9b5;
  padding: 25px 16px;
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
  color: white;
}

.brand-icon {
  width: 35px;
  height: 35px;
  background: linear-gradient(135deg, #fff, #2468ff);
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #17191f;
  font-weight: 800;
  font-size: 20px;
}

.brand h2 {
  font-size: 19px;
  letter-spacing: 2px;
}

.brand small {
  font-size: 8px;
  letter-spacing: 1px;
  color: #9298a7;
}

.workspace {
  margin-bottom: 25px;
}

.sidebar small {
  font-size: 9px;
  color: #727887;
}

.workspace-select {
  background: #292c35;
  color: white;
  padding: 13px;
  border-radius: 8px;
  margin-top: 9px;
  font-size: 11px;
}

.nav-section {
  margin-bottom: 20px;
}

.nav-section > small {
  display: block;
  margin-bottom: 9px;
}

.nav-section a {
  display: block;
  color: #b9bdc8;
  padding: 11px 12px;
  margin-bottom: 3px;
  border-radius: 7px;
  font-size: 11px;
  cursor: pointer;
  transition: .2s;
}

.nav-section a:hover {
  background: #282d38;
  color: white;
}

.nav-section a.active {
  background: #1680df;
  color: white;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid #30333d;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: white;
  font-size: 10px;
}

/* MAIN CONTENT */

.main-content {
  flex: 1;
  min-width: 0;
  padding: 32px;
  overflow-x: hidden;
}

.page-container {
  max-width: 1450px;
  margin: auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
}

.page-header p,
.category-heading p {
  margin-top: 7px;
  color: #89909f;
  font-size: 12px;
}

.primary-btn {
  background: #1678d5;
  color: white;
  border: none;
  padding: 12px 17px;
  border-radius: 8px;
  font-weight: 600;
  transition: .2s;
}

.primary-btn:hover {
  background: #0866bd;
}

/* STAT CARDS */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 22px;
}

.stat-card {
  background: white;
  border: 1px solid #e9ebf0;
  border-radius: 14px;
  padding: 22px;
  position: relative;
  box-shadow: 0 3px 12px rgba(20, 30, 60, .03);
}

.stat-card span {
  color: #9299a8;
  font-size: 11px;
}

.stat-card h2 {
  margin-top: 9px;
  font-size: 25px;
}

.stat-card small {
  position: absolute;
  right: 18px;
  top: 35px;
  font-size: 9px;
  color: #89909f;
}

/* CONTENT CARD */

.content-card {
  background: white;
  border: 1px solid #e8eaf0;
  border-radius: 15px;
  padding: 22px;
  box-shadow: 0 4px 15px rgba(20, 30, 60, .03);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e7e9ee;
  border-radius: 9px;
  padding: 0 12px;
  height: 42px;
  width: 290px;
  color: #747c8c;
}

.search-box input {
  width: 100%;
  outline: none;
  border: none;
  background: transparent;
  font-size: 11px;
}

.toolbar select,
.modal select {
  height: 42px;
  border: 1px solid #e7e9ee;
  border-radius: 9px;
  padding: 0 13px;
  outline: none;
  background: white;
  color: #3c4350;
  font-size: 11px;
}

/* TABLE */

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}

thead {
  background: #f5f6f9;
}

th {
  font-size: 10px;
  font-weight: 500;
  color: #828a99;
  padding: 15px 12px;
}

td {
  padding: 17px 12px;
  border-bottom: 1px solid #edf0f4;
  font-size: 11px;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 13px;
}

.product-info strong {
  display: block;
  font-size: 11px;
  font-weight: 600;
}

.product-info small {
  display: block;
  margin-top: 5px;
  color: #9299a8;
  font-size: 10px;
}

.product-image {
  width: 43px;
  height: 43px;
  border-radius: 8px;
  background: #f2f4f8;
  display: grid;
  place-items: center;
  font-size: 21px;
}

.muted {
  color: #8a91a0;
}

.stock-text {
  font-size: 10px;
  margin-bottom: 7px;
  color: #4b5565;
}

.stock-text.low {
  color: #ed5353;
}

.progress {
  height: 4px;
  width: 100px;
  background: #e9edf2;
  border-radius: 10px;
  overflow: hidden;
}

.progress div {
  height: 100%;
  background: #1682df;
  border-radius: 10px;
}

.progress div.danger {
  background: #ed5b5b;
}

.table-footer {
  padding-top: 18px;
  color: #858d9b;
  font-size: 11px;
}

/* CATEGORY PAGE */

.category-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.category-heading h2 {
  font-size: 20px;
}

.category-toolbar {
  margin-bottom: 16px;
}

.category-toolbar .search-box {
  width: 300px;
}

.export-btn {
  margin-left: auto;
  background: white;
  border: 1px solid #e6e9ef;
  padding: 12px 16px;
  border-radius: 8px;
}

.category-table td {
  padding: 20px 12px;
}

.category-table td:nth-child(3) {
  color: #858d9c;
  font-size: 10px;
}

.status {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 10px;
}

.status.active {
  background: #e6f9f0;
  color: #11945b;
}

.status.inactive {
  background: #eff0f3;
  color: #737b89;
}

.actions {
  display: flex;
  gap: 12px;
}

.actions button {
  border: none;
  background: transparent;
  color: #1678d5;
  font-size: 10px;
}

.actions .delete-action {
  color: #e34d4d;
}

.notice {
  background: #f5f7fa;
  border-radius: 9px;
  padding: 16px;
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.notice strong {
  font-size: 11px;
}

.notice small {
  color: #838b9a;
  font-size: 10px;
}

/* MODAL */

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 25, 35, .45);
  display: grid;
  place-items: center;
  z-index: 10;
  padding: 20px;
}

.modal {
  background: white;
  width: 100%;
  max-width: 440px;
  border-radius: 14px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal h2 {
  font-size: 19px;
  margin-bottom: 10px;
}

.modal label {
  font-size: 11px;
  font-weight: 600;
}

.modal input {
  height: 40px;
  border: 1px solid #e4e7ed;
  border-radius: 7px;
  padding: 10px;
  outline-color: #1680df;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 15px;
}

.cancel-btn {
  background: white;
  border: 1px solid #e4e7ed;
  padding: 10px 15px;
  border-radius: 8px;
}

/* RESPONSIVE */

@media (max-width: 900px) {
  .sidebar {
    width: 210px;
    min-width: 210px;
  }

  .main-content {
    padding: 20px;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 650px) {
  .sidebar {
    width: 65px;
    min-width: 65px;
    padding: 15px 8px;
  }

  .brand {
    justify-content: center;
  }

  .brand > div:last-child,
  .workspace,
  .nav-section > small,
  .nav-section a:not(.active),
  .sidebar-footer {
    display: none;
  }

  .nav-section a {
    font-size: 0;
    text-align: center;
    padding: 14px 5px;
  }

  .nav-section a.active {
    font-size: 0;
  }

  .main-content {
    padding: 15px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .page-header h1 {
    font-size: 19px;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .search-box {
    width: 100%;
  }

  .category-heading {
    align-items: flex-start;
    gap: 12px;
  }

  .content-card {
    padding: 13px;
  }
}
</style>