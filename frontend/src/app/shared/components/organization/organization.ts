
import {
    AfterViewInit,
    ChangeDetectorRef,
    Component,
    ElementRef,
    OnDestroy,
    OnInit,
    ViewChild
} from '@angular/core';

import { Subscription } from 'rxjs';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';

import { LanguageService } from '../../../core/services/language.service';
import {
    OrganizationService,
    OrganizationContent
} from './organization.service';

gsap.registerPlugin(ScrollTrigger, Draggable);

@Component({
    selector: 'app-organization',
    standalone: true,
    imports: [],
    templateUrl: './organization.html',
    styleUrl: './organization.css'
})
export class OrganizationComponent implements OnInit, AfterViewInit, OnDestroy {

    @ViewChild('organizationSection')
    organizationSection!: ElementRef<HTMLElement>;

    @ViewChild('pegboardArea')
    pegboardArea!: ElementRef<HTMLElement>;

    @ViewChild('polaroid')
    polaroid!: ElementRef<HTMLElement>;

    @ViewChild('memoCard')
    memoCard!: ElementRef<HTMLElement>;

    @ViewChild('dragHint')
    dragHint!: ElementRef<HTMLElement>;

    organization: OrganizationContent | null = null;

    loading = true;
    error = false;

    private gsapContext?: gsap.Context;
    private draggableInstance?: Draggable;

    private languageSubscription?: Subscription;

    private viewReady = false;
    private animationsInitialized = false;
    private draggableInitialized = false;

    constructor(
        private organizationService: OrganizationService,
        private languageService: LanguageService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.loadOrganization(
            this.getCurrentLang()
        );

        this.languageSubscription =
            this.languageService.onLanguageChange().subscribe(() => {
                this.loadOrganization(
                    this.getCurrentLang()
                );
            });
    }

    ngAfterViewInit(): void {
        this.viewReady = true;
        this.initializeWhenReady();
    }

    private getCurrentLang(): 'en' | 'id' {
        return this.languageService.getCurrentLanguage() === 'id'
            ? 'id'
            : 'en';
    }

    private loadOrganization(lang: 'en' | 'id'): void {
        this.loading = true;
        this.error = false;

        this.organizationService
            .getOrganizationContent(lang)
            .subscribe({
                next: (response) => {
                    this.organization = response.data;
                    this.loading = false;
                    this.error = false;

                    this.cdr.detectChanges();

                    this.initializeWhenReady();
                },

                error: (err) => {
                    console.error(
                        'Failed to load organization content:',
                        err
                    );

                    this.loading = false;
                    this.error = true;

                    this.cdr.detectChanges();
                }
            });
    }

    private initializeWhenReady(): void {
        if (
            !this.viewReady ||
            !this.organization ||
            !this.organizationSection ||
            !this.pegboardArea ||
            !this.polaroid ||
            !this.memoCard ||
            !this.dragHint
        ) {
            return;
        }

        if (!this.animationsInitialized) {
            this.initializeAnimations();
            this.animationsInitialized = true;
        }

        if (!this.draggableInitialized) {
            this.initializeDraggable();
            this.draggableInitialized = true;
        }
    }

    private initializeAnimations(): void {
        this.gsapContext = gsap.context(() => {

            // Polaroid slide-in animation
            gsap.fromTo(
                this.polaroid.nativeElement,
                {
                    opacity: 0,
                    x: -90,
                    rotation: -12
                },
                {
                    opacity: 1,
                    x: 0,
                    rotation: -2,
                    duration: 1.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: this.organizationSection.nativeElement,
                        start: 'top 75%',
                        once: true
                    }
                }
            );

            // Memo card fade-up animation
            gsap.fromTo(
                this.memoCard.nativeElement,
                {
                    opacity: 0,
                    y: 45
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.9,
                    delay: 0.15,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: this.organizationSection.nativeElement,
                        start: 'top 75%',
                        once: true
                    }
                }
            );

        }, this.organizationSection.nativeElement);
    }

    private initializeDraggable(): void {
        const instances = Draggable.create(this.polaroid.nativeElement, {
            type: 'x,y',
            bounds: this.pegboardArea.nativeElement,
            inertia: false,
            cursor: 'grab',
            activeCursor: 'grabbing',

            onDragStart: () => {
                gsap.to(this.dragHint.nativeElement, {
                    opacity: 0,
                    y: -8,
                    scale: 0.85,
                    duration: 0.35,
                    ease: 'power2.out',
                    onComplete: () => {
                        this.dragHint.nativeElement.style.display = 'none';
                    }
                });
            }
        });

        this.draggableInstance = instances[0];
    }

    ngOnDestroy(): void {
        this.languageSubscription?.unsubscribe();

        this.draggableInstance?.kill();
        this.gsapContext?.revert();
    }
}
