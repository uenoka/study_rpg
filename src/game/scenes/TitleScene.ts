import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
    }

    create() {
        const { width, height } = this.scale;

        this.add.text(width / 2, height / 3, 'スタディ RPG\n~はじまりのむら~', {
            fontFamily: 'Meiryo, "Hiragino Kaku Gothic ProN", sans-serif',
            fontSize: '36px',
            color: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const startBtn = this.add.rectangle(width / 2, height / 2 + 50, 200, 60, 0xff9900)
            .setInteractive()
            .setStrokeStyle(4, 0xffffff);
            
        this.add.text(width / 2, height / 2 + 50, 'スタート', {
            fontSize: '28px',
            fontFamily: 'Meiryo',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        startBtn.on('pointerdown', () => {
            this.scene.start('VillageScene');
        });
    }
}
