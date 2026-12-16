import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Shared reactive store for Customers (/admin/customers)
// Persisted in localStorage and linked with Customer Orders (/admin/customer-orders)
export const customerStore = reactive({
  customers: [
    {
      id: 1,
      name: "Kirana Sankalpa",
      email: "kiranasankalpa@gmail.com",
      phone: "+94 77 123 4567",
      status: "Active",
    },
    {
      id: 2,
      name: "Kamala Silva",
      email: "kamala@example.com",
      phone: "+94 71 987 6543",
      status: "Active",
    },
    {
      id: 3,
      name: "Kasun Perera",
      email: "kasun.perera@gmail.com",
      phone: "+94 77 451 2290",
      status: "Active",
    },
    {
      id: 4,
      name: "Amaya Silva",
      email: "amaya.silva@outlook.com",
      phone: "+94 71 889 3412",
      status: "Active",
    },
  ],
});

enablePersistence("cartel_store_customers", customerStore);

export function addCustomerRecord(payload) {
  customerStore.customers.unshift({
    ...payload,
    id: Date.now(),
    status: payload.status || "Active",
  });
}

export function updateCustomerRecord(updated) {
  const idx = customerStore.customers.findIndex((c) => c.id === updated.id);
  if (idx !== -1) {
    customerStore.customers.splice(idx, 1, { ...updated });
  }
}

export function deleteCustomerRecord(id) {
  const idx = customerStore.customers.findIndex((c) => c.id === id);
  if (idx !== -1) {
    customerStore.customers.splice(idx, 1);
  }
}
