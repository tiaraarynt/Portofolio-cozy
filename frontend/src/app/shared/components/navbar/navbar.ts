import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';

@Component({
    selector: 'app-navbar',
    standalone: true,
    templateUrl: './navbar.html',
    styleUrl: './navbar.css',
    imports: [TranslatePipe]
})
export class Navbar {
    languageService = inject(LanguageService);
    menuOpen = signal(false);

    toggleLanguage(): void {
        this.languageService.toggleLanguage();
    }

    toggleMenu(): void {
        this.menuOpen.update(open => !open);
    }

    closeMenu(): void {
        this.menuOpen.set(false);
    }
}
