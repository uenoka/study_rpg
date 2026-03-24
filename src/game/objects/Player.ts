import Phaser from 'phaser';

export class Player extends Phaser.GameObjects.Container {
    declare public body: Phaser.Physics.Arcade.Body;
    private targetX: number = 0;
    private targetY: number = 0;
    private isMoving: boolean = false;
    private speed: number = 180;
    private onReachTarget: (() => void) | null = null;
    private visual: Phaser.GameObjects.Rectangle;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y);

        // Visual representation
        this.visual = scene.add.rectangle(0, 0, 40, 40, 0x0000ff).setStrokeStyle(2, 0xffffff);
        const text = scene.add.text(0, -30, 'あなた', { fontSize: '14px', color: '#fff', stroke: '#000', strokeThickness: 2 }).setOrigin(0.5);

        this.add([this.visual, text]);
        scene.add.existing(this);

        // Physics body for movement mapping
        scene.physics.add.existing(this);
        if (this.body) {
            this.body.setSize(40, 40);
            this.body.setOffset(-20, -20);
            this.body.collideWorldBounds = true; // Prevent walking off screen
        }
        this.setDepth(y);
    }

    public walkTo(x: number, y: number, onComplete?: () => void) {
        this.targetX = x;
        this.targetY = y;
        this.onReachTarget = onComplete || null;
        this.isMoving = true;
        this.scene.physics.moveTo(this, x, y, this.speed);
    }

    public stopMovement() {
        this.isMoving = false;
        if (this.body) {
            this.body.setVelocity(0, 0);
        }
        if (this.onReachTarget) {
            const cb = this.onReachTarget;
            this.onReachTarget = null;
            cb();
        }
    }

    public updatePlayer(time: number) {
        // dynamic depth sorting (pseudo-3D layering)
        this.setDepth(this.y);

        if (this.isMoving) {
            const dist = Phaser.Math.Distance.Between(this.x, this.y, this.targetX, this.targetY);
            if (dist < 6) {
                this.stopMovement();
                this.x = this.targetX;
                this.y = this.targetY;
            } else {
                // simple walking animation (squish/bounce)
                this.visual.scaleY = 1 + Math.sin(time / 80) * 0.1;
                this.visual.scaleX = 1 - Math.sin(time / 80) * 0.05;
            }
        } else {
            this.visual.scaleX = 1;
            this.visual.scaleY = 1;
        }
    }
}
