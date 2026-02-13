<template>
  <div class="summary-grid" style="display: flex;">
    <div class="window">
      <div class="window-body">
        <p><strong>Salário:</strong> {{ formatMoney(salary) }}</p>
      </div>
    </div>
    <div class="window">
      <div class="window-body">
        <p><strong>Dívidas Abertas:</strong> {{ formatMoney(totals.open) }}</p>
      </div>
    </div>
    <div class="window">
      <div class="window-body">
        <p style="color: red"><strong>Vencidas:</strong> {{ formatMoney(totals.overdue) }}</p>
      </div>
    </div>
    <div class="window">
      <div class="window-body">
        <p style="color: green"><strong>Quitadas:</strong> {{ formatMoney(totals.paid) }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import { formatMoneyBRL } from '@/utils/money';

@Component
export default class SummaryCards extends Vue {
  @Prop() salary!: number;
  @Prop() totals!: { open: number, overdue: number, paid: number };
  
  formatMoney = formatMoneyBRL;
}
</script>