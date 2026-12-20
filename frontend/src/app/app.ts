
import { Component } from '@angular/core';
import { Navbar } from './shared/components/navbar/navbar';
import { Hero } from './shared/components/hero/hero';
import { Education } from './shared/components/education/education';
import { OrganizationComponent } from './shared/components/organization/organization';
import { WorkExperienceComponent } from './shared/components/work-experience/work-experience';
import { ProjectsComponent } from './shared/components/projects/projects';
import { CertificationsComponent } from './shared/components/certifications/certifications';
import { SkillsComponent } from './shared/components/skills/skills';
import { ContactComponent } from './shared/components/contact/contact';
import { FooterComponent } from './shared/components/footer/footer';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Navbar,
    Hero,
    Education,
    OrganizationComponent,
    WorkExperienceComponent,
    ProjectsComponent,
    CertificationsComponent,
    SkillsComponent,
    ContactComponent,
    FooterComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App { }
