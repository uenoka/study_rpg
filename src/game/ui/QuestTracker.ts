import Phaser from 'phaser';
import { GameState } from '../state/GameState';
import { Quests } from '../data/QuestData';

export class QuestTracker extends Phaser.GameObjects.Container {
    private bg: Phaser.GameObjects.Rectangle;
    private textObj: Phaser.GameObjects.Text;
    
    constructor(scene: Phaser.Scene, x: number, y: number, width: number) {
        super(scene, x, y);
        this.bg = scene.add.rectangle(0, 0, width, 50, 0xfffccc)
            .setStrokeStyle(2, 0xd4af37)
            .setOrigin(0.5, 0);
            
        this.textObj = scene.add.text(0, 25, 'げんざい： むらびと と はなそう', {
            fontFamily: 'Meiryo, "Hiragino Kaku Gothic ProN", sans-serif',
            fontSize: '18px',
            color: '#000000'
        }).setOrigin(0.5, 0.5);
        
        this.add([this.bg, this.textObj]);
        scene.add.existing(this);
    }
    
    public updateDisplay(state: GameState) {
        if (!state.activeQuest) {
            this.textObj.setText('げんざい： むらびと と はなそう');
            return;
        }
        
        const q = Quests[state.activeQuest];
        if (state.activeQuest === 'quest1') {
            this.textObj.setText(`もくひょう: ${q.title} (${state.appleCount}/${q.requiredApples}こ)`);
        } else {
            this.textObj.setText(`もくひょう: ${q.title}`);
        }
    }
}
