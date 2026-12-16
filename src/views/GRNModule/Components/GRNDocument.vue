<template>
  <!-- Printable Goods Received Note (GRN) Document Component (FR-09.12) -->
  <div>
    <div id="cartel-grn-doc" class="grn-paper">
      <div class="grn-brand-header">
        <div>
          <img
            :src="logoLight"
            alt="CARTEL"
            class="grn-logo"
            style="height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block;"
          />
          <div class="text-caption text-grey-darken-1 mt-1">
            Official Goods Received Note (GRN)
          </div>
        </div>
        <div class="text-right">
          <div class="text-subtitle-1 font-weight-bold text-primary">{{ grn.grn_no }}</div>
          <span
            class="grn-stamp mt-1"
            :style="grn.stock_posted
              ? { backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #86efac' }
              : { backgroundColor: '#ffedd5', color: '#9a3412', border: '1px solid #fdba74' }"
          >
            {{ grn.status }}
          </span>
        </div>
      </div>

      <v-row dense class="text-body-2">
        <v-col cols="6" class="mb-2">
          <div class="text-caption text-grey-darken-1">Supplier</div>
          <div class="font-weight-bold">{{ grn.supplier_name }}</div>
        </v-col>
        <v-col cols="6" class="mb-2 text-right">
          <div class="text-caption text-grey-darken-1">Purchase Order Ref</div>
          <div class="font-weight-bold">{{ grn.po_id }}</div>
        </v-col>
        <v-col cols="6" class="mb-2">
          <div class="text-caption text-grey-darken-1">Received Date</div>
          <div class="font-weight-medium">{{ grn.received_date }}</div>
        </v-col>
        <v-col cols="6" class="mb-2 text-right">
          <div class="text-caption text-grey-darken-1">Inspected &amp; Received By</div>
          <div class="font-weight-medium">{{ grn.received_by }}</div>
        </v-col>
      </v-row>

      <div class="grn-summary-box">
        <div class="font-weight-bold mb-2">
          {{ grn.product_name }} <span class="text-caption text-primary">({{ grn.sku }})</span>
        </div>
        <v-row dense class="text-body-2">
          <v-col cols="3">
            <div class="text-caption text-grey-darken-1">Ordered</div>
            <div class="font-weight-bold">{{ grn.ordered_qty }}</div>
          </v-col>
          <v-col cols="3">
            <div class="text-caption text-grey-darken-1">Received</div>
            <div class="font-weight-bold">{{ grn.received_qty }}</div>
          </v-col>
          <v-col cols="3">
            <div class="text-caption text-grey-darken-1">Accepted</div>
            <div class="font-weight-bold text-green-darken-2">{{ grn.accepted_qty }}</div>
          </v-col>
          <v-col cols="3">
            <div class="text-caption text-grey-darken-1">Rejected</div>
            <div class="font-weight-bold text-red-darken-2">{{ grn.rejected_qty }}</div>
          </v-col>
        </v-row>
      </div>

      <div v-if="grn.notes" class="mt-3 text-caption text-grey-darken-2">
        <strong>Inspection Notes:</strong> {{ grn.notes }}
      </div>
    </div>

    <div class="d-flex justify-end ga-3 mt-5">
      <v-btn
        variant="outlined"
        color="grey-darken-1"
        style="text-transform: capitalize"
        @click="$emit('close')"
      >
        Close
      </v-btn>
      <v-btn
        color="primary"
        prepend-icon="mdi-printer"
        style="text-transform: capitalize"
        @click="printGRN()"
      >
        Print / Save GRN
      </v-btn>
    </div>
  </div>
</template>

<script>
import logoLight from "@/assets/images/cartel-logo-light.png";

export default {
  name: "GRNDocument",
  props: {
    grn: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ["close"],
  data() {
    return {
      logoLight,
    };
  },
  methods: {
    printGRN() {
      const content = document.getElementById("cartel-grn-doc");
      if (!content) return;
      const win = window.open("", "_blank", "width=760,height=650");
      if (!win) return;
      win.document.write(`
        <html>
          <head>
            <title>GRN Document - ${this.grn.grn_no}</title>
            <style>
              body { font-family: 'Segoe UI', Arial, sans-serif; padding: 28px; color: #1e293b; }
              .grn-paper { border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px; max-width: 640px; margin: 0 auto; }
              .grn-brand-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1d63dc; padding-bottom: 12px; margin-bottom: 16px; }
              .grn-logo { height: 34px; max-width: 170px; width: auto; object-fit: contain; display: block; }
              .grn-summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-top: 16px; }
            </style>
          </head>
          <body>${content.outerHTML}</body>
        </html>
      `);
      win.document.close();
      win.focus();
      setTimeout(() => {
        win.print();
      }, 300);
    },
  },
};
</script>

<style lang="scss" scoped>
.grn-paper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px 22px;
  color: #1e293b;
}

.grn-brand-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  border-bottom: 2px solid #1d63dc;
  padding-bottom: 14px;
  margin-bottom: 16px;
}

.grn-logo {
  height: 34px;
  max-width: 170px;
  width: auto;
  object-fit: contain;
  display: block;
}

.grn-stamp {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-weight: 800;
  font-size: 11px;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.grn-summary-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 16px;
  margin-top: 14px;
}
</style>
