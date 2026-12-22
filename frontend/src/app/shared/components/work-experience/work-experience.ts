import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import { WorkExperienceService } from './work-experience.service';
import { WorkExperience, WorkExperienceUIContent } from './work-experience.model';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-work-experience',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-experience.html',
  styleUrl: './work-experience.css'
})
export class WorkExperienceComponent
  implements OnInit, AfterViewInit, OnDestroy {

  private workExperienceService = inject(WorkExperienceService);
  private languageService = inject(LanguageService);
  private cdr = inject(ChangeDetectorRef);
  private host = inject(ElementRef);

  private revealObserver?: IntersectionObserver;
  private languageSubscription?: Subscription;

  experiences: WorkExperience[] = [];
  uiContent: WorkExperienceUIContent | null = null;

  loading = true;
  error = false;

  selectedExperience: WorkExperience | null = null;

  ngOnInit(): void {
    this.loadExperiences(this.getCurrentLang());

    this.languageSubscription = this.languageService
      .onLanguageChange()
      .subscribe(() => {
        this.loadExperiences(this.getCurrentLang());
      });
  }

  ngAfterViewInit(): void {
    this.initScrollReveal();
  }

  private getCurrentLang(): 'en' | 'id' {
    return this.languageService.getCurrentLanguage() === 'id'
      ? 'id'
      : 'en';
  }

  loadExperiences(lang: 'en' | 'id'): void {
    const selectedId = this.selectedExperience?.id;

    this.loading = true;
    this.error = false;

    this.workExperienceService.getWorkExperiences(lang).subscribe({
      next: (response) => {
        this.experiences = response.data;
        this.uiContent = response.uiContent;

        if (this.experiences.length > 0) {
          this.selectedExperience =
            this.experiences.find(item => item.id === selectedId)
            ?? this.experiences[0];
        } else {
          this.selectedExperience = null;
        }

        this.loading = false;
        this.error = false;

        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('API Error:', err);

        this.loading = false;
        this.error = true;

        this.cdr.detectChanges();
      }
    });
  }

  selectExperience(experience: WorkExperience): void {
    if (this.selectedExperience?.id === experience.id) {
      return;
    }

    this.selectedExperience = experience;
    this.cdr.detectChanges();
  }

  private initScrollReveal(): void {
    const section = this.host.nativeElement.querySelector(
      '.work-section'
    );

    if (!section) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      section.classList.add('is-visible');
      return;
    }

    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            section.classList.add('is-visible');
            this.revealObserver?.unobserve(section);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    this.revealObserver.observe(section);
  }

  ngOnDestroy(): void {
    this.languageSubscription?.unsubscribe();
    this.revealObserver?.disconnect();
  }
}