// Stub para futura integração com Backend
const BASE_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000';

export class ApiClient {
    static async getDebts() { /* return fetch(`${BASE_URL}/debts`) */ }
    static async createDebt(data: any) { /* axios.post(...) */ }
    static async updateDebt(id: string, data: any) { }
    static async deleteDebt(id: string) { }
}