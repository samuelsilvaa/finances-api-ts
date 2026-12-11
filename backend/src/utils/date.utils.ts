

export interface MonthRange {
    startDate: Date;
    nextMonthDate: Date;
}

/**
 * Converte uma string "AAAA-MM" no intervalo UTC [início do mês, início do próximo mês).
 * Ex: "2026-12" -> { startDate: 2026-12-01T00:00:00Z, nextMonthDate: 2027-01-01T00:00:00Z }
 */


export const getMonthDateRange = (month: string): MonthRange => {
    const [yearStr, monthStr] = month.split('-')
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1 // Date.UTC usa meses de 0 (Jan) a 11 (Dez)
    
    const startDate = new Date(Date.UTC(year, monthIndex, 1))
    // Mesmo quando monthIndex é 11 (Dezembro), Date.UTC(2026, 12, 1) avança automaticamente para Jan/2027
    const nextMonthDate = new Date(Date.UTC(year, monthIndex + 1, 1));

    return { startDate, nextMonthDate }
}