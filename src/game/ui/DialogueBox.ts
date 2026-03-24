import Phaser from 'phaser';

export class DialogueBox extends Phaser.GameObjects.Container {
    private bg: Phaser.GameObjects.Rectangle;
    private textObj: Phaser.GameObjects.Text;
    private isShowing: boolean = false;
    private currentLines: string[] = [];
    private currentLineIndex: number = 0;
    private onCompleteCallback: (() => void) | null = null;

    constructor(scene: Phaser.Scene, x: number, y: number, width: number, height: number) {
        super(scene, x, y);

        this.bg = scene.add.rectangle(0, 0, width, height, 0xffffff)
            .setStrokeStyle(4, 0x000000)
            .setOrigin(0.5, 1);
        
        this.textObj = scene.add.text(0, -height / 2, '', {
            fontFamily: 'Meiryo, "Hiragino Kaku Gothic ProN", sans-serif',
            fontSize: '24px',
            color: '#000000',
            wordWrap: { width: width - 40 },
            align: 'center',
            lineSpacing: 10
        }).setOrigin(0.5, 0.5);

        this.add([this.bg, this.textObj]);
        
        this.bg.setInteractive();
        this.bg.on('pointerdown', () => this.advance());
        
        this.setVisible(false);
        scene.add.existing(this);
    }

    public getIsShowing(): boolean {
        return this.isShowing;
    }

    public showDialogue(lines: string[], onComplete?: () => void) {
        this.currentLines = lines;
        this.currentLineIndex = 0;
        this.onCompleteCallback = onComplete || null;
        this.isShowing = true;
        this.setVisible(true);
        this.updateText();
    }

    private advance() {
        if (!this.isShowing) return;
        this.currentLineIndex++;
        if (this.currentLineIndex >= this.currentLines.length) {
            this.close();
        } else {
            this.updateText();
        }
    }

    private updateText() {
        this.textObj.setText(this.currentLines[this.currentLineIndex]);
    }

    private close() {
        this.isShowing = false;
        this.setVisible(false);
        if (this.onCompleteCallback) {
            this.onCompleteCallback();
        }
    }
}
