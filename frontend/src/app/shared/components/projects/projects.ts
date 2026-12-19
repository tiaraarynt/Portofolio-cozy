import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Project } from './projects.model';
import { ProjectsService } from './projects.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class ProjectsComponent implements OnInit, OnDestroy {

  private projectsService = inject(ProjectsService);
  private cdr = inject(ChangeDetectorRef);

  private failedImages = new Set<number>();

  isImageFailed(projectId: number): boolean {
    return this.failedImages.has(projectId);
  }

  onImageError(projectId: number): void {
    this.failedImages.add(projectId);
  }

  projects: Project[] = [];

  loading = true;
  error = '';

  currentIndex = 0;
  selectedProject: Project | null = null;

  showModal = false;

  private pointerStartX = 0;
  private pointerStartY = 0;
  private dragMoved = false;

  private readonly dragThreshold = 50;

  ngOnInit(): void {
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.showModal = false;
    document.body.style.overflow = '';
  }

  loadProjects(): void {
    this.projectsService.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.currentIndex = 0;
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Projects API Error:', err);
        this.error = 'Unable to load projects.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }

  // INFINITE LOOP NAVIGATION

  nextProject(): void {
    if (!this.projects.length) return;

    this.currentIndex =
      (this.currentIndex + 1) % this.projects.length;
  }

  previousProject(): void {
    if (!this.projects.length) return;

    this.currentIndex =
      (this.currentIndex - 1 + this.projects.length)
      % this.projects.length;
  }

  goToProject(index: number): void {
    this.currentIndex = index;
  }

  // CALCULATE CARD POSITION

  getOffset(index: number): number {
    const total = this.projects.length;

    if (!total) return 0;

    let offset = index - this.currentIndex;

    if (offset > total / 2) {
      offset -= total;
    }

    if (offset < -total / 2) {
      offset += total;
    }

    return offset;
  }

  getCardStyle(index: number): Record<string, string | number> {
    const offset = this.getOffset(index);
    const distance = Math.abs(offset);

    const rotation = offset === 0
      ? 0
      : Math.sign(offset) * Math.min(distance * 6, 15);

    const scale = distance === 0
      ? 1
      : distance === 1
        ? 0.94
        : 0.88;

    return {
      transform: `translateX(${offset * 82}%) rotate(${rotation}deg) scale(${scale})`,
      zIndex: 30 - distance,
      opacity: distance === 0 ? 1 : distance <= 2 ? 0.9 : 0,
      visibility: distance <= 2 ? 'visible' : 'hidden',
      pointerEvents: distance <= 2 ? 'auto' : 'none'
    };
  }
  // CARD CLICK

  handleCardClick(index: number): void {
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }

    if (index !== this.currentIndex) {
      this.goToProject(index);
      return;
    }

    this.openModal();
  }

  // DRAG & SWIPE

  onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.clientX;
    this.pointerStartY = event.clientY;
    this.dragMoved = false;
  }

  onPointerUp(event: PointerEvent): void {
    const deltaX = event.clientX - this.pointerStartX;
    const deltaY = event.clientY - this.pointerStartY;

    if (
      Math.abs(deltaX) > this.dragThreshold &&
      Math.abs(deltaX) > Math.abs(deltaY)
    ) {
      this.dragMoved = true;

      if (deltaX < 0) {
        this.nextProject();
      } else {
        this.previousProject();
      }
    }
  }

  // MODAL

  openModal(): void {
    const project = this.projects[this.currentIndex];

    if (!project) return;

    this.selectedProject = project;
    this.showModal = true;

    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedProject = null;

    document.body.style.overflow = '';
  }

  modalNext(): void {
    this.nextProject();

    this.selectedProject = this.projects[this.currentIndex];
  }

  modalPrevious(): void {
    this.previousProject();

    this.selectedProject = this.projects[this.currentIndex];
  }

  // IMAGE URL

  getImageUrl(path: string | null | undefined): string {
    if (!path) return '';

    if (
      path.startsWith('http://') ||
      path.startsWith('https://') ||
      path.startsWith('/')
    ) {
      return path;
    }

    return `/${path}`;
  }

  // KEYBOARD

  onModalKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeModal();
    }

    if (event.key === 'ArrowRight') {
      this.modalNext();
    }

    if (event.key === 'ArrowLeft') {
      this.modalPrevious();
    }
  }

  trackByProject(index: number, project: Project): number {
    return project.id;
  }
}
