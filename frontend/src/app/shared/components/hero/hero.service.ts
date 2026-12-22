import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface HeroContent {
    badge: string;
    greeting: string;
    description: string;
    cta: string;
    speech: string;
}

@Injectable({
    providedIn: 'root'
})
export class HeroService {
    private http = inject(HttpClient);

    private apiUrl = 'http://127.0.0.1:8000/api/hero';

    getHeroContent(lang: 'en' | 'id'): Observable<{ data: HeroContent }> {
        return this.http.get<{ data: HeroContent }>(
            `${this.apiUrl}?lang=${lang}`
        );
    }
}