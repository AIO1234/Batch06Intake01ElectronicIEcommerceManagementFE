<template>
  <!-- Add GRN Form Component (Child of GRNModule/index.vue) -->
  <div class="pl-2 pr-2 mt-1">
    <v-container class="form pa-0">
      <v-form v-model="isFormValid">
        <v-row>
          <!-- REQUIRED: Approved Purchase Order Selector (BR-06) -->
          <v-col cols="12" md="6">
            <label class="label">
              Purchase Order (PO) <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.po_id"
              :items="purchaseOrders"
              item-title="po_id"
              item-value="po_id"
              variant="outlined"
              density="comfortable"
              placeholder="Select Approved PO"
              :rules="[required]"
              @update:model-value="onPOSelected"
            ></v-select>
          </v-col>

          <!-- Auto-filled Supplier Name -->
          <v-col cols="12" md="6">
            <label class="label">Supplier Name</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.supplier_name"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
              placeholder="Auto-filled from PO"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- Auto-filled Product & SKU -->
          <v-col cols="12" md="8">
            <label class="label">Product / Item</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.product_name"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
              placeholder="Auto-filled from PO"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="4">
            <label class="label">Ordered Qty</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.ordered_qty"
              type="number"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Received Qty & Rejected Qty (BR-07 & FR-09.5, FR-09.6) -->
          <v-col cols="12" md="4">
            <label class="label">
              Received Qty <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model.number="form.received_qty"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[required, positiveQty]"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="4">
            <label class="label">
              Rejected / Damaged Qty
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model.number="form.rejected_qty"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[validRejectedQty]"
            ></v-text-field>
          </v-col>

          <!-- Auto-Calculated Accepted Qty (FR-09.7) -->
          <v-col cols="12" md="4">
            <label class="label">Accepted Qty (Auto)</label>
            <div class="mt-2"></div>
            <v-text-field
              :model-value="acceptedQty"
              type="number"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="green-lighten-5"
            ></v-text-field>
          </v-col>

          <!-- Discrepancy Alert Banner (FR-09.10) -->
          <v-col cols="12" v-if="form.po_id && discrepancyMessage">
            <v-alert type="warning" variant="tonal" density="compact" class="mb-1">
              {{ discrepancyMessage }}
            </v-alert>
          </v-col>

          <!-- REQUIRED: Receiving Date & Staff Member (FR-09.3) -->
          <v-col cols="12" md="6">
            <label class="label">
              Received Date <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.received_date"
              type="date"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">
              Receiving Staff <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.received_by"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- OPTIONAL: Receiving Notes (FR-09.11) -->
          <v-col cols="12">
            <label class="label">
              Receiving Notes / Discrepancy Remarks
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.notes"
              variant="outlined"
              density="comfortable"
              rows="2"
              placeholder="Optional delivery note, damage details, or invoice reference..."
            ></v-textarea>
          </v-col>

          <!-- Option to Approve & Post Immediately -->
          <v-col cols="12" class="py-0">
            <v-checkbox
              v-model="form.approve_immediately"
              label="Approve GRN &amp; immediately add accepted units to Inventory stock"
              color="primary"
              density="compact"
              hide-details
            ></v-checkbox>
          </v-col>

          <!-- Submit Button -->
          <v-col cols="12" class="mt-2">
            <v-btn
              variant="none"
              block
              class="submit_button"
              :disabled="!isFormValid"
              @click="storeGRN()"
            >
              <span class="text">
                {{ form.approve_immediately ? "Save, Approve & Post Stock" : "Save GRN as Pending" }}
              </span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
import { inventoryState } from "@/services/inventoryData";
import { supplierStore } from "@/services/supplierData";

export default {
  name: "AddGRN",
  emits: ["closeForm", "saved"],

  data() {
    return {
      isFormValid: false,
      form: {
        po_id: null,
        supplier_name: "",
        sku: "",
        product_name: "",
        ordered_qty: 0,
        received_qty: 0,
        rejected_qty: 0,
        received_date: new Date().toISOString().slice(0, 10),
        received_by: "Dinitha Navanith",
        notes: "",
        approve_immediately: true,
      },
    };
  },

  computed: {
    // Combine legacy inventory POs with live GRN-ready POs approved in the Purchase Order module
    purchaseOrders() {
      const livePOs = supplierStore.purchaseOrders
        .filter((po) => po.availableForInventory && po.status !== "Cancelled")
        .flatMap((po) =>
          (po.items || []).map((item, idx) => ({
            po_id:
              po.items.length > 1 ? `${po.poNumber} (${item.sku})` : po.poNumber,
            supplier_name: po.supplierName,
            sku: item.sku,
            product_name: item.productName,
            ordered_qty: Number(item.quantity || 0),
            _key: `${po.poNumber}-${idx}`,
          }))
        );
      return [...livePOs, ...inventoryState.purchaseOrders];
    },

    // Calculate accepted quantity separately from rejected quantity (FR-09.7)
    acceptedQty() {
      const rec = Number(this.form.received_qty || 0);
      const rej = Number(this.form.rejected_qty || 0);
      return rec - rej > 0 ? rec - rej : 0;
    },

    // Show live discrepancy warning if partial delivery or damaged goods exist (FR-09.10)
    discrepancyMessage() {
      const ord = Number(this.form.ordered_qty || 0);
      const rec = Number(this.form.received_qty || 0);
      const rej = Number(this.form.rejected_qty || 0);
      const msgs = [];
      if (rec < ord) msgs.push(`Partial Delivery: ${ord - rec} unit(s) still outstanding on ${this.form.po_id}.`);
      if (rej > 0) msgs.push(`${rej} unit(s) marked Rejected/Damaged and excluded from stock.`);
      return msgs.join(" ");
    },
  },

  methods: {
    required(v) {
      return (v !== null && v !== undefined && String(v).trim() !== "") || "Field is required";
    },
    positiveQty(v) {
      return (!isNaN(v) && Number(v) > 0) || "Received quantity must be at least 1";
    },
    validRejectedQty(v) {
      const rej = Number(v || 0);
      const rec = Number(this.form.received_qty || 0);
      if (isNaN(rej) || rej < 0) return "Cannot be negative";
      if (rej > rec) return "Rejected qty cannot exceed received qty";
      return true;
    },

    // Auto-fill supplier, SKU, product name, and ordered qty when a PO is selected
    onPOSelected(poId) {
      const po = this.purchaseOrders.find((p) => p.po_id === poId);
      if (po) {
        this.form.supplier_name = po.supplier_name;
        this.form.sku = po.sku;
        this.form.product_name = po.product_name;
        this.form.ordered_qty = po.ordered_qty;
        this.form.received_qty = po.ordered_qty;
        this.form.rejected_qty = 0;
      }
    },

    // Emit new GRN payload up to parent GRNModule/index.vue
    storeGRN() {
      if (!this.isFormValid) return;
      this.$emit("saved", {
        po_id: this.form.po_id,
        supplier_name: this.form.supplier_name,
        sku: this.form.sku,
        product_name: this.form.product_name,
        ordered_qty: Number(this.form.ordered_qty),
        received_qty: Number(this.form.received_qty),
        rejected_qty: Number(this.form.rejected_qty || 0),
        accepted_qty: this.acceptedQty,
        received_date: this.form.received_date,
        received_by: this.form.received_by.trim(),
        notes: this.form.notes ? this.form.notes.trim() : "",
        approve_immediately: this.form.approve_immediately,
      });
    },
  },
};
</script>
