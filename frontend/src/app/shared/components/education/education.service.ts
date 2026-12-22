
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EducationScope {
    label: string;
    description: string;
}

export interface EducationUIContent {
    viewAll: string;
    heading1: string;
    heading2: string;
    cardLabel: string;
    headerNote: string;
    popupTitle: string;
    scopeLabel: string;
    scopeTitle: string;
    toolsLabel: string;
    categoryWeb: string;
    degreeLabel: string;
    footerQuote: string;
    categoryDesign: string;
    categoryDatabase: string;
    categoryProductivity: string;
}

export interface EducationCoursework {
    web: string[];
    design: string[];
    database: string[];
    productivity: string[];
}

export interface EducationContent {
    period: string;
    institution: string;
    degree: string;
    location: string;
    academicAchievement: string;
    gpa: number;
    scopes: EducationScope[];
    technologies: string[];
    uiContent: EducationUIContent;
    coursework: EducationCoursework;
}

@Injectable({
    providedIn: 'root'
})
export class EducationService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/education';

    getEducationContent(
        lang: 'en' | 'id'
    ): Observable<{ data: EducationContent }> {
        return this.http.get<{ data: EducationContent }>(
            `${this.apiUrl}?lang=${lang}`
        );
    }
}
