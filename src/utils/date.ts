export const todayISO = () => new Date().toISOString().split('T')[0];

export const isPast = (isoDate: string): boolean => {
    return isoDate < todayISO();
};