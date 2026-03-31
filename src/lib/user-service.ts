
export interface ScanRecord {
    id: string;
    timestamp: number;
    type: 'image' | 'video' | 'audio';
    result: any; // The AnalysisResult object
    status: 'completed' | 'failed';
}

export interface UserStats {
    totalScans: number;
    lastActive: number | null;
    accountType: 'Pro' | 'Free';
}

const STORAGE_PREFIX = 'verishield_user_data_';

export const userService = {
    saveScan: (email: string, scanData: Omit<ScanRecord, 'id' | 'timestamp'>) => {
        if (!email) return;

        const key = `${STORAGE_PREFIX}${email}`;
        const existingData = localStorage.getItem(key);
        const history: ScanRecord[] = existingData ? JSON.parse(existingData) : [];

        const newRecord: ScanRecord = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            ...scanData
        };

        const updatedHistory = [newRecord, ...history];
        localStorage.setItem(key, JSON.stringify(updatedHistory));
        return newRecord;
    },

    getHistory: (email: string): ScanRecord[] => {
        if (!email) return [];
        const key = `${STORAGE_PREFIX}${email}`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },

    getStats: (email: string): UserStats => {
        if (!email) return { totalScans: 0, lastActive: null, accountType: 'Free' };

        const history = userService.getHistory(email);
        return {
            totalScans: history.length,
            lastActive: history.length > 0 ? history[0].timestamp : null,
            accountType: 'Pro' // Mocking 'Pro' for now as requested for "professional" feel
        };
    },

    clearHistory: (email: string) => {
        if (!email) return;
        const key = `${STORAGE_PREFIX}${email}`;
        localStorage.removeItem(key);
    }
};
