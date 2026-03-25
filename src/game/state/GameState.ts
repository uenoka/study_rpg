export class GameState {
    public completedQuests: string[] = [];
    public jpLevel: number = 1;
    public mathLevel: number = 1;
    public playerName: string = '';
    public playerAge: string = '';

    public activeQuest: string | null = null;
    
    // Map tracking
    public currentScene: string = 'VillageScene';
    public playerX: number = 187.5; // 375 / 2
    public playerY: number = 333.5; // 667 / 2

    private static readonly STORAGE_KEY = 'study_rpg_poc_save';

    constructor() {
        this.load();
    }

    public save(): void {
        const data = {
            completedQuests: this.completedQuests,
            jpLevel: this.jpLevel,
            mathLevel: this.mathLevel,
            playerName: this.playerName,
            playerAge: this.playerAge,
            currentScene: this.currentScene,
            playerX: this.playerX,
            playerY: this.playerY
        };
        localStorage.setItem(GameState.STORAGE_KEY, JSON.stringify(data));
    }

    public load(): void {
        const saved = localStorage.getItem(GameState.STORAGE_KEY);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.completedQuests = data.completedQuests || [];
                this.jpLevel = data.jpLevel || 1;
                this.mathLevel = data.mathLevel || 1;
                this.playerName = data.playerName || '';
                this.playerAge = data.playerAge || '';
                this.currentScene = data.currentScene || 'VillageScene';
                this.playerX = data.playerX || 187.5;
                this.playerY = data.playerY || 333.5;
            } catch (e) {
                console.error("Failed to load save data", e);
            }
        }
    }

    public reset(): void {
        this.completedQuests = [];
        this.activeQuest = null;
        this.playerName = '';
        this.playerAge = '';
        this.currentScene = 'VillageScene';
        this.playerX = 187.5;
        this.playerY = 333.5;
        this.save();
    }

    public hasCompletedQuest(questId: string): boolean {
        return this.completedQuests.includes(questId);
    }

    public completeQuest(questId: string): void {
        if (!this.hasCompletedQuest(questId)) {
            this.completedQuests.push(questId);
            if (this.activeQuest === questId) {
                this.activeQuest = null;
            }
            this.save();
        }
    }
}
