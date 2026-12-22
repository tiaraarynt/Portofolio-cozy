
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { gsap } from 'gsap';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import { HeroService, HeroContent } from './hero.service';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('heroSection') heroSection!: ElementRef<HTMLElement>;

  private heroService = inject(HeroService);
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);

  private languageSubscription?: Subscription;
  private contentSubscription?: Subscription;

  private lastRequestedLang?: string;

  heroContent: HeroContent | null = null;

  private ctx?: gsap.Context;
  private moveHandler?: (event: MouseEvent) => void;

  ngOnInit(): void {
    // Listen for language changes from Navbar
    this.languageSubscription = this.translate.onLangChange.subscribe(
      (event) => {
        this.loadHeroContent(event.lang);
      }
    );

    // Load initial language
    this.loadHeroContent(this.languageService.getCurrentLanguage());
  }

  private loadHeroContent(lang: string): void {
    const selectedLang = lang === 'id' ? 'id' : 'en';

    // Prevent duplicate requests for the same language
    if (this.lastRequestedLang === selectedLang) {
      return;
    }

    this.lastRequestedLang = selectedLang;

    this.contentSubscription?.unsubscribe();

    this.contentSubscription = this.heroService
      .getHeroContent(selectedLang)
      .subscribe({
        next: (response) => {
          console.log('Hero API Response:', response);

          this.heroContent = response.data;

          // Update Angular view
          this.cdr.detectChanges();

          // Ensure text elements are visible
          const section = this.heroSection?.nativeElement;

          if (section) {
            const textElements = [
              section.querySelector('.hero-badge'),
              section.querySelector('.hero-description'),
              section.querySelector('.hero-button')
            ];

            gsap.killTweensOf(textElements);

            gsap.set(textElements, {
              opacity: 1,
              y: 0
            });
          }
        },
        error: (error) => {
          console.error('Hero API Error:', error);

          // Allow retry if request fails
          this.lastRequestedLang = undefined;
        }
      });
  }

  ngAfterViewInit(): void {
    const section = this.heroSection.nativeElement;

    this.ctx = gsap.context(() => {

      // 1. Badge entrance
      gsap.from('.hero-badge', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: 'power3.out',
      });

      // 2. Heading: translated greeting + Tiara typewriter
      const heading = section.querySelector('.hero-heading');

      if (heading) {
        const serif = heading.querySelector('.hero-name');

        if (serif) {
          serif.textContent = '';

          const typing = { value: 0 };

          gsap.to(typing, {
            value: 7,
            duration: 0.8,
            ease: 'none',
            repeat: -1,
            yoyo: true,
            repeatDelay: 0.5,
            onUpdate: () => {
              serif.textContent = ' Tiara.'.slice(
                0,
                Math.floor(typing.value)
              );
            },
          });
        }
      }

      // 3. Description entrance
      gsap.from('.hero-description', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        delay: 0.3,
        ease: 'power3.out',
      });

      // 4. Button entrance
      gsap.from('.hero-button', {
        opacity: 0,
        y: 20,
        duration: 0.7,
        delay: 0.5,
        ease: 'power3.out',
      });

      // 5. Profile photo pop-in
      gsap.from('.profile-frame', {
        opacity: 0,
        scale: 0.9,
        duration: 0.9,
        delay: 0.2,
        ease: 'back.out(1.7)',
      });

      // 6. Floating stickers
      gsap.to('.float-sticker', {
        y: -12,
        rotation: 5,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        stagger: 0.35,
        ease: 'sine.inOut',
      });

    }, section);

    // 7. Mouse parallax
    this.moveHandler = (event: MouseEvent) => {
      const bounds = section.getBoundingClientRect();

      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;

      gsap.to('.parallax-item', {
        x: (index, target) => {
          const depth = Number(
            (target as HTMLElement).dataset['depth'] || 10
          );

          return x * depth;
        },
        y: (index, target) => {
          const depth = Number(
            (target as HTMLElement).dataset['depth'] || 10
          );

          return y * depth;
        },
        duration: 0.7,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    section.addEventListener('mousemove', this.moveHandler);
  }

  ngOnDestroy(): void {
    this.languageSubscription?.unsubscribe();
    this.contentSubscription?.unsubscribe();

    if (this.moveHandler && this.heroSection) {
      this.heroSection.nativeElement.removeEventListener(
        'mousemove',
        this.moveHandler
      );
    }

    this.ctx?.revert();
  }
}
