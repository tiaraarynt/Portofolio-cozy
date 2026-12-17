
import {
    AfterViewInit,
    Component,
    ElementRef,
    OnDestroy,
    ViewChild
} from '@angular/core';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(ScrollTrigger, Draggable);

@Component({
    selector: 'app-organization',
    standalone: true,
    templateUrl: './organization.html',
    styleUrl: './organization.css'
})
export class OrganizationComponent implements AfterViewInit, OnDestroy {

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

    private gsapContext?: gsap.Context;
    private draggableInstance?: Draggable;

    ngAfterViewInit(): void {
        this.initializeAnimations();
        this.initializeDraggable();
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
        this.draggableInstance?.kill();
        this.gsapContext?.revert();
    }
}
