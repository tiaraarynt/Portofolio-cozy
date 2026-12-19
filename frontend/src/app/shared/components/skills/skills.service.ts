
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SkillCategory, SkillsResponse } from './skills.model';

@Injectable({
    providedIn: 'root'
})
export class SkillsService {
    private http = inject(HttpClient);
    private apiUrl = 'http://127.0.0.1:8000/api/skills';

    getSkillCategories(): Observable<SkillCategory[]> {
        return this.http
            .get<SkillsResponse>(this.apiUrl)
            .pipe(map(response => response.data));
    }
}
