
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
    providedIn: 'root'
})
export class LanguageService {
    private translate = inject(TranslateService);

    constructor() {
        this.translate.setFallbackLang('en');
        this.translate.use('en');
    }

    getCurrentLanguage(): string {
        return this.translate.getCurrentLang() || 'en';
    }

    toggleLanguage(): void {
        const currentLang = this.getCurrentLanguage();
        const newLang = currentLang === 'en' ? 'id' : 'en';

        this.translate.use(newLang);
    }

    onLanguageChange() {
        return this.translate.onLangChange;
    }

    setLanguage(lang: 'en' | 'id'): void {
        this.translate.use(lang);
    }
}
