import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // No assets to load natively
    }

    create() {
        this.scene.start('TitleScene');
    }
}
