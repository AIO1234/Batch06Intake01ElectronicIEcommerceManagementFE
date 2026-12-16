import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Reactive store for Staff / Employee Management (/admin/users)
// Note: Hidden System Maintenance Admin accounts are managed exclusively by authService
// and are intentionally excluded from the standard employee directory.
export const employeeStore = reactive({
  employees: [
    {
      id: 1,
      empCode: "EMP-001",
      name: "Dinitha Navanith",
      email: "dinitha@cartel.lk",
      phone: "+94 77 120 4501",
      role: "Admin",
      department: "Operations & Inventory",
      status: "Active",
      joinedDate: "2026-01-05",
    },
    {
      id: 2,
      empCode: "EMP-002",
      name: "S.K. Martenstyne (Shashi)",
      email: "shashi@cartel.lk",
      phone: "+94 71 230 9812",
      role: "Finance Staff",
      department: "Payments & Billing",
      status: "Active",
      joinedDate: "2026-01-12",
    },
    {
      id: 3,
      empCode: "EMP-003",
      name: "Timani & Tharushi",
      email: "procurement@cartel.lk",
      phone: "+94 76 445 2190",
      role: "Procurement Staff",
      department: "Suppliers & Purchase Orders",
      status: "Active",
      joinedDate: "2026-01-15",
    },
    {
      id: 4,
      empCode: "EMP-004",
      name: "Nasla",
      email: "nasla@cartel.lk",
      phone: "+94 77 891 3340",
      role: "Order Fulfillment",
      department: "Dispatch & Delivery",
      status: "Active",
      joinedDate: "2026-01-20",
    },
    {
      id: 5,
      empCode: "EMP-005",
      name: "Pranavan & Lilanth",
      email: "catalog@cartel.lk",
      phone: "+94 70 332 1189",
      role: "Catalog Manager",
      department: "Categories & Products",
      status: "Active",
      joinedDate: "2026-02-01",
    },
    {
      id: 6,
      empCode: "EMP-006",
      name: "Kapilan",
      email: "kapilan@cartel.lk",
      phone: "+94 75 619 7742",
      role: "Inventory Manager",
      department: "Warehouse & GRN",
      status: "Active",
      joinedDate: "2026-02-05",
    },
  ],
});

export function addEmployee(payload) {
  const nextId = employeeStore.employees.length
    ? Math.max(...employeeStore.employees.map((e) => e.id)) + 1
    : 1;
  const empCode = `EMP-${String(nextId).padStart(3, "0")}`;
  employeeStore.employees.unshift({
    id: nextId,
    empCode,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    role: payload.role || "Staff",
    department: payload.department || "Operations",
    status: payload.status || "Active",
    joinedDate: payload.joinedDate || new Date().toISOString().slice(0, 10),
  });
}

export function updateEmployee(id, payload) {
  const idx = employeeStore.employees.findIndex((e) => e.id === id);
  if (idx !== -1) {
    employeeStore.employees[idx] = {
      ...employeeStore.employees[idx],
      ...payload,
    };
  }
}

export function deleteEmployee(id) {
  const idx = employeeStore.employees.findIndex((e) => e.id === id);
  if (idx !== -1) {
    employeeStore.employees.splice(idx, 1);
  }
}

enablePersistence("cartel_store_employees", employeeStore);
