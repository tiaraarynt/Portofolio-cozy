
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
    WorkExperience,
    WorkExperienceResponse
} from './work-experience.model';

@Injectable({
    providedIn: 'root'
})
export class WorkExperienceService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/work-experiences';

    getWorkExperiences(): Observable<WorkExperience[]> {
        return this.http
            .get<WorkExperienceResponse>(this.apiUrl)
            .pipe(
                map(response => response.data)
            );
    }
}
