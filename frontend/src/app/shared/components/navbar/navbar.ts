import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  language = signal<'EN' | 'ID'>('EN');

  toggleLanguage() {
    this.language.update(current => current === 'EN' ? 'ID' : 'EN');
  }
}
