export interface Quest {
    id: string;
    title: string;
    description: string;
    requiredApples: number;
}

export const Quests: Record<string, Quest> = {
    'quest1': {
        id: 'quest1',
        title: 'りんごあつめ',
        description: 'りんごを 5こ あつめてね！',
        requiredApples: 5
    },
    'quest2': {
        id: 'quest2',
        title: 'かんばんをよむ',
        description: 'あかい かんばん を よんでみて！',
        requiredApples: 0
    }
};
