<template>
  <!-- Update Payment Form Component (Child of PaymentModule/Components/Table.vue) -->
  <div class="pl-2 pr-2 mt-1">
    <v-container class="form pa-0">
      <v-form v-model="isFormValid">
        <v-row>
          <!-- Read-only Receipt & Order Info -->
          <v-col cols="12" md="6">
            <label class="label">Receipt Number</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.receipt_no"
              variant="outlined"
              density="comfortable"
              readonly
              bg-color="grey-lighten-4"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">
              Customer Order ID <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.order_id"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- Customer Name -->
          <v-col cols="12" md="6">
            <label class="label">
              Customer Name <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.customer_name"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- Invoice Number -->
          <v-col cols="12" md="6">
            <label class="label">Invoice Number</label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.invoice_no"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <!-- Invoice Total & Paid Amount -->
          <v-col cols="12" md="6">
            <label class="label">
              Invoice Total (Rs.) <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.invoice_total"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[required, positiveAmount]"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">
              Amount Paid (Rs.) <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.amount_paid"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[required, validPaidAmount]"
            ></v-text-field>
          </v-col>

          <!-- Payment Method & Status (Supports Refunded per FR-10.7 & FR-10.13) -->
          <v-col cols="12" md="6">
            <label class="label">
              Payment Method <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.payment_method"
              :items="methodOptions"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-select>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">
              Payment Status <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.status"
              :items="statusOptions"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-select>
          </v-col>

          <!-- Payment Date & Reference Number -->
          <v-col cols="12" md="6">
            <label class="label">
              Payment Date <span class="text-red">*</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.payment_date"
              type="date"
              variant="outlined"
              density="comfortable"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <v-col cols="12" md="6">
            <label class="label">
              Reference / Slip No.
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.reference_no"
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </v-col>

          <!-- Optional Remarks -->
          <v-col cols="12">
            <label class="label">
              Remarks / Audit Note
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">(Optional)</span>
            </label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.remarks"
              variant="outlined"
              density="comfortable"
              rows="2"
            ></v-textarea>
          </v-col>

          <!-- Update Button -->
          <v-col cols="12">
            <v-btn
              variant="none"
              block
              class="update_button"
              :loading="showloader"
              :disabled="!isFormValid"
              @click="updatePayment()"
            >
              <span class="text">Update Payment</span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "UpdatePayment",

  // Receive selected row data from parent Table.vue (one-way prop)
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
      showloader: false,
      methodOptions: ["Cash", "Bank Transfer", "Card Payment", "Online / QR"],
      statusOptions: ["Paid", "Partially Paid", "Unpaid", "Refunded"],
      form: {
        id: null,
        receipt_no: "",
        invoice_no: "",
        order_id: "",
        customer_name: "",
        customer_phone: "",
        invoice_total: 0,
        amount_paid: 0,
        payment_method: "Cash",
        payment_date: "",
        reference_no: "",
        status: "Paid",
        recorded_by: "",
        remarks: "",
      },
    };
  },

  // Populate local form from selectedItem prop when component is created
  created() {
    if (this.selectedItem) {
      this.form = { ...this.selectedItem };
    }
  },

  methods: {
    required(v) {
      return (v !== null && v !== undefined && String(v).trim() !== "") || "Field is required";
    },
    positiveAmount(v) {
      return (!isNaN(v) && Number(v) > 0) || "Invoice total must be greater than 0";
    },
    validPaidAmount(v) {
      const paid = Number(v);
      const total = Number(this.form.invoice_total || 0);
      if (isNaN(paid) || paid < 0) return "Amount paid cannot be negative";
      if (total > 0 && paid > total) return "Amount paid cannot exceed invoice total";
      return true;
    },

    // Emit updated record back to parent Table.vue
    updatePayment() {
      if (!this.isFormValid) return;
      this.showloader = true;

      const updated = {
        ...this.form,
        order_id: String(this.form.order_id).trim(),
        customer_name: String(this.form.customer_name).trim(),
        invoice_total: Number(this.form.invoice_total),
        amount_paid: Number(this.form.amount_paid),
      };

      this.showloader = false;
      this.$emit("updated", updated);
    },
  },
};
</script>
