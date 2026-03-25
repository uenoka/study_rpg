import Phaser from 'phaser';
import { GameState } from '../state/GameState';
import { Dialogues } from '../data/DialogueData';
import { DialogueBox } from '../ui/DialogueBox';
import { QuestTracker } from '../ui/QuestTracker';
import { Player } from '../objects/Player';

export class VillageScene extends Phaser.Scene {
    private gameState!: GameState;
    private dialogueBox!: DialogueBox;
    private questTracker!: QuestTracker;
    private player!: Player;
    
    private chiefGroup?: Phaser.GameObjects.Group;
    private movingBoxesPlaced: number = 0;
    private boxes: Phaser.GameObjects.Container[] = [];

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

        // Tracker
        this.questTracker = new QuestTracker(this, width / 2, 10, width - 20);
        this.questTracker.updateDisplay(this.gameState);

        // Player configuration
        const spawnX = this.gameState.playerX !== 0 ? this.gameState.playerX : width / 2;
        const spawnY = this.gameState.playerY !== 0 ? this.gameState.playerY : height / 2 + 100;
        this.player = new Player(this, spawnX, spawnY);

        this.setupRooms();
        this.setupChief();
        this.spawnIntroBoxes();

        this.dialogueBox = new DialogueBox(this, width / 2, height - 20, width - 20, 140);
        this.questTracker.updateDisplay(this.gameState);

        if (!this.gameState.playerName) {
            this.time.delayedCall(500, () => {
                this.interactChiefIntro();
            });
        }
    }

    private setupRooms() {
        const { width } = this.scale;
        // Draw House Base
        this.add.rectangle(width / 2, 120, width - 40, 100, 0xffe4c4).setStrokeStyle(4, 0x8b4513);
        this.add.text(width / 2, 80, 'きみのいえ', { fontSize: '20px', color: '#000' }).setOrigin(0.5);

        // Rooms (Drop Zones)
        const roomConfigs = [
            { id: '1', x: 80, y: 140 },
            { id: '2', x: width / 2, y: 140 },
            { id: '3', x: width - 80, y: 140 },
        ];

        roomConfigs.forEach(rc => {
            const door = this.add.rectangle(rc.x, rc.y, 50, 60, 0x8b4513);
            this.add.text(rc.x, rc.y, rc.id, { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
            door.setData('answer', rc.id);
            // Setting a larger hit area for easier dropping on mobile
            door.setInteractive({ dropZone: true, useHandCursor: true });
            door.input!.hitArea.setTo(-20, -20, 90, 100);
        });
    }

    private setupChief() {
        const { width, height } = this.scale;

        // Chief NPC
        if (!this.gameState.hasCompletedQuest('intro_quest')) {
            const chiefSprite = this.add.circle(width / 2 + 60, height / 2 + 50, 30, 0xffff00).setInteractive().setStrokeStyle(2, 0xffffff);
            const chiefLabel = this.add.text(width / 2 + 60, height / 2 + 5, '村長', { fontSize: '14px', color: '#000', align: 'center' }).setOrigin(0.5);
            chiefSprite.on('pointerdown', () => this.approachAndInteract(chiefSprite, 80, () => this.interactChief()));
            chiefSprite.setDepth(chiefSprite.y);
            chiefLabel.setDepth(chiefSprite.y + 1);
            this.chiefGroup = this.add.group([chiefSprite, chiefLabel]);
        }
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

    private spawnIntroBoxes() {
        this.boxes.forEach(b => b.destroy());
        this.boxes = [];

        if (this.gameState.activeQuest !== 'intro_quest') return;
        if (this.movingBoxesPlaced >= 3) return;

        const { width } = this.scale;
        const problems = [
            { q: '1', a: '1', x: 80, y: 400 },
            { q: '2', a: '2', x: width / 2, y: 400 },
            { q: '3', a: '3', x: width - 80, y: 400 },
        ];

        // Create Draggable Boxes
        problems.forEach(p => {
            const boxBg = this.add.rectangle(0, 0, 60, 60, 0xd2b48c).setStrokeStyle(2, 0x000000);
            const boxText = this.add.text(0, 0, p.q, { fontSize: '24px', color: '#000', align: 'center' }).setOrigin(0.5);
            const container = this.add.container(p.x, p.y, [boxBg, boxText]);
            container.setSize(60, 60);
            container.setInteractive({ draggable: true });
            container.setData('answer', p.a);
            container.setDepth(1000);
            
            this.input.setDraggable(container);
            this.boxes.push(container);

            container.on('drag', (_p: Phaser.Input.Pointer, dragX: number, dragY: number) => {
                container.x = dragX;
                container.y = dragY;
            });

            container.on('drop', (_p: Phaser.Input.Pointer, dropZone: Phaser.GameObjects.Rectangle) => {
                if (container.getData('answer') === dropZone.getData('answer')) {
                    container.x = dropZone.x;
                    container.y = dropZone.y;
                    container.disableInteractive();
                    this.movingBoxesPlaced++;
                    
                    const fx = this.add.text(dropZone.x, dropZone.y + 30, 'せいかい！', { fontSize: '20px', color: '#ff0000', stroke: '#fff', strokeThickness: 4 }).setOrigin(0.5).setDepth(2000);
                    this.tweens.add({
                        targets: fx,
                        y: dropZone.y - 10,
                        alpha: 0,
                        duration: 1000,
                        onComplete: () => fx.destroy()
                    });

                    if (this.movingBoxesPlaced >= 3) {
                        this.time.delayedCall(1000, () => {
                            this.interactChief();
                        });
                    }
                } else {
                    container.x = container.input!.dragStartX;
                    container.y = container.input!.dragStartY;
                }
            });

            container.on('dragend', (_p: Phaser.Input.Pointer, _dX: number, _dY: number, dropped: boolean) => {
                if (!dropped) {
                    container.x = container.input!.dragStartX;
                    container.y = container.input!.dragStartY;
                }
            });
        });
    }

    private interactChiefIntro() {
        const lines = Dialogues['chief']['welcome'].lines;
        this.dialogueBox.showDialogue(lines, () => {
            const name = window.prompt('きみの なまえ を おしえてね', 'ヒカリ') || 'ヒカリ';
            this.gameState.playerName = name;
            this.gameState.save();
            
            const askAgeLines = Dialogues['chief']['ask_age'].lines.map(l => l.replace(/\{name\}/g, name));
            this.dialogueBox.showDialogue(askAgeLines, () => {
                const age = window.prompt('きみの 年齢（または学年） を おしえてね', '7') || '7';
                this.gameState.playerAge = age;
                this.gameState.save();

                const giveQuestLines = Dialogues['chief']['give_quest'].lines.map(l => l.replace(/\{age\}/g, age));
                this.dialogueBox.showDialogue(giveQuestLines, () => {
                    this.gameState.activeQuest = 'intro_quest';
                    this.gameState.save();
                    this.questTracker.updateDisplay(this.gameState);
                    this.spawnIntroBoxes();
                });
            });
        });
    }

    private interactChief() {
        if (this.gameState.hasCompletedQuest('intro_quest')) {
            this.dialogueBox.showDialogue(Dialogues['chief']['complete'].lines);
        } else if (this.gameState.activeQuest === 'intro_quest') {
            if (this.movingBoxesPlaced >= 3) {
                this.dialogueBox.showDialogue(Dialogues['chief']['complete'].lines, () => {
                    this.gameState.completeQuest('intro_quest');
                    this.showReward('にもつはこび 完了！');
                    this.gameState.activeQuest = 'find_friend';
                    this.gameState.save();
                    this.questTracker.updateDisplay(this.gameState);
                    if (this.chiefGroup) {
                        this.chiefGroup.destroy(true);
                        this.chiefGroup = undefined;
                    }
                });
            } else {
                this.dialogueBox.showDialogue(Dialogues['chief']['progress'].lines);
            }
        } else {
            this.dialogueBox.showDialogue(['こんにちは！']);
        }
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
