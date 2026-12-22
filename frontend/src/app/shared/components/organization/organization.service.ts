
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrganizationUIContent {
    headingLabel: string;
    headingTitle: string;
    headerDescription: string;
    dragHint: string;
    polaroidInstruction: string;
    badgeCommittee: string;
    badgeEvent: string;
    contributionsTitle: string;
    deliverablesTitle: string;
    deliverable1: string;
    deliverable2: string;
    deliverable3: string;
}

export interface OrganizationContent {
    period: string;
    organization: string;
    eventName: string;
    teamName: string;
    jobTitle: string;
    uiContent: OrganizationUIContent;
    contributions: string[];
    deliverables: string[];
}

@Injectable({
    providedIn: 'root'
})
export class OrganizationService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/organization';

    getOrganizationContent(
        lang: 'en' | 'id'
    ): Observable<{ data: OrganizationContent }> {
        return this.http.get<{ data: OrganizationContent }>(
            `${this.apiUrl}?lang=${lang}`
        );
    }
}
