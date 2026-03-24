export interface DialogueSequence {
    lines: string[];
}

export const Dialogues: Record<string, Record<string, DialogueSequence>> = {
    'npc1': {
        'greeting': { lines: ['やあ！', 'きょうも いいてんき だね。'] },
        'quest1_start': { lines: ['ぼくは りんご が すきなんだ！', 'りんごを 5こ あつめて くれるかな？'] },
        'quest1_progress': { lines: ['りんごは まだ 5こ じゃないみたい。', 'あつまったら また はなしかけてね。'] },
        'quest1_complete': { lines: ['わあ！ 5こ あつまったね！', 'ほんとうに ありがとう！'] },
        'quest1_done': { lines: ['りんご、おいしかったよ。', 'たすかったよ！'] }
    },
    'npc2': {
        'greeting': { lines: ['こんにちは。'] },
        'quest2_start': { lines: ['あかい かんばん は もう よんだ？', 'むらのはずれ に あるんだよ。'] },
        'quest2_done': { lines: ['ああ、あの けんきゅうじょ だね。', 'むずかしい ほん が いっぱい あるんだ。'] }
    },
    'sign_red': {
        'read': { lines: ['「 ここは けんきゅうじょ です 」', '...と かいてある。'] }
    }
};
