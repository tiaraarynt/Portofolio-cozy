export interface Project {
    id: number;
    title: string;
    category: string;
    periodLabel: string;
    badgeColor: string;
    thumbnailUrl: string;
    shortDescription: string;
    fullDescription: string;
    highlights: string[];
    techStack: string[];
    primaryLinkLabel: string;
    primaryLinkUrl: string;
    secondaryLinkLabel: string;
    secondaryLinkUrl: string;
    displayOrder: number;
}

export interface ProjectsResponse {
    data: Project[];
}
