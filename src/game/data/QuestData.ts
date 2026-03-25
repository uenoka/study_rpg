export interface Quest {
    id: string;
    title: string;
    description: string;
}

export const Quests: Record<string, Quest> = {
    'intro_quest': {
        id: 'intro_quest',
        title: 'ひっこしの おてつだい',
        description: 'にもつ を ただしい へやに はこぼう'
    },
    'find_friend': {
        id: 'find_friend',
        title: 'ともだち さがし',
        description: 'おないどしの ともだち を さがそう'
    }
};
