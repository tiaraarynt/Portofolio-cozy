import { Component } from '@angular/core';
import { Navbar } from './shared/components/navbar/navbar';
import { Hero } from './shared/components/hero/hero';
import { Education } from './shared/components/education/education';
import { OrganizationComponent } from './shared/components/organization/organization';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar, Hero, Education, OrganizationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}