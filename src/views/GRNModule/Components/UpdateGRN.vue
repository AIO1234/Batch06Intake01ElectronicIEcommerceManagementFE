<template>
  <!-- Update GRN Form Component (Child of GRNModule/Components/Table.vue) -->
  <div class="pl-2 pr-2 mt-1">
    <v-container class="form pa-0">
      <v-form v-model="isFormValid">
        <v-row>
          <v-col cols="12" md="6">
            <label class="label">GRN Number</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.grn_no"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">Purchase Order (PO)</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.po_id"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="4">
            <label class="label">Received Qty <span class="text-red">*</span></label>
            <div class="mt-2"></div>
            <v-text-field
              v-model.number="form.received_qty"
              type="number"
              variant="outlined"
              density="comfortable"
              :readonly="form.stock_posted"
              :bg-color="form.stock_posted ? 'grey-lighten-4' : ''"
              :rules="[required, positiveQty]"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="4">
            <label class="label">Rejected Qty</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model.number="form.rejected_qty"
              type="number"
              variant="outlined"
              density="comfortable"
              :readonly="form.stock_posted"
              :bg-color="form.stock_posted ? 'grey-lighten-4' : ''"
              :rules="[validRejectedQty]"
            ></v-text-field>
          </v-col>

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

          <v-col cols="12" md="6">
            <label class="label">Received Date <span class="text-red">*</span></label>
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
            <label class="label">Receiving Staff <span class="text-red">*</span></label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.received_by"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <v-col cols="12">
            <label class="label">Receiving Notes (Optional)</label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.notes"
              variant="outlined"
              density="comfortable"
              rows="2"
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-btn
              variant="none"
              block
              class="update_button"
              :disabled="!isFormValid"
              @click="updateGRN()"
            >
              <span class="text">Update GRN</span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "UpdateGRN",

  props: {
    selectedItem: {
      type: Object,
      default: () => ({}),
    },
  },

  emits: ["closeModal", "updated"],

  data() {
    return {
      isFormValid: false,
      form: {
        id: null,
        grn_no: "",
        po_id: "",
        supplier_name: "",
        sku: "",
        product_name: "",
        ordered_qty: 0,
        received_qty: 0,
        rejected_qty: 0,
        accepted_qty: 0,
        received_date: "",
        received_by: "",
        status: "",
        stock_posted: false,
        notes: "",
      },
    };
  },

  computed: {
    acceptedQty() {
      const rec = Number(this.form.received_qty || 0);
      const rej = Number(this.form.rejected_qty || 0);
      return rec - rej > 0 ? rec - rej : 0;
    },
  },

  // Copy prop into local form inside created() lifecycle hook
  created() {
    if (this.selectedItem) {
      this.form = { ...this.selectedItem };
    }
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

    updateGRN() {
      if (!this.isFormValid) return;
      this.$emit("updated", {
        ...this.form,
        received_qty: Number(this.form.received_qty),
        rejected_qty: Number(this.form.rejected_qty || 0),
        accepted_qty: this.acceptedQty,
      });
    },
  },
};
</script>
