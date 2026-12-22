
import { Injectable, signal } from '@angular/core';

export type Language = 'EN' | 'ID';

@Injectable({
    providedIn: 'root'
})
export class LanguageService {
    language = signal<Language>('EN');

    toggleLanguage(): void {
        this.language.update(current =>
            current === 'EN' ? 'ID' : 'EN'
        );
    }

    setLanguage(language: Language): void {
        this.language.set(language);
    }
}
