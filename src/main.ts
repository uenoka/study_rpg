import Phaser from 'phaser';
import { BootScene } from './game/scenes/BootScene';
import { TitleScene } from './game/scenes/TitleScene';
import { VillageScene } from './game/scenes/VillageScene';
import { ForestScene } from './game/scenes/ForestScene';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 375,
    height: 667,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: [BootScene, TitleScene, VillageScene, ForestScene],
    backgroundColor: '#87CEEB',
};

new Phaser.Game(config);
