import Phaser from 'phaser';
import { GameState } from '../state/GameState';
import { Quests } from '../data/QuestData';
import { Player } from '../objects/Player';
import { DialogueBox } from '../ui/DialogueBox';
import { QuestTracker } from '../ui/QuestTracker';

export class ForestScene extends Phaser.Scene {
    private gameState!: GameState;
    private dialogueBox!: DialogueBox;
    private questTracker!: QuestTracker;
    private player!: Player;
    private apples: Phaser.GameObjects.Arc[] = [];

    constructor() {
        super({ key: 'ForestScene' });
    }

    create() {
        this.gameState = new GameState();
        this.gameState.currentScene = 'ForestScene';
        this.gameState.save();

        const { width, height } = this.scale;

        // Darker green ground 
        const bg = this.add.rectangle(0, 0, width, height, 0x228b22).setOrigin(0, 0).setInteractive();
        
        bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (this.dialogueBox.getIsShowing()) return;
            this.player.walkTo(pointer.x, pointer.y);
        });

        // Path back to village
        this.add.rectangle(20, height / 2, 40, 100, 0xd2b48c);
        const toVillageZone = this.add.zone(20, height / 2, 40, 100);
        this.physics.add.existing(toVillageZone, true);

        // Tracker
        this.questTracker = new QuestTracker(this, width / 2, 10, width - 20);
        this.questTracker.updateDisplay(this.gameState);

        // Decor: Trees
        for (let i = 0; i < 5; i++) {
            const tx = Phaser.Math.Between(100, width - 50);
            const ty = Phaser.Math.Between(100, height - 100);
            const tree = this.add.circle(tx, ty - 20, 25, 0x006400);
            const trunk = this.add.rectangle(tx, ty, 10, 30, 0x8b4513);
            this.add.container(0, 0, [trunk, tree]).setDepth(ty);
        }

        // Player
        const spawnX = this.gameState.playerX !== 0 ? this.gameState.playerX : 40;
        const spawnY = this.gameState.playerY !== 0 ? this.gameState.playerY : height / 2;
        this.player = new Player(this, spawnX, spawnY);

        this.physics.add.overlap(this.player, toVillageZone, () => {
            this.gameState.playerX = width - 40; // Spawn on right side of Village
            this.gameState.playerY = this.player.y;
            this.gameState.save();
            this.scene.start('VillageScene');
        });

        this.spawnApples();

        this.dialogueBox = new DialogueBox(this, width / 2, height - 20, width - 20, 140);
    }

    private spawnApples() {
        if (this.gameState.hasCompletedQuest('quest1') || this.gameState.appleCount >= 5) {
            return;
        }

        const remaining = Quests['quest1'].requiredApples - this.gameState.appleCount;
        const { width, height } = this.scale;

        // Ensure leftover apples that didn't spawn in the village are here
        // If remaining is 3, all 3 spawn here
        for (let i = 0; i < remaining; i++) {
            const rx = Phaser.Math.Between(100, width - 50);
            const ry = Phaser.Math.Between(150, height - 150);
            
            const apple = this.add.circle(rx, ry, 20, 0xff0000).setInteractive().setStrokeStyle(2, 0x000000);
            const leaf = this.add.circle(rx + 10, ry - 15, 8, 0x00ff00);
            
            apple.setDepth(ry);
            leaf.setDepth(ry);

            apple.on('pointerdown', () => {
                if (this.dialogueBox.getIsShowing()) return;

                const collect = () => {
                    if (this.gameState.activeQuest === 'quest1') {
                        apple.destroy();
                        leaf.destroy();
                        this.gameState.appleCount++;
                        this.gameState.save();
                        this.questTracker.updateDisplay(this.gameState);
                        
                        const fx = this.add.text(rx, ry - 20, '+1', { fontSize: '24px', color: '#ffff00', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(9999);
                        this.tweens.add({
                            targets: fx,
                            y: ry - 60,
                            alpha: 0,
                            duration: 800,
                            onComplete: () => fx.destroy()
                        });
                    } else {
                        this.dialogueBox.showDialogue(['まだ りんご を あつめる', 'ひつようは ないみたい。']);
                    }
                };

                const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, rx, ry);
                if (dist > 60) {
                    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, rx, ry);
                    this.player.walkTo(rx - Math.cos(angle) * 50, ry - Math.sin(angle) * 50, () => collect());
                } else {
                    collect();
                }
            });
            this.apples.push(apple);
        }
    }

    update(time: number) {
        if (this.player) {
            this.player.updatePlayer(time);
        }
    }
}
