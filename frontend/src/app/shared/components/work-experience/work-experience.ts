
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
import { WorkExperienceService } from './work-experience.service';
import { WorkExperience } from './work-experience.model';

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
  private cdr = inject(ChangeDetectorRef);
  private host = inject(ElementRef);

  private revealObserver?: IntersectionObserver;

  experiences: WorkExperience[] = [];
  loading = true;
  error = '';

  selectedExperience: WorkExperience | null = null;

  ngOnInit(): void {
    this.loadExperiences();
  }

  ngAfterViewInit(): void {
    this.initScrollReveal();
  }

  loadExperiences(): void {
    this.workExperienceService.getWorkExperiences().subscribe({
      next: (data) => {
        this.experiences = data;

        if (data.length > 0) {
          this.selectedExperience = data[0];
        }

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('API Error:', err);

        this.error = 'Unable to load work experiences.';
        this.loading = false;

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
    this.revealObserver?.disconnect();
  }
}
