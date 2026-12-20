
import {
    Component,
    OnInit,
    OnDestroy,
    ChangeDetectorRef,
    inject
} from '@angular/core';

import * as pdfjsLib from 'pdfjs-dist';
import { GlobalWorkerOptions } from 'pdfjs-dist';

import { CommonModule } from '@angular/common';

import {
    DomSanitizer,
    SafeResourceUrl
} from '@angular/platform-browser';

import { Certification } from './certifications.model';
import { CertificationsService } from './certifications.service';

// PDF.js Worker
GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.mjs';

@Component({
    selector: 'app-certifications',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './certifications.html',
    styleUrl: './certifications.css'
})
export class CertificationsComponent implements OnInit, OnDestroy {

    private certificationsService = inject(CertificationsService);
    private sanitizer = inject(DomSanitizer);
    private cdr = inject(ChangeDetectorRef);

    certifications: Certification[] = [];

    loading = true;
    error = '';

    selectedCategory = 'All';

    categories = [
        'All',
        'National',
        'Achievement',
        'Professional',
        'Leadership'
    ];

    selectedCertification: Certification | null = null;
    safePdfUrl: SafeResourceUrl | null = null;

    // PDF Preview
    pdfPreviews: Record<number, string> = {};

    // Thumbnail Error
    private failedThumbnailIds = new Set<number>();

    // =========================
    // INIT
    // =========================

    ngOnInit(): void {
        this.loadCertifications();
    }

    // =========================
    // LOAD CERTIFICATIONS
    // =========================

    loadCertifications(): void {

        this.loading = true;
        this.error = '';

        this.certificationsService.getCertifications().subscribe({

            next: (data) => {

                this.certifications = data ?? [];
                this.selectedCategory = 'All';

                this.failedThumbnailIds.clear();
                this.pdfPreviews = {};

                this.loading = false;

                this.cdr.detectChanges();

                console.log(
                    'Certifications loaded:',
                    this.certifications
                );

                // Generate preview setiap PDF
                this.certifications.forEach(cert => {

                    if (cert.pdfUrl) {
                        this.generatePdfPreview(cert);
                    } else {
                        console.warn(
                            'PDF URL is empty:',
                            cert.title,
                            cert
                        );
                    }

                });

            },

            error: (err) => {

                console.error(
                    'Failed to load certifications:',
                    err
                );

                this.certifications = [];

                this.error =
                    'Unable to load certifications. Please try again.';

                this.loading = false;

                this.cdr.detectChanges();

            }

        });
    }

    // =========================
    // GENERATE PDF PREVIEW
    // =========================

    async generatePdfPreview(cert: Certification): Promise<void> {

        if (!cert.pdfUrl || this.pdfPreviews[cert.id]) {
            return;
        }

        try {

            // Convert PDF path
            const pdfUrl: string = this.getAssetUrl(cert.pdfUrl);

            console.log('PDF URL:', pdfUrl);

            // Load PDF
            const loadingTask = pdfjsLib.getDocument({
                url: pdfUrl
            });

            console.log('PDF loading started:', cert.title);

            const pdf = await loadingTask.promise;

            console.log(
                'PDF loaded successfully:',
                cert.title,
                'Pages:',
                pdf.numPages
            );

            // Get first page
            const page = await pdf.getPage(1);

            const viewport = page.getViewport({
                scale: 1.5
            });

            // Create canvas
            const canvas = document.createElement('canvas');

            const context = canvas.getContext('2d');

            if (!context) {
                throw new Error('Canvas context is unavailable');
            }

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            // Render PDF page
            const renderTask = page.render({
                canvas: canvas,
                canvasContext: context,
                viewport: viewport
            });

            await renderTask.promise;

            // Convert canvas to image
            this.pdfPreviews[cert.id] =
                canvas.toDataURL('image/jpeg', 0.85);

            console.log(
                'PDF preview generated successfully:',
                cert.title
            );

            this.cdr.detectChanges();

        } catch (error) {

            console.error(
                'Failed to generate PDF preview:',
                cert.title,
                error
            );

            this.failedThumbnailIds.add(cert.id);

            this.cdr.detectChanges();

        }
    }

    // =========================
    // FILTER
    // =========================

    get filteredCertifications(): Certification[] {

        if (this.selectedCategory === 'All') {
            return this.certifications;
        }

        return this.certifications.filter(
            cert => cert.category === this.selectedCategory
        );

    }

    setCategory(category: string): void {
        this.selectedCategory = category;
    }

    // =========================
    // ASSET URL
    // =========================

    getAssetUrl(path: string | null | undefined): string {

        if (!path) {
            return '';
        }

        const value = path.trim();

        if (!value) {
            return '';
        }

        if (
            value.startsWith('http://') ||
            value.startsWith('https://')
        ) {
            return value;
        }

        return value.startsWith('/')
            ? value
            : `/${value}`;
    }

    // =========================
    // THUMBNAIL URL
    // =========================

    getThumbnailUrl(cert: Certification): string {

        // 1. PDF preview
        if (this.pdfPreviews[cert.id]) {
            return this.pdfPreviews[cert.id];
        }

        const thumbnail = cert.thumbnailUrl?.trim();

        // 2. Thumbnail URL
        if (thumbnail) {

            const driveId = this.extractGoogleDriveId(thumbnail);

            if (driveId) {
                return this.getGoogleDriveThumbnailUrl(driveId);
            }

            if (!this.isPdfUrl(thumbnail)) {
                return this.getAssetUrl(thumbnail);
            }

        }

        // 3. Google Drive PDF thumbnail
        if (cert.pdfUrl) {

            const pdfDriveId = this.extractGoogleDriveId(
                cert.pdfUrl
            );

            if (pdfDriveId) {
                return this.getGoogleDriveThumbnailUrl(pdfDriveId);
            }

        }

        return '';
    }

    // =========================
    // GOOGLE DRIVE
    // =========================

    private extractGoogleDriveId(url: string): string | null {

        if (!url) {
            return null;
        }

        const patterns = [
            /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
            /drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]+)/,
            /[?&]id=([a-zA-Z0-9_-]+)/
        ];

        for (const pattern of patterns) {

            const match = url.match(pattern);

            if (match?.[1]) {
                return match[1];
            }

        }

        return null;
    }

    private getGoogleDriveThumbnailUrl(fileId: string): string {

        return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;

    }

    // =========================
    // CHECK PDF URL
    // =========================

    private isPdfUrl(url: string): boolean {

        return /\.pdf($|[?#])/i.test(url);

    }

    // =========================
    // IMAGE ERROR HANDLER
    // =========================

    hasThumbnailFailed(cert: Certification): boolean {

        return this.failedThumbnailIds.has(cert.id);

    }

    onThumbnailError(cert: Certification): void {

        console.error(
            'Thumbnail failed to load:',
            cert.title,
            this.getThumbnailUrl(cert)
        );

        this.failedThumbnailIds.add(cert.id);

        this.cdr.detectChanges();

    }

    // =========================
    // PDF MODAL
    // =========================

    openCertification(certification: Certification): void {

        this.selectedCertification = certification;

        if (certification.pdfUrl) {

            const pdfUrl = this.getAssetUrl(
                certification.pdfUrl
            );

            this.safePdfUrl =
                this.sanitizer.bypassSecurityTrustResourceUrl(pdfUrl);

        } else {

            this.safePdfUrl = null;

        }

        document.body.style.overflow = 'hidden';

    }

    closeModal(): void {

        this.selectedCertification = null;
        this.safePdfUrl = null;

        document.body.style.overflow = '';

    }

    openPdfInNewTab(): void {

        if (!this.selectedCertification?.pdfUrl) {
            return;
        }

        const url = this.getAssetUrl(
            this.selectedCertification.pdfUrl
        );

        window.open(
            url,
            '_blank',
            'noopener,noreferrer'
        );

    }

    // =========================
    // CATEGORY ICON
    // =========================

    getCategoryIcon(category: string): string {

        const icons: Record<string, string> = {
            National: '★',
            Achievement: '🏆',
            Professional: '✦',
            Leadership: '✧'
        };

        return icons[category] ?? '✦';

    }

    // =========================
    // TRACK BY
    // =========================

    trackByCertification(
        index: number,
        certification: Certification
    ): number {

        return certification.id;

    }

    // =========================
    // CLEANUP
    // =========================

    ngOnDestroy(): void {

        document.body.style.overflow = '';

        this.selectedCertification = null;
        this.safePdfUrl = null;

        this.failedThumbnailIds.clear();
        this.pdfPreviews = {};

    }

}
