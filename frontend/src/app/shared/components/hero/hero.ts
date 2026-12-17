
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild
} from '@angular/core';

import { gsap } from 'gsap';

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero implements AfterViewInit, OnDestroy {
  @ViewChild('heroSection') heroSection!: ElementRef<HTMLElement>;

  private ctx?: gsap.Context;
  private moveHandler?: (event: MouseEvent) => void;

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

      // 2. Heading: Hello, I'm static + Tiara typewriter looping
      const heading = section.querySelector('.hero-heading');

      if (heading) {
        const sans = heading.querySelector('.font-body');
        const serif = heading.querySelector('.hero-name');

        if (sans && serif) {
          sans.textContent = "Hello, I'm";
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
    if (this.moveHandler && this.heroSection) {
      this.heroSection.nativeElement.removeEventListener(
        'mousemove',
        this.moveHandler
      );
    }

    this.ctx?.revert();
  }
}
