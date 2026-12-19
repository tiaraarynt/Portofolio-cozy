
export interface Skill {
    id: number;
    name: string;
    iconSvg: string | null;
    displayOrder: number;
}

export interface SkillCategory {
    id: number;
    name: string;
    slug: string;
    colorTheme: string;
    fastenerType: 'clip' | 'pin' | 'paperclip';
    displayOrder: number;
    skills: Skill[];
}

export interface SkillsResponse {
    data: SkillCategory[];
}
