export enum DebtStatus {
    OPEN = 'ABERTA',
    PAID = 'QUITADA'
}

export type DerivedStatus = 'VENCIDA' | 'ABERTA' | 'QUITADA';

export interface Debt {
    id: string;
    nome: string;
    valor: number;
    parcelas: number;
    dataVencimento: string; // ISO yyyy-mm-dd
    status: DebtStatus;
}