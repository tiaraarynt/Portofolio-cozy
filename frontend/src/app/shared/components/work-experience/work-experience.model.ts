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

export interface WorkExperienceResponse {
    data: WorkExperience[];
}

