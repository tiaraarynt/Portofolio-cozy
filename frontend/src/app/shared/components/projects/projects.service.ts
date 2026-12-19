import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { Project, ProjectsResponse } from './projects.model';

@Injectable({
    providedIn: 'root'
})
export class ProjectsService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/projects';

    getProjects(): Observable<Project[]> {
        return this.http
            .get<ProjectsResponse>(this.apiUrl)
            .pipe(
                map(response => response.data)
            );
    }
}
