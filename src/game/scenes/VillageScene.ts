import Phaser from 'phaser';
import { GameState } from '../state/GameState';
import { Quests } from '../data/QuestData';
import { Dialogues } from '../data/DialogueData';
import { DialogueBox } from '../ui/DialogueBox';
import { QuestTracker } from '../ui/QuestTracker';
import { Player } from '../objects/Player';

export class VillageScene extends Phaser.Scene {
    private gameState!: GameState;
    private dialogueBox!: DialogueBox;
    private questTracker!: QuestTracker;
    private player!: Player;
    private apples: Phaser.GameObjects.Arc[] = [];

    constructor() {
        super({ key: 'VillageScene' });
    }

    create() {
        this.gameState = new GameState();
        this.gameState.currentScene = 'VillageScene';
        this.gameState.save();

        const { width, height } = this.scale;

        // Ground mapped
        const bg = this.add.rectangle(0, 0, width, height, 0x8fce00).setOrigin(0, 0).setInteractive();
        bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.dialogueBox.getIsShowing()) return; // Lock if talking
            this.player.walkTo(pointer.x, pointer.y);
        });

        // Path to forest zone
        this.add.rectangle(width - 20, height / 2, 40, 100, 0xd2b48c);
        const toForestZone = this.add.zone(width - 20, height / 2, 40, 100);
        this.physics.add.existing(toForestZone, true);

        // Tracker
        this.questTracker = new QuestTracker(this, width / 2, 10, width - 20);
        this.questTracker.updateDisplay(this.gameState);

        // Player configuration
        const spawnX = this.gameState.playerX !== 0 ? this.gameState.playerX : width / 2;
        const spawnY = this.gameState.playerY !== 0 ? this.gameState.playerY : height / 2;
        this.player = new Player(this, spawnX, spawnY);

        // Transition physics overlap
        this.physics.add.overlap(this.player, toForestZone, () => {
            this.gameState.playerX = 40; // Enter from left side in Forest
            this.gameState.playerY = this.player.y;
            this.gameState.save();
            this.scene.start('ForestScene');
        });

        this.setupEntities();
        this.spawnApples();

        this.dialogueBox = new DialogueBox(this, width / 2, height - 20, width - 20, 140);
        this.questTracker.updateDisplay(this.gameState);
    }

    private setupEntities() {
        const { width, height } = this.scale;

        // NPC 1 (Apple Quest)
        const npc1 = this.add.circle(80, height / 2 - 50, 30, 0xff66bb).setInteractive().setStrokeStyle(2, 0xffffff);
        this.add.text(80, height / 2 - 95, 'むらびと\nA', { fontSize: '14px', color: '#000', align: 'center' }).setOrigin(0.5);
        npc1.on('pointerdown', () => this.approachAndInteract(npc1, 80, () => this.interactNPC1()));
        npc1.setDepth(npc1.y);

        // NPC 2 (Sign Quest)
        const npc2 = this.add.circle(width - 80, height / 2 - 150, 30, 0x66bbff).setInteractive().setStrokeStyle(2, 0xffffff);
        this.add.text(width - 80, height / 2 - 195, 'むらびと\nB', { fontSize: '14px', color: '#000', align: 'center' }).setOrigin(0.5);
        npc2.on('pointerdown', () => this.approachAndInteract(npc2, 80, () => this.interactNPC2()));
        npc2.setDepth(npc2.y);

        // Sign
        const sign = this.add.rectangle(width - 80, height / 2 + 150, 40, 30, 0xff0000).setInteractive().setStrokeStyle(2, 0xffffff);
        this.add.text(width - 80, height / 2 + 150, '看', { fontSize: '16px', color: '#fff' }).setOrigin(0.5);
        sign.on('pointerdown', () => this.approachAndInteract(sign, 70, () => this.interactSign()));
        sign.setDepth(sign.y);
    }

    private approachAndInteract(target: Phaser.GameObjects.GameObject, threshold: number, action: () => void) {
        if (this.dialogueBox.getIsShowing()) return;

        // @ts-ignore
        const tx = target.x;
        // @ts-ignore
        const ty = target.y;

        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, tx, ty);
        if (dist <= threshold) {
            this.player.stopMovement();
            action();
        } else {
            const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, tx, ty);
            const stopX = tx - Math.cos(angle) * (threshold - 10);
            const stopY = ty - Math.sin(angle) * (threshold - 10);
            
            this.player.walkTo(stopX, stopY, action);
        }
    }

    private spawnApples() {
        this.apples.forEach(a => a.destroy());
        this.apples = [];

        // No apples spawn in village if completed or already held enough, or if quest isn't started
        if (this.gameState.hasCompletedQuest('quest1') || this.gameState.appleCount >= 5) {
            return;
        }

        const remaining = Quests['quest1'].requiredApples - this.gameState.appleCount;
        
        // Spawn up to 2 apples in village, remainder are found in the Forest
        const villageApplesCount = Math.min(2, remaining);
        const positions = [
            { x: 120, y: 550 },
            { x: 250, y: 530 }
        ];

        for (let i = 0; i < villageApplesCount; i++) {
            const pos = positions[i];
            const apple = this.add.circle(pos.x, pos.y, 20, 0xff0000).setInteractive().setStrokeStyle(2, 0x000000);
            const leaf = this.add.circle(pos.x + 10, pos.y - 15, 8, 0x00ff00);
            
            apple.setDepth(pos.y);
            leaf.setDepth(pos.y);

            apple.on('pointerdown', () => this.approachAndInteract(apple, 60, () => {
                if (this.gameState.activeQuest === 'quest1') {
                    apple.destroy();
                    leaf.destroy();
                    this.gameState.appleCount++;
                    this.gameState.save();
                    this.questTracker.updateDisplay(this.gameState);
                    
                    const fx = this.add.text(pos.x, pos.y - 20, '+1', { fontSize: '24px', color: '#ffff00', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(9999);
                    this.tweens.add({
                        targets: fx,
                        y: pos.y - 60,
                        alpha: 0,
                        duration: 800,
                        onComplete: () => fx.destroy()
                    });
                } else {
                    this.dialogueBox.showDialogue(['まだ りんご を あつめる', 'ひつようは ないみたい。']);
                }
            }));
            this.apples.push(apple);
        }
    }

    private interactNPC1() {
        let lines: string[] = [];
        let isCompleting = false;

        if (this.gameState.hasCompletedQuest('quest1')) {
            lines = Dialogues['npc1']['quest1_done'].lines;
        } else if (this.gameState.activeQuest === 'quest1') {
            if (this.gameState.appleCount >= Quests['quest1'].requiredApples) {
                lines = Dialogues['npc1']['quest1_complete'].lines;
                isCompleting = true;
            } else {
                lines = Dialogues['npc1']['quest1_progress'].lines;
            }
        } else {
            lines = Dialogues['npc1']['quest1_start'].lines;
            this.gameState.activeQuest = 'quest1';
            this.gameState.appleCount = 0;
            this.gameState.save();
            this.spawnApples();
        }

        this.dialogueBox.showDialogue(lines, () => {
            if (isCompleting) {
                this.gameState.completeQuest('quest1');
                this.gameState.appleCount = 0; 
                this.showReward('よくできました！\nりんごを 5こ わたした！');
            }
            this.questTracker.updateDisplay(this.gameState);
        });
    }

    private interactNPC2() {
        let lines: string[] = [];
        if (this.gameState.hasCompletedQuest('quest2')) {
            lines = Dialogues['npc2']['quest2_done'].lines;
        } else if (this.gameState.activeQuest === 'quest2') {
            lines = Dialogues['npc2']['quest2_start'].lines;
        } else {
            lines = Dialogues['npc2']['quest2_start'].lines;
            this.gameState.activeQuest = 'quest2';
            this.gameState.save();
        }

        this.dialogueBox.showDialogue(lines, () => {
            this.questTracker.updateDisplay(this.gameState);
        });
    }

    private interactSign() {
        const lines = Dialogues['sign_red']['read'].lines;
        let isCompleting = false;
        if (this.gameState.activeQuest === 'quest2') {
            isCompleting = true;
        }

        this.dialogueBox.showDialogue(lines, () => {
            if (isCompleting) {
                this.gameState.completeQuest('quest2');
                this.showReward('かんばん が よめた！');
                this.questTracker.updateDisplay(this.gameState);
            }
        });
    }

    private showReward(text: string) {
        const { width, height } = this.scale;
        const rewardBg = this.add.rectangle(width / 2, height / 2, width, 150, 0x000000, 0.7).setAlpha(0).setDepth(9000);
        const rewardText = this.add.text(width / 2, height / 2, text, {
            fontSize: '32px',
            fontFamily: 'Meiryo',
            color: '#ffff00',
            stroke: '#ff0000',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5).setAlpha(0).setDepth(9001);

        this.tweens.add({
            targets: [rewardBg, rewardText],
            alpha: 1,
            y: height / 2 - 20,
            duration: 500,
            yoyo: true,
            hold: 2000,
            onComplete: () => {
                rewardBg.destroy();
                rewardText.destroy();
            }
        });
    }

    update(time: number) {
        if (this.player) {
            this.player.updatePlayer(time);
        }
    }
}
