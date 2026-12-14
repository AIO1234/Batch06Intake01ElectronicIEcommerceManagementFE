<template>
  <!-- Add Payment Form Component (Child of PaymentModule/index.vue) -->
  <div class="pl-2 pr-2 mt-1">
    <v-container class="form pa-0">
      <v-form ref="paymentForm" v-model="isFormValid">
        <v-row>
          <!-- REQUIRED: Customer Order ID (FR-10.1) -->
          <v-col cols="12" md="6">
            <label class="label">
              Customer Order ID <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.order_id"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. ORD-2026-0055"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- OPTIONAL: Invoice Number (Auto-generated if left blank per FR-10.2) -->
          <v-col cols="12" md="6">
            <label class="label">
              Invoice Number
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">
                (Optional — Auto-generated)
              </span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.invoice_no"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. INV-2026-0105"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Customer Name -->
          <v-col cols="12" md="6">
            <label class="label">
              Customer Name <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.customer_name"
              variant="outlined"
              density="comfortable"
              placeholder="Enter customer full name"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- OPTIONAL: Customer Phone -->
          <v-col cols="12" md="6">
            <label class="label">
              Customer Phone
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">
                (Optional)
              </span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.customer_phone"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. +94 77 123 4567"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Invoice Total Amount -->
          <v-col cols="12" md="6">
            <label class="label">
              Order / Invoice Total (Rs.) <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.invoice_total"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 125000"
              :rules="[required, positiveAmount]"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Payment Amount Received (Supports Full & Partial Payments per FR-10.3) -->
          <v-col cols="12" md="6">
            <label class="label">
              Amount Paid (Rs.) <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.amount_paid"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 125000 or partial amount"
              :rules="[required, validPaidAmount]"
            ></v-text-field>
          </v-col>

          <!-- Live Calculated Balance & Status Preview Banner (FR-10.4 & FR-10.7) -->
          <v-col cols="12" v-if="form.invoice_total">
            <v-alert
              density="compact"
              variant="tonal"
              :color="computedStatusColor"
              class="mb-1"
            >
              <div class="d-flex justify-space-between align-center flex-wrap ga-2">
                <span>
                  <strong>Auto Status:</strong> {{ computedStatus }}
                </span>
                <span>
                  <strong>Outstanding Balance:</strong> Rs. {{ formatAmount(computedBalance) }}
                </span>
              </div>
            </v-alert>
          </v-col>

          <!-- REQUIRED: Payment Method (FR-10.6) -->
          <v-col cols="12" md="6">
            <label class="label">
              Payment Method <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-select
              v-model="form.payment_method"
              :items="methodOptions"
              variant="outlined"
              density="comfortable"
              placeholder="Select Payment Method"
              :rules="[required]"
            ></v-select>
          </v-col>

          <!-- REQUIRED: Payment Date (FR-10.5) -->
          <v-col cols="12" md="6">
            <label class="label">
              Payment Date <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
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

          <!-- OPTIONAL: Reference Number (Bank Slip / Card Auth Code per FR-10.5) -->
          <v-col cols="12" md="6">
            <label class="label">
              Reference / Slip No.
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">
                (Optional — for Bank/Card)
              </span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.reference_no"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. BOC-TRF-99812"
            ></v-text-field>
          </v-col>

          <!-- REQUIRED: Responsible Staff Member (FR-10.5) -->
          <v-col cols="12" md="6">
            <label class="label">
              Recorded By (Staff) <span class="text-red">*</span>
              <span class="text-caption text-red ml-1">(Required)</span>
            </label>
            <div class="mt-2"></div>
            <v-text-field
              v-model="form.recorded_by"
              variant="outlined"
              density="comfortable"
              placeholder="Staff name"
              :rules="[required]"
            ></v-text-field>
          </v-col>

          <!-- OPTIONAL: Remarks / Notes -->
          <v-col cols="12">
            <label class="label">
              Remarks / Notes
              <span class="text-caption text-grey-darken-1 font-weight-regular ml-1">
                (Optional / Not Mandatory)
              </span>
            </label>
            <div class="mt-2"></div>
            <v-textarea
              v-model="form.remarks"
              variant="outlined"
              density="comfortable"
              rows="2"
              placeholder="Optional payment confirmation note..."
            ></v-textarea>
          </v-col>

          <!-- Submit Button (Disabled until all required fields are valid) -->
          <v-col cols="12">
            <v-btn
              variant="none"
              block
              class="submit_button"
              :loading="showloader"
              :disabled="!isFormValid"
              @click="storePayment()"
            >
              <span class="text">Record Payment &amp; Generate Receipt</span>
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-container>
  </div>
</template>

<script>
export default {
  name: "AddPayment",
  emits: ["closeForm", "saved"],

  data() {
    return {
      isFormValid: false,
      showloader: false,
      methodOptions: ["Cash", "Bank Transfer", "Card Payment", "Online / QR"],
      form: {
        order_id: "",
        invoice_no: "",
        customer_name: "",
        customer_phone: "",
        invoice_total: "",
        amount_paid: "",
        payment_method: "Cash",
        payment_date: new Date().toISOString().slice(0, 10),
        reference_no: "",
        recorded_by: "Shashi Martenstyne",
        remarks: "",
      },
    };
  },

  computed: {
    // Live outstanding balance preview
    computedBalance() {
      const total = Number(this.form.invoice_total || 0);
      const paid = Number(this.form.amount_paid || 0);
      return total - paid > 0 ? total - paid : 0;
    },

    // Auto-determine payment status based on paid vs invoice total
    computedStatus() {
      const total = Number(this.form.invoice_total || 0);
      const paid = Number(this.form.amount_paid || 0);
      if (paid <= 0) return "Unpaid";
      if (paid >= total && total > 0) return "Paid";
      return "Partially Paid";
    },

    computedStatusColor() {
      if (this.computedStatus === "Paid") return "success";
      if (this.computedStatus === "Partially Paid") return "warning";
      return "error";
    },
  },

  methods: {
    // Required validation rule
    required(v) {
      return (v !== null && v !== undefined && String(v).trim() !== "") || "Field is required";
    },

    // Positive invoice total validation
    positiveAmount(v) {
      return (!isNaN(v) && Number(v) > 0) || "Invoice total must be greater than 0";
    },

    // Paid amount validation (allows 0 for unpaid invoice or up to invoice total)
    validPaidAmount(v) {
      const paid = Number(v);
      const total = Number(this.form.invoice_total || 0);
      if (isNaN(paid) || paid < 0) return "Amount paid cannot be negative";
      if (total > 0 && paid > total) return "Amount paid cannot exceed invoice total";
      return true;
    },

    formatAmount(value) {
      return Number(value || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    // Emit new payment payload to parent PaymentModule/index.vue
    storePayment() {
      if (!this.isFormValid) return;
      this.showloader = true;

      const payload = {
        order_id: this.form.order_id.trim(),
        invoice_no: this.form.invoice_no ? this.form.invoice_no.trim() : "",
        customer_name: this.form.customer_name.trim(),
        customer_phone: this.form.customer_phone ? this.form.customer_phone.trim() : "",
        invoice_total: Number(this.form.invoice_total),
        amount_paid: Number(this.form.amount_paid),
        payment_method: this.form.payment_method,
        payment_date: this.form.payment_date,
        reference_no: this.form.reference_no ? this.form.reference_no.trim() : "",
        recorded_by: this.form.recorded_by.trim(),
        status: this.computedStatus,
        remarks: this.form.remarks ? this.form.remarks.trim() : "",
      };

      this.showloader = false;
      this.$emit("saved", payload);
    },
  },
};
</script>
