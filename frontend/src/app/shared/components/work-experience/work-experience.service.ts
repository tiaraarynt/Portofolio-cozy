import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
    WorkExperienceResponse
} from './work-experience.model';

@Injectable({
    providedIn: 'root'
})
export class WorkExperienceService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/work-experiences';

    getWorkExperiences(lang: 'en' | 'id'): Observable<WorkExperienceResponse> {
        const params = new HttpParams().set('lang', lang);

        return this.http.get<WorkExperienceResponse>(this.apiUrl, { params });
    }
}