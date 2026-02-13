<template>
  <div class="main-container">
    <!-- Header / Salary -->
    <div class="window" style="margin-bottom: 20px;">
      <div class="title-bar">
        <div class="title-bar-text">Configurações de Orçamento</div>
      </div>
      <div class="window-body">
        <div class="field-row">
          <label>Salário Atual:</label>
          <input type="number" v-model.number="salary" @change="saveSalary" />
          <span>(R$)</span>
        </div>
      </div>
    </div>

    <SummaryCards :salary="salary" :totals="totals" />

    <!-- Debt Manager Window -->
    <div class="window">
      <div class="title-bar">
        <div class="title-bar-text">Controle de Dívidas</div>
        <div class="title-bar-controls">
           <button aria-label="Help"></button>
        </div>
      </div>
      
      <div class="window-body">
        <!-- Toolbar -->
        <div class="field-row" style="margin-bottom: 10px; gap: 10px;">
            <button @click="openModal()">+ Adicionar Dívida</button>
            <input type="text" v-model="search" placeholder="Buscar por nome..." style="flex-grow: 1" />
            <select v-model="filterStatus">
                <option value="ALL">Todas</option>
                <option value="ABERTA">Abertas</option>
                <option value="VENCIDA">Vencidas</option>
                <option value="QUITADA">Quitadas</option>
            </select>
        </div>

        <!-- Desktop Table -->
        <div class="sunken-panel desktop-only">
          <table class="interactive" style="width: 40%">
            <thead>
              <tr>
                <th>Status</th>
                <th>Nome</th>
                <th>Valor</th>
                <th>Parc.</th>
                <th>Vencimento</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="debt in filteredDebts" :key="debt.id" 
                  :class="getRowClass(debt)">
                <td><span :class="getBadgeClass(debt)">{{ getDerived(debt) }}</span></td>
                <td>{{ debt.nome }}</td>
                <td>{{ formatMoney(debt.valor) }}</td>
                <td>{{ debt.parcelas }}x</td>
                <td>{{ debt.dataVencimento }}</td>
                <td>
                  <button @click="toggleStatus(debt)">{{ debt.status === 'QUITADA' ? 'Abrir' : 'Quitar' }}</button>
                  <button @click="openModal(debt)">Edit</button>
                  <button @click="removeDebt(debt.id)">Rem</button>
                </td>
              </tr>
              <tr v-if="filteredDebts.length === 0">
                  <td colspan="6" style="text-align: center; padding: 20px;">Nenhum registro encontrado.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile List -->
        <div class="mobile-only" style="display: flex; flex-direction: column;">
             <div v-for="debt in filteredDebts" :key="'mob-'+debt.id" class="window" style="margin-bottom: 10px">
                 <div class="window-body">
                     <strong>{{ debt.nome }}</strong> - {{ formatMoney(debt.valor) }} <br>
                     <small>Vence em: {{ debt.dataVencimento }}</small>
                     <div style="margin-top: 5px">
                        <button @click="toggleStatus(debt)">Quitar</button>
                        <button @click="removeDebt(debt.id)">X</button>
                     </div>
                 </div>
             </div>
        </div>
      </div>
    </div>

    <DebtModal 
      v-if="showModal" 
      :debtToEdit="selectedDebt" 
      @close="showModal = false" 
      @save="saveDebt" 
    />
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { Debt, DebtStatus } from '@/models/Debt';
import { DebtService } from '@/services/DebtService';
import { formatMoneyBRL } from '@/utils/money';
import SummaryCards from '@/components/SummaryCards.vue';
import DebtModal from '@/components/DebtModal.vue';

@Component({
  components: { SummaryCards, DebtModal }
})
export default class HomeView extends Vue {
  debts: Debt[] = [];
  salary = 0;
  search = '';
  filterStatus= 'ALL';
  showModal = false;
  selectedDebt: Debt | null = null;

  created() {
    this.refreshData();
    this.salary = DebtService.getSalary();
  }

  refreshData() {
    this.debts = DebtService.getAll();
  }

  get totals() {
    return {
      open: this.debts.filter(d => this.getDerived(d) === 'ABERTA').reduce((acc, d) => acc + d.valor, 0),
      overdue: this.debts.filter(d => this.getDerived(d) === 'VENCIDA').reduce((acc, d) => acc + d.valor, 0),
      paid: this.debts.filter(d => d.status === DebtStatus.PAID).reduce((acc, d) => acc + d.valor, 0),
    };
  }

  get filteredDebts() {
    let list = DebtService.sortDebts(this.debts);
    
    if (this.search) {
      list = list.filter(d => d.nome.toLowerCase().includes(this.search.toLowerCase()));
    }

    if (this.filterStatus !== 'ALL') {
      list = list.filter(d => this.getDerived(d) === this.filterStatus);
    }

    return list;
  }

  // Ações
  saveSalary() { DebtService.saveSalary(this.salary); }

  openModal(debt: Debt | null = null) {
    this.selectedDebt = debt;
    this.showModal = true;
  }

  saveDebt(payload: Partial<Debt>) {
    const all = [...this.debts];
    if (payload.id) {
      const idx = all.findIndex(d => d.id === payload.id);
      all[idx] = payload as Debt;
    } else {
      payload.id = Date.now().toString();
      all.push(payload as Debt);
    }
    DebtService.saveAll(all);
    this.refreshData();
    this.showModal = false;
  }

  removeDebt(id: string) {
    if (confirm('Deseja excluir esta dívida?')) {
      const all = this.debts.filter(d => d.id !== id);
      DebtService.saveAll(all);
      this.refreshData();
    }
  }

  toggleStatus(debt: Debt) {
    debt.status = debt.status === DebtStatus.PAID ? DebtStatus.OPEN : DebtStatus.PAID;
    DebtService.saveAll(this.debts);
    this.refreshData();
  }

  // Helpers de UI
  getDerived(debt: Debt) { return DebtService.getDerivedStatus(debt); }
  formatMoney(v: number) { return formatMoneyBRL(v); }
  
  getBadgeClass(debt: Debt) {
    const status = this.getDerived(debt);
    return {
      'status-badge': true,
      'status--paid': status === 'QUITADA',
      'status--open': status === 'ABERTA',
      'status--overdue': status === 'VENCIDA',
    };
  }

  getRowClass(debt: Debt) {
    const status = this.getDerived(debt);
    return {
      'row--overdue': status === 'VENCIDA',
      'row--paid': status === 'QUITADA'
    };
  }
}
</script>