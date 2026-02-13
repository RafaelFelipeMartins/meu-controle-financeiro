<template>
  <div class="modal-overlay">
    <div class="window" style="width: 400px">
      <div class="title-bar">
        <div class="title-bar-text">{{ isEdit ? 'Editar Dívida' : 'Nova Dívida' }}</div>
        <div class="title-bar-controls">
          <button aria-label="Close" @click="$emit('close')"></button>
        </div>
      </div>
      <div class="window-body">
        <div class="field-row-stacked">
          <label>Nome da Conta</label>
          <input v-model="form.nome" type="text" />
        </div>
        <div class="field-row-stacked">
          <label>Valor (R$)</label>
          <input v-model.number="form.valor" type="number" step="0.01" />
        </div>
        <div class="field-row">
            <div class="field-row-stacked" style="flex:1">
                <label>Parcelas</label>
                <input v-model.number="form.parcelas" type="number" min="1" />
            </div>
            <div class="field-row-stacked" style="flex:2">
                <label>Vencimento</label>
                <input v-model="form.dataVencimento" type="date" />
            </div>
        </div>
        
        <section class="field-row" style="justify-content: flex-end; margin-top: 20px;">
          <button @click="handleSave" :disabled="!isValid">OK</button>
          <button @click="$emit('close')">Cancelar</button>
        </section>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import { Debt, DebtStatus } from '@/models/Debt';
import { todayISO } from '@/utils/date';

@Component
export default class DebtModal extends Vue {
  @Prop() debtToEdit!: Debt | null;

  form: Partial<Debt> = {
    nome: '',
    valor: 0,
    parcelas: 1,
    dataVencimento: todayISO(),
    status: DebtStatus.OPEN
  };

  get isEdit() { return !!this.debtToEdit; }

  get isValid() {
    return this.form.nome && (this.form.valor || 0) > 0 && this.form.dataVencimento;
  }

  created() {
    if (this.debtToEdit) this.form = { ...this.debtToEdit };
  }

  handleSave() {
    if (this.isValid) this.$emit('save', this.form);
  }
}
</script>