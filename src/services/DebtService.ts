import { Debt, DebtStatus, DerivedStatus } from '@/models/Debt';
import { StorageService } from './StorageService';
import { isPast, todayISO } from '@/utils/date';

const STORAGE_KEY = 'xp_debts_data';
const SALARY_KEY = 'xp_salary_data';

export class DebtService {
    static getDerivedStatus(debt: Debt): DerivedStatus {
        if (debt.status === DebtStatus.PAID) return 'QUITADA';
        return isPast(debt.dataVencimento) ? 'VENCIDA' : 'ABERTA';
    }

    static sortDebts(debts: Debt[]): Debt[] {
        const weight = { VENCIDA: 0, ABERTA: 1, QUITADA: 2 };
        return [...debts].sort((a, b) => {
            const statusA = this.getDerivedStatus(a);
            const statusB = this.getDerivedStatus(b);
            if (weight[statusA] !== weight[statusB]) {
                return weight[statusA] - weight[statusB];
            }
            return a.dataVencimento.localeCompare(b.dataVencimento);
        });
    }

    // Persistência
    static getAll(): Debt[] {
        return StorageService.get<Debt[]>(STORAGE_KEY, []);
    }

    static saveAll(debts: Debt[]) {
        StorageService.save(STORAGE_KEY, debts);
    }

    static getSalary(): number {
        return StorageService.get<number>(SALARY_KEY, 0);
    }

    static saveSalary(val: number) {
        StorageService.save(SALARY_KEY, val);
    }
}