export class StorageService {
    static get<T>(key: string, defaultValue: T): T {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    }

    static save(key: string, data: any): void {
        localStorage.setItem(key, JSON.stringify(data));
    }
}