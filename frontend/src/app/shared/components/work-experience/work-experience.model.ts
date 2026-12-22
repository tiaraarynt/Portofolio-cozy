export interface WorkExperience {
    id: number;
    position: string;
    company: string;
    period: string;
    badgeColor: string;
    logoPath: string | null;
    contributions: string[];
    tags: string[];
    sortOrder: number;
}

export interface WorkExperienceUIContent {
    selectExperience: string;
    headingLabel: string;
    headingTitle: string;
    subtitle: string;
    loading: string;
    error: string;
    recordLabel: string;
    contributionsTitle: string;
    toolsTitle: string;
    footer: string;
}

export interface WorkExperienceResponse {
    data: WorkExperience[];
    uiContent: WorkExperienceUIContent;
}