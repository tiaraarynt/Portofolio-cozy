
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
    Certification,
    CertificationsResponse
} from './certifications.model';

@Injectable({
    providedIn: 'root'
})
export class CertificationsService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/certifications';

    getCertifications(): Observable<Certification[]> {
        return this.http
            .get<CertificationsResponse>(this.apiUrl)
            .pipe(
                map(response => response.data)
            );
    }
}
