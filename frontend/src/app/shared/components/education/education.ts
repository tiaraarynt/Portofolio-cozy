
import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectorRef,
  ElementRef,
  ViewChild,
  HostListener
} from '@angular/core';

import { CommonModule, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class Education implements OnInit, AfterViewInit, OnDestroy {

  // =========================================
  // VIEW REFERENCES
  // =========================================

  @ViewChild('educationSection')
  educationSection!: ElementRef<HTMLElement>;

  @ViewChild('toolsButton')
  toolsButton?: ElementRef<HTMLButtonElement>;

  @ViewChild('toolsPopup')
  toolsPopup?: ElementRef<HTMLElement>;

  // =========================================
  // EDUCATION DATA
  // =========================================

  education: any = null;

  loading = true;
  error = '';

  // =========================================
  // ANIMATION
  // =========================================

  private viewReady = false;
  private animationContext?: gsap.Context;

  // =========================================
  // COURSEWORK TOOLS
  // =========================================

  showAllTools = false;

  coreTools: string[] = [
    'Laravel',
    'MySQL',
    'Figma',
    'Draw.io',
    'Black Box QA'
  ];

  webTools: string[] = [
    'HTML5',
    'CSS3',
    'Bootstrap',
    'Python',
    'VS Code',
    'Antigravity',
    'GitHub'
  ];

  databaseTools: string[] = [
    'MySQL',
    'PostgreSQL',
    'MongoDB'
  ];

  designTools: string[] = [
    'Figma',
    'Draw.io',
    'Canva',
    'Unity'
  ];

  productivityTools: string[] = [
    'Jira',
    'Excel',
    'Google Sheets'
  ];

  // =========================================
  // POPUP DIRECTION
  // =========================================

  popupDirection: 'top' | 'bottom' = 'bottom';

  private readonly popupGap = 8;
  private readonly popupMaxHeight = 300;

  toggleToolsPopup(): void {

    if (this.showAllTools) {
      this.closeToolsPopup();
      return;
    }

    this.showAllTools = true;

    this.cdr.detectChanges();

    requestAnimationFrame(() => {
      this.updatePopupDirection();
    });
  }

  closeToolsPopup(): void {
    this.showAllTools = false;
    this.cdr.detectChanges();
  }

  private updatePopupDirection(): void {

    if (!this.toolsButton) {
      return;
    }

    const buttonRect =
      this.toolsButton.nativeElement.getBoundingClientRect();

    const viewportHeight = window.innerHeight;

    const spaceAbove = buttonRect.top;

    const spaceBelow =
      viewportHeight - buttonRect.bottom;

    // Prefer the direction with enough available space.
    if (spaceBelow >= this.popupMaxHeight + this.popupGap) {
      this.popupDirection = 'bottom';
    } else if (spaceAbove >= this.popupMaxHeight + this.popupGap) {
      this.popupDirection = 'top';
    } else {
      this.popupDirection =
        spaceAbove > spaceBelow ? 'top' : 'bottom';
    }

    this.cdr.detectChanges();
  }

  // =========================================
  // VIEWPORT EVENTS
  // =========================================

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.showAllTools) {
      this.updatePopupDirection();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeToolsPopup();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    if (!this.showAllTools) {
      return;
    }

    const target = event.target as Node;

    const clickedButton =
      this.toolsButton?.nativeElement.contains(target);

    const clickedPopup =
      this.toolsPopup?.nativeElement.contains(target);

    if (!clickedButton && !clickedPopup) {
      this.closeToolsPopup();
    }
  }

  // =========================================
  // CONSTRUCTOR
  // =========================================

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  // =========================================
  // LOAD EDUCATION API
  // =========================================

  ngOnInit(): void {

    this.http.get<any>(
      'http://127.0.0.1:8000/api/education'
    ).subscribe({

      next: (response) => {

        this.education = response;
        this.loading = false;

        this.cdr.detectChanges();

        this.initializeWhenReady();
      },

      error: (err) => {

        console.error('EDUCATION API ERROR:', err);

        this.error = 'Failed to load education data.';
        this.loading = false;

        this.cdr.detectChanges();
      }

    });

  }

  // =========================================
  // AFTER VIEW INIT
  // =========================================

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.initializeWhenReady();
  }

  // =========================================
  // INITIALIZE GSAP
  // =========================================

  private initializeWhenReady(): void {

    if (
      !this.viewReady ||
      !this.education ||
      !this.educationSection
    ) {
      return;
    }

    requestAnimationFrame(() => {
      this.setupAnimations();
    });

  }

  private setupAnimations(): void {

    const section =
      this.educationSection.nativeElement;

    this.animationContext?.revert();

    this.animationContext = gsap.context(() => {

      const leftCard =
        section.querySelector('.education-card');

      const rightCard =
        section.querySelector('.scope-paper');

      const scopeItems =
        section.querySelectorAll('.scope-item');

      const tags =
        section.querySelectorAll('.technology-tag');

      if (!leftCard || !rightCard) {
        return;
      }

      gsap.set(leftCard, {
        opacity: 0,
        y: 25
      });

      gsap.set(rightCard, {
        opacity: 0,
        y: 25
      });

      gsap.set(scopeItems, {
        opacity: 0,
        y: 12
      });

      gsap.set(tags, {
        opacity: 0,
        y: 8
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          once: true
        }
      });

      timeline
        .to(leftCard, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out'
        })
        .to(rightCard, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.4')
        .to(scopeItems, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.12,
          ease: 'power2.out'
        }, '-=0.25')
        .to(tags, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          ease: 'power2.out'
        }, '-=0.2');

    }, section);

    ScrollTrigger.refresh();

  }

  // =========================================
  // IMAGE FALLBACK
  // =========================================

  onLogoError(event: Event): void {

    const image = event.target as HTMLImageElement;

    image.style.display = 'none';

  }

  // =========================================
  // CLEANUP
  // =========================================

  ngOnDestroy(): void {

    this.showAllTools = false;

    this.animationContext?.revert();

  }

}
