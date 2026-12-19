
import {
    AfterViewInit,
    ChangeDetectorRef,
    Component,
    ElementRef,
    NgZone,
    OnDestroy,
    OnInit,
    ViewChild,
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { SkillsService } from './skills.service';
import { SkillCategory, Skill } from './skills.model';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import Matter from 'matter-js';

interface Candy {
    id: number;
    name: string;
    shortName: string;
    categoryName: string;
    categorySlug: string;
    color: string;
    icon: SafeHtml;
    radius: number;
    body?: Matter.Body;
}

@Component({
    selector: 'app-skills',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './skills.html',
    styleUrl: './skills.css',
})
export class SkillsComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('jarArea') jarArea!: ElementRef<HTMLDivElement>;
    @ViewChild('physicsCanvas') physicsCanvas!: ElementRef<HTMLCanvasElement>;

    categories: SkillCategory[] = [];
    softSkills: Skill[] = [];
    candies: Candy[] = [];

    loading = true;
    error = '';

    tooltipText = '';
    tooltipVisible = false;
    tooltipX = 0;
    tooltipY = 0;

    private engine?: Matter.Engine;
    private runner?: Matter.Runner;
    private mouseConstraint?: Matter.MouseConstraint;

    private animationFrame = 0;
    private initTimer?: ReturnType<typeof setTimeout>;
    private resizeTimer?: ReturnType<typeof setTimeout>;
    private resizeObserver?: ResizeObserver;

    private candyElements = new Map<number, HTMLElement>();
    private hoveredCandyId: number | null = null;

    private destroyed = false;
    private lastJarWidth = 0;
    private lastJarHeight = 0;
    private lastRadius = 0;

    private readonly DESKTOP_RADIUS = 50;
    private readonly MOBILE_RADIUS = 38;
    private readonly CANDY_GAP = 4;
    private readonly MOBILE_BREAKPOINT = 768;

    private touchMoveHandler?: (event: TouchEvent) => void;
    private contextMenuHandler?: (event: MouseEvent) => void;
    private windowResizeHandler?: () => void;

    private readonly categoryColors: Record<string, string> = {
        development: '#BAE6FD',
        'ui-ux-design': '#FEF08A',
        'tools-environment': '#FBCFE8',
        'testing-methods': '#FFEDD5',
    };

    constructor(
        private skillsService: SkillsService,
        private zone: NgZone,
        private cdr: ChangeDetectorRef,
        private sanitizer: DomSanitizer
    ) {}

    ngOnInit(): void {
        this.loadSkills();
    }

    ngAfterViewInit(): void {}

    ngOnDestroy(): void {
        this.destroyed = true;

        if (this.initTimer) clearTimeout(this.initTimer);
        if (this.resizeTimer) clearTimeout(this.resizeTimer);

        this.resizeObserver?.disconnect();

        if (this.windowResizeHandler) {
            window.removeEventListener('resize', this.windowResizeHandler);
        }

        cancelAnimationFrame(this.animationFrame);

        this.removeCanvasListeners();
        this.destroyPhysics();
        this.candyElements.clear();
    }

    // ==========================================
    // LOAD SKILLS FROM API
    // ==========================================

    private loadSkills(): void {
        this.skillsService.getSkillCategories().subscribe({
            next: (data) => {
                if (this.destroyed) return;

                this.categories = data;

                const softCategory = data.find(
                    category => category.slug === 'soft-skills'
                );

                this.softSkills = softCategory?.skills ?? [];

                this.candies = data
                    .filter(category => category.slug !== 'soft-skills')
                    .flatMap(category =>
                        category.skills.map(skill => ({
                            id: skill.id,
                            name: skill.name,
                            shortName: this.getShortName(skill.name),
                            categoryName: this.getCategoryShortName(category.name),
                            categorySlug: category.slug,
                            color:
                                this.categoryColors[category.slug] ||
                                category.colorTheme ||
                                '#FDF6E3',
                            icon: this.getSkillIcon(skill.name),
                            radius: this.getResponsiveRadius(),
                        }))
                    );

                this.loading = false;
                this.cdr.detectChanges();

                this.initTimer = setTimeout(() => {
                    if (this.destroyed) return;

                    this.initializePhysics();
                    this.observeJarSize();
                    this.observeWindowResize();
                }, 150);
            },

            error: () => {
                if (this.destroyed) return;

                this.error = 'Unable to load skills at the moment.';
                this.loading = false;
                this.cdr.detectChanges();
            },
        });
    }

    // ==========================================
    // RESPONSIVE RADIUS
    // ==========================================

    private getResponsiveRadius(): number {
        return window.innerWidth < this.MOBILE_BREAKPOINT
            ? this.MOBILE_RADIUS
            : this.DESKTOP_RADIUS;
    }

    // ==========================================
    // MATTER.JS INITIALIZATION
    // ==========================================

    private initializePhysics(): void {
        if (
            this.destroyed ||
            !this.jarArea ||
            !this.physicsCanvas ||
            this.candies.length === 0
        ) {
            return;
        }

        const jarContainer = this.jarArea.nativeElement;
        const canvas = this.physicsCanvas.nativeElement;

        const width = jarContainer.clientWidth;
        const height = jarContainer.clientHeight;

        if (!width || !height) return;

        // Radius ditentukan berdasarkan ukuran layar.
        const radius = this.getResponsiveRadius();
        const diameter = radius * 2;
        const gap = this.CANDY_GAP;
        const spacing = diameter + gap;

        // Sinkronkan ukuran visual HTML dengan Matter.js.
        this.candies.forEach(candy => {
            candy.radius = radius;
        });

        this.lastJarWidth = width;
        this.lastJarHeight = height;
        this.lastRadius = radius;

        canvas.width = width;
        canvas.height = height;

        this.cdr.detectChanges();

        this.zone.runOutsideAngular(() => {
            this.engine = Matter.Engine.create({
                enableSleeping: true,
                positionIterations: 10,
                velocityIterations: 8,
                constraintIterations: 4,
            });

            this.engine.gravity.x = 0;
            this.engine.gravity.y = 1;
            this.engine.gravity.scale = 0.001;

            const wallThickness = 50;

            const wallOptions: Matter.IChamferableBodyDefinition = {
                isStatic: true,
                restitution: 0.25,
                friction: 0.4,
            };

            const walls = [
                Matter.Bodies.rectangle(
                    -wallThickness / 2 + 2,
                    height / 2,
                    wallThickness,
                    height + wallThickness,
                    wallOptions
                ),
                Matter.Bodies.rectangle(
                    width + wallThickness / 2 - 2,
                    height / 2,
                    wallThickness,
                    height + wallThickness,
                    wallOptions
                ),
                Matter.Bodies.rectangle(
                    width / 2,
                    height + wallThickness / 2 - 2,
                    width,
                    wallThickness,
                    wallOptions
                ),
                Matter.Bodies.rectangle(
                    width / 2,
                    -wallThickness / 2 + 2,
                    width,
                    wallThickness,
                    wallOptions
                ),
            ];

            Matter.Composite.add(this.engine.world, walls);

            // Hitung area untuk posisi awal permen.
            const inset = radius + gap;
            const availableWidth = Math.max(1, width - inset * 2);
            const availableHeight = Math.max(1, height - inset * 2);

            const maxColumns = Math.max(
                1,
                Math.floor((availableWidth + gap) / spacing)
            );

            const maxRows = Math.max(
                1,
                Math.floor((availableHeight + gap) / spacing)
            );

            // Atur kolom sesuai kapasitas area.
            const minColumnsForHeight = Math.ceil(
                this.candies.length / maxRows
            );

            const columns = Math.min(
                this.candies.length,
                Math.max(
                    1,
                    Math.min(maxColumns, minColumnsForHeight)
                )
            );

            const rows = Math.ceil(this.candies.length / columns);

            const totalGridWidth =
                columns * diameter + (columns - 1) * gap;

            const totalGridHeight =
                rows * diameter + (rows - 1) * gap;

            const startX =
                (width - totalGridWidth) / 2 + radius;

            const startY =
                (height - totalGridHeight) / 2 + radius;

            this.candies.forEach((candy, index) => {
                const column = index % columns;
                const row = Math.floor(index / columns);

                const x = startX + column * spacing;
                const y = startY + row * spacing;

                candy.body = Matter.Bodies.circle(
                    x,
                    y,
                    candy.radius,
                    {
                        restitution: 0.25,
                        friction: 0.4,
                        frictionStatic: 0.5,
                        frictionAir: 0.015,
                        density: 0.001,
                        inertia: Infinity,
                        slop: 0.01,
                        sleepThreshold: 60,
                    }
                );

                Matter.Composite.add(this.engine!.world, candy.body);
            });

            // Mouse dan touch interaction.
            const mouse = Matter.Mouse.create(canvas);
            mouse.pixelRatio = 1;

            this.mouseConstraint = Matter.MouseConstraint.create(
                this.engine,
                {
                    mouse,
                    constraint: {
                        stiffness: 0.18,
                        damping: 0.08,
                        render: { visible: false },
                    },
                }
            );

            Matter.Composite.add(this.engine.world, this.mouseConstraint);

            this.touchMoveHandler = (event: TouchEvent) => {
                if (this.mouseConstraint?.body) {
                    event.preventDefault();
                }
            };

            this.contextMenuHandler = (event: MouseEvent) => {
                event.preventDefault();
            };

            canvas.addEventListener(
                'touchmove',
                this.touchMoveHandler,
                { passive: false }
            );

            canvas.addEventListener(
                'contextmenu',
                this.contextMenuHandler
            );

            this.runner = Matter.Runner.create({
                delta: 1000 / 60,
            });

            Matter.Runner.run(this.runner, this.engine);

            this.cacheCandyElements();
            this.animateCandies();
        });
    }

    // ==========================================
    // RESIZE OBSERVER
    // ==========================================

    private observeJarSize(): void {
        if (
            !this.jarArea ||
            this.resizeObserver ||
            typeof ResizeObserver === 'undefined'
        ) {
            return;
        }

        const jarContainer = this.jarArea.nativeElement;

        this.resizeObserver = new ResizeObserver(() => {
            if (this.destroyed) return;

            const width = jarContainer.clientWidth;
            const height = jarContainer.clientHeight;
            const radius = this.getResponsiveRadius();

            if (!width || !height) return;

            if (
                width === this.lastJarWidth &&
                height === this.lastJarHeight &&
                radius === this.lastRadius
            ) {
                return;
            }

            if (this.resizeTimer) clearTimeout(this.resizeTimer);

            this.resizeTimer = setTimeout(() => {
                if (!this.destroyed) this.rebuildPhysics();
            }, 180);
        });

        this.resizeObserver.observe(jarContainer);
    }

    // ==========================================
    // WINDOW RESIZE
    // ==========================================

    private observeWindowResize(): void {
        this.windowResizeHandler = () => {
            if (this.destroyed) return;

            if (this.resizeTimer) clearTimeout(this.resizeTimer);

            this.resizeTimer = setTimeout(() => {
                if (!this.destroyed) this.rebuildPhysics();
            }, 180);
        };

        window.addEventListener('resize', this.windowResizeHandler);
    }

    // ==========================================
    // REBUILD PHYSICS
    // ==========================================

    private rebuildPhysics(): void {
        if (this.destroyed) return;

        cancelAnimationFrame(this.animationFrame);

        this.removeCanvasListeners();
        this.destroyPhysics();

        this.candyElements.clear();
        this.hoveredCandyId = null;
        this.tooltipVisible = false;

        this.initializePhysics();
    }

    private removeCanvasListeners(): void {
        const canvas = this.physicsCanvas?.nativeElement;
        if (!canvas) return;

        if (this.touchMoveHandler) {
            canvas.removeEventListener(
                'touchmove',
                this.touchMoveHandler
            );
        }

        if (this.contextMenuHandler) {
            canvas.removeEventListener(
                'contextmenu',
                this.contextMenuHandler
            );
        }

        this.touchMoveHandler = undefined;
        this.contextMenuHandler = undefined;
    }

    private destroyPhysics(): void {
        if (this.runner) {
            Matter.Runner.stop(this.runner);
            this.runner = undefined;
        }

        if (this.engine) {
            if (this.mouseConstraint) {
                Matter.Composite.remove(
                    this.engine.world,
                    this.mouseConstraint
                );
            }

            Matter.Engine.clear(this.engine);
            this.engine = undefined;
        }

        this.mouseConstraint = undefined;

        this.candies.forEach(candy => {
            candy.body = undefined;
        });
    }

    // ==========================================
    // CANDY DOM ELEMENTS
    // ==========================================

    private cacheCandyElements(): void {
        const area = this.jarArea.nativeElement;

        this.candies.forEach(candy => {
            const element = area.querySelector<HTMLElement>(
                `[data-candy-id="${candy.id}"]`
            );

            if (element) {
                this.candyElements.set(candy.id, element);
            }
        });
    }

    private animateCandies(): void {
        const update = () => {
            if (!this.engine || this.destroyed) return;

            this.candies.forEach(candy => {
                if (!candy.body) return;

                const element = this.candyElements.get(candy.id);
                if (!element) return;

                const { x, y } = candy.body.position;

                element.style.left = `${x}px`;
                element.style.top = `${y}px`;
                element.style.transform = 'translate(-50%, -50%)';
            });

            this.updateHoveredCandy();

            this.animationFrame = requestAnimationFrame(update);
        };

        update();
    }

    // ==========================================
    // HOVER AND DRAG TOOLTIP
    // ==========================================

    private updateHoveredCandy(): void {
        if (!this.mouseConstraint || !this.engine) return;

        const mousePosition = this.mouseConstraint.mouse.position;

        const bodies = this.candies
            .filter(candy => candy.body)
            .map(candy => candy.body!);

        const selectedBody = Matter.Query.point(
            bodies,
            mousePosition
        )[0];

        const draggedBody = this.mouseConstraint.body;
        const activeBody = draggedBody || selectedBody;

        const candy = this.candies.find(
            item => item.body?.id === activeBody?.id
        );

        if (!candy?.body) {
            if (this.hoveredCandyId !== null) {
                this.hoveredCandyId = null;

                this.zone.run(() => {
                    this.tooltipVisible = false;
                    this.cdr.detectChanges();
                });
            }

            return;
        }

        const position = candy.body.position;

        this.tooltipX = position.x;
        this.tooltipY = Math.max(
            22,
            position.y - candy.radius - 12
        );

        if (this.hoveredCandyId !== candy.id) {
            this.hoveredCandyId = candy.id;

            this.zone.run(() => {
                this.tooltipText =
                    `${candy.name} • ${candy.categoryName}`;

                this.tooltipVisible = true;
                this.cdr.detectChanges();
            });
        }

        const tooltip = this.jarArea.nativeElement.querySelector<HTMLElement>(
            '.candy-tooltip'
        );

        if (tooltip) {
            tooltip.style.left = `${this.tooltipX}px`;
            tooltip.style.top = `${this.tooltipY}px`;
        }
    }

    // ==========================================
    // SHORT NAMES
    // ==========================================

    private getShortName(name: string): string {
        const shortNames: Record<string, string> = {
            PostgreSQL: 'Postgre',
            'Blender 3D': 'Blender',
            'SRS Documentation': 'SRS Docs',
            'Black Box Testing': 'Black Box',
            'SUS Usability Testing': 'SUS Testing',
        };

        return shortNames[name] || name;
    }

    private getCategoryShortName(name: string): string {
        const names: Record<string, string> = {
            DEVELOPMENT: 'Development',
            'UI/UX & 3D DESIGN': 'UI/UX & 3D Design',
            'TOOLS & ENVIRONMENT': 'Tools & Environment',
            'TESTING & METHODS': 'Testing & Methods',
        };

        return names[name.toUpperCase()] || name;
    }

    // ==========================================
    // BRAND AND OUTLINE ICONS
    // ==========================================

    getSkillIcon(name: string): SafeHtml {
        const skill = name.toLowerCase();

        const icons: Record<string, string> = {
            angular: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/angular/angular-original.svg',
            typescript: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
            php: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg',
            laravel: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg',
            mysql: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg',
            postgresql: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg',
            figma: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg',
            canva: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg',
            blender: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/blender/blender-original.svg',
            'draw.io': 'https://cdn.simpleicons.org/diagramsdotnet/F08705',
            'vs code': 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg',
            github: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg',
            postman: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg',
        };

        const match = Object.keys(icons).find(key => skill.includes(key));

        if (match) {
            return this.sanitizer.bypassSecurityTrustHtml(`
                <img class="candy-brand-icon"
                    src="${icons[match]}"
                    alt="${name}"
                    draggable="false">
            `);
        }

        if (skill.includes('srs')) {
            return this.outlineIcon(
                '<rect x="4" y="3" width="16" height="18" rx="2"/>' +
                '<path d="M8 8h8M8 12h8M8 16h5"/>'
            );
        }

        if (skill.includes('black box')) {
            return this.outlineIcon(
                '<path d="M9 11l3 3L22 4"/>' +
                '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
            );
        }

        if (skill.includes('sus')) {
            return this.outlineIcon(
                '<path d="M9 11l3 3L22 4"/>' +
                '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
            );
        }

        if (skill.includes('sdlc')) {
            return this.outlineIcon(
                '<path d="M20 7v5h-5"/>' +
                '<path d="M4 17v-5h5"/>' +
                '<path d="M5.6 9a7 7 0 0 1 11.5-2L20 12"/>' +
                '<path d="M18.4 15a7 7 0 0 1-11.5 2L4 12"/>'
            );
        }

        if (skill.includes('testing') || skill.includes('uat')) {
            return this.outlineIcon(
                '<path d="M9 11l3 3L22 4"/>' +
                '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'
            );
        }

        return this.outlineIcon(
            '<circle cx="12" cy="12" r="9"/>' +
            '<path d="M8 12h8M12 8v8"/>'
        );
    }

    // ==========================================
    // SOFT SKILL SVG ICONS
    // ==========================================

    getSoftSkillIcon(name: string): SafeHtml {
        const skill = name.toLowerCase();

        if (skill.includes('team collaboration')) {
            return this.outlineIcon(
                '<circle cx="9" cy="8" r="3"/>' +
                '<circle cx="17" cy="9" r="2.5"/>' +
                '<path d="M3.5 20c0-3.1 2.3-5 5.5-5s5.5 1.9 5.5 5"/>' +
                '<path d="M15 15c2.8-.2 5.5 1.4 5.5 4"/>'
            );
        }

        if (skill.includes('communication')) {
            return this.outlineIcon(
                '<path d="M4 5.5h16v11H11l-5 3v-3H4z"/>' +
                '<path d="M8 10h8M8 13.5h5"/>'
            );
        }

        if (skill.includes('adaptability')) {
            return this.outlineIcon(
                '<path d="M4 8a8 8 0 0 1 13-3l2 2"/>' +
                '<path d="M19 3v4h-4"/>' +
                '<path d="M20 16a8 8 0 0 1-13 3l-2-2"/>' +
                '<path d="M5 21v-4h4"/>'
            );
        }

        if (skill.includes('problem solving')) {
            return this.outlineIcon(
                '<path d="M9 18h6M10 21h4"/>' +
                '<path d="M8.5 14.5a7 7 0 1 1 7 0c-.8.6-1.1 1.4-1.1 2.5H9.6c0-1.1-.3-1.9-1.1-2.5z"/>' +
                '<path d="M12 7v4M10 9h4"/>'
            );
        }

        if (skill.includes('project') || skill.includes('time management')) {
            return this.outlineIcon(
                '<circle cx="12" cy="13" r="8"/>' +
                '<path d="M12 9v4l3 2M9 2h6M12 2v3"/>'
            );
        }

        if (skill.includes('critical thinking')) {
            return this.outlineIcon(
                '<circle cx="10.5" cy="10.5" r="6.5"/>' +
                '<path d="m15.5 15.5 5 5M8 10.5h5M10.5 8v5"/>'
            );
        }

        if (skill.includes('attention to detail')) {
            return this.outlineIcon(
                '<path d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6z"/>' +
                '<circle cx="12" cy="12" r="2.5"/>'
            );
        }

        return this.outlineIcon(
            '<circle cx="12" cy="12" r="9"/>' +
            '<path d="M8 12h8M12 8v8"/>'
        );
    }

    // ==========================================
    // SVG OUTLINE HELPER
    // ==========================================

    private outlineIcon(paths: string): SafeHtml {
        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="28" height="28"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="#3E2723"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">
                ${paths}
            </svg>
        `;

        return this.sanitizer.bypassSecurityTrustHtml(svg);
    }

    // ==========================================
    // TRACK BY
    // ==========================================

    trackByCategory(index: number, category: SkillCategory): number {
        return category.id;
    }

    trackBySkill(index: number, skill: Skill): number {
        return skill.id;
    }

    trackByCandy(index: number, candy: Candy): number {
        return candy.id;
    }
}
