
import {
    Component,
    OnInit,
    OnDestroy,
    ChangeDetectorRef,
    inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
    DomSanitizer,
    SafeResourceUrl
} from '@angular/platform-browser';

import { Certification } from './certifications.model';
import { CertificationsService } from './certifications.service';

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

    // Default filter menampilkan semua sertifikat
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

                // Simpan seluruh data dari API
                this.certifications = data ?? [];

                // Tampilkan semua sertifikat saat pertama kali load
                this.selectedCategory = 'All';

                this.loading = false;

                // Perbarui tampilan setelah API berhasil
                this.cdr.detectChanges();

                console.log(
                    'Certifications loaded:',
                    this.filteredCertifications
                );
            },

            error: (err) => {

                console.error(
                    'Failed to load certifications:',
                    err
                );

                this.certifications = [];
                this.error = 'Unable to load certifications. Please try again.';
                this.loading = false;

                this.cdr.detectChanges();
            }

        });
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

    getAssetUrl(path: string | null): string {

        if (!path) return '';

        if (
            path.startsWith('http://') ||
            path.startsWith('https://')
        ) {
            return path;
        }

        return path.startsWith('/')
            ? path
            : `/${path}`;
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
    }
}
