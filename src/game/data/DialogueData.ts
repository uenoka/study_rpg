export interface DialogueSequence {
    lines: string[];
}

export const Dialogues: Record<string, Record<string, DialogueSequence>> = {
    'chief': {
        'welcome': { lines: ['おお！ 新しく 越してきた人 だね！', '私は この村の 村長 だ、よろしく。', 'ええと、君の 名前 は......'] },
        'ask_age': { lines: ['そうか、{name} というのか。', 'いい 名前 だね！', 'ところで、{name} は いくつ なんだい？'] },
        'give_quest': { lines: ['{age}歳 か！', 'うちの村にも 確か 同い年 の子が\nいたはずだ。後で 話しかけてみてくれ！', 'ところで、ちょうど 今\n君の家の 引越し荷物 が 届いているんだ。', 'ダンボール を 少しだけ 運んで\nくれないかな？', 'ダンボール に 数字 が 書いてあるから\n同じ 数字 の 部屋に 置いてくれ。'] },
        'progress': { lines: ['ダンボールを ただしい部屋 に \n置いてくれるかな？'] },
        'complete': { lines: ['おお！ 全部 運んでくれて ありがとう！\n助かったよ。', 'なにか 困ったこと が あったら\nいつでも 私に 聞きに来てくれ。', 'さっきの話だが、ひろばの 近くに 同い年の\n友達が いるはずだから 探してごらん。\nじゃあな！'] }
    }
};
