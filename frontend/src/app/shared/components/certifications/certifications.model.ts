
export interface Certification {
    id: number;
    title: string;
    issuer: string;
    badgeType: 'CERTIFICATE' | 'AWARD';
    category: 'National' | 'Achievement' | 'Professional' | 'Leadership';
    periodLabel: string;
    headerColor: string;
    thumbnailUrl: string | null;
    pdfUrl: string | null;
    displayOrder: number;
}

export interface CertificationsResponse {
    data: Certification[];
}
