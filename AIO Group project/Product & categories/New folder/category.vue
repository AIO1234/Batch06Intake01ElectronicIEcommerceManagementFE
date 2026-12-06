
<script setup>
import { computed, ref } from 'app.vue'
import { Search } from 'lucide-vue-next'

const search = ref('')
const statusFilter = ref('All statuses')
const showModal = ref(false)
const editingId = ref(null)

const categories = ref([
  {
    id: 1,
    code: 'CAT-MON',
    name: 'Monitors',
    description: 'Desktop monitors, displays and screens',
    skus: 112,
    tax: 8,
    status: 'Active'
  },
  {
    id: 2,
    code: 'CAT-LAP',
    name: 'Laptops',
    description: 'Business notebooks and portable computers',
    skus: 164,
    tax: 8,
    status: 'Active'
  },
  {
    id: 3,
    code: 'CAT-PHN',
    name: 'Smartphones',
    description: 'Mobile devices and smart handsets',
    skus: 126,
    tax: 8,
    status: 'Active'
  },
  {
    id: 4,
    code: 'CAT-ACC',
    name: 'Accessories',
    description: 'Mice, keyboards, headsets and peripherals',
    skus: 142,
    tax: 8,
    status: 'Active'
  },
  {
    id: 5,
    code: 'CAT-STO',
    name: 'Storage',
    description: 'Solid state drives and storage devices',
    skus: 54,
    tax: 8,
    status: 'Active'
  },
  {
    id: 6,
    code: 'CAT-NET',
    name: 'Networking',
    description: 'Routers, switches and connectivity',
    skus: 26,
    tax: 8,
    status: 'Active'
  },
  {
    id: 7,
    code: 'CAT-LEG',
    name: 'Legacy items',
    description: 'Retired category with no linked SKUs',
    skus: 0,
    tax: 8,
    status: 'Inactive'
  }
])

const form = ref({
  code: '',
  name: '',
  description: '',
  tax: 8,
  status: 'Active'
})

const filteredCategories = computed(() => {
  return categories.value.filter(item => {
    const term = search.value.toLowerCase()

    const matchesSearch =
      item.name.toLowerCase().includes(term) ||
      item.code.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term)

    const matchesStatus =
      statusFilter.value === 'All statuses' ||
      item.status === statusFilter.value

    return matchesSearch && matchesStatus
  })
})

function openAdd() {
  editingId.value = null
  form.value = {
    code: '',
    name: '',
    description: '',
    tax: 8,
    status: 'Active'
  }
  showModal.value = true
}

function editCategory(item) {
  editingId.value = item.id
  form.value = { ...item }
  showModal.value = true
}

function saveCategory() {
  if (!form.value.name || !form.value.code) return

  if (editingId.value) {
    const index = categories.value.findIndex(
      item => item.id === editingId.value
    )
    categories.value[index] = {
      ...categories.value[index],
      ...form.value
    }
  } else {
    categories.value.push({
      ...form.value,
      id: Date.now(),
      skus: 0
    })
  }

  showModal.value = false
}

function deleteCategory(item) {
  if (item.skus > 0) {
    alert('Reassign linked SKUs before deleting this category.')
    return
  }

  if (confirm(`Delete ${item.name}?`)) {
    categories.value = categories.value.filter(
      c => c.id !== item.id
    )
  }
}

function exportCSV() {
  const header = ['Code', 'Name', 'Description', 'SKUs', 'Tax', 'Status']

  const rows = filteredCategories.value.map(item => [
    item.code,
    item.name,
    item.description,
    item.skus,
    item.tax + '%',
    item.status
  ])

  const csv = [header, ...rows]
    .map(row => row.map(value =>
      `"${String(value).replaceAll('"', '""')}"`
    ).join(','))
    .join('\n')

  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv' })
  )

  const link = document.createElement('a')
  link.href = url
  link.download = 'categories.csv'
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="page-container">

    <header class="page-header">
      <div>
        <h1>Categories Management</h1>
        <p>Organize your catalog and tax settings.</p>
      </div>

      <div class="header-actions">
        <button class="primary-btn" @click="openAdd">
          + Action
        </button>
      </div>
    </header>

    <div class="category-heading">
      <div>
        <h2>Categories</h2>
        <p>Manage category codes, tax rates and SKU organization.</p>
      </div>

      <button class="primary-btn" @click="openAdd">
        + Add category
      </button>
    </div>

    <section class="content-card">

      <div class="toolbar category-toolbar">

        <div class="search-box">
          <Search :size="15" />
          <input
            v-model="search"
            placeholder="Search code, name or description..."
          />
        </div>

        <select v-model="statusFilter">
          <option>All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>

        <button class="export-btn" @click="exportCSV">
          ↓ Export
        </button>

      </div>

      <div class="table-wrapper">
        <table class="category-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Description</th>
              <th>SKUs</th>
              <th>Tax %</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="item in filteredCategories"
              :key="item.id"
            >
              <td>{{ item.code }}</td>
              <td><strong>{{ item.name }}</strong></td>
              <td class="muted">{{ item.description }}</td>
              <td>{{ item.skus }}</td>
              <td>{{ item.tax }}%</td>

              <td>
                <span
                  class="status"
                  :class="item.status.toLowerCase()"
                >
                  {{ item.status }}
                </span>
              </td>

              <td>
                <div class="actions">
                  <button @click="editCategory(item)">
                    View
                  </button>

                  <button @click="editCategory(item)">
                    Edit
                  </button>

                  <button
                    class="delete-action"
                    @click="deleteCategory(item)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        {{ filteredCategories.length }} categories ·
        {{ categories.reduce((sum, c) => sum + c.skus, 0) }} SKUs
      </div>

      <div class="notice">
        <strong>Keep linked inventory safe</strong>
        <small>
          Categories with linked SKUs must be reassigned before deletion.
          Existing orders stay unchanged.
        </small>
      </div>

    </section>

    <!-- Add / Edit Modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">

        <h2>
          {{ editingId ? 'Edit category' : 'Add category' }}
        </h2>

        <label>Category code</label>
        <input v-model="form.code" placeholder="CAT-NEW" />

        <label>Category name</label>
        <input v-model="form.name" placeholder="Category name" />

        <label>Description</label>
        <input
          v-model="form.description"
          placeholder="Description"
        />

        <label>Tax rate (%)</label>
        <input
          v-model.number="form.tax"
          type="number"
        />

        <label>Status</label>
        <select v-model="form.status">
          <option>Active</option>
          <option>Inactive</option>
        </select>

        <div class="modal-actions">
          <button class="cancel-btn" @click="showModal = false">
            Cancel
          </button>

          <button class="primary-btn" @click="saveCategory">
            Save category
          </button>
        </div>

      </div>
    </div>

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