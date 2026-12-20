
import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class ContactComponent implements OnDestroy {
  readonly email = 'tiaraariyantoputrii@gmail.com';

  copied = false;
  private copyTimeout?: ReturnType<typeof setTimeout>;

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.email);

      this.copied = true;

      if (this.copyTimeout) {
        clearTimeout(this.copyTimeout);
      }

      this.copyTimeout = setTimeout(() => {
        this.copied = false;
      }, 2000);
    } catch (error) {
      console.error('Failed to copy email:', error);
    }
  }

  ngOnDestroy(): void {
    if (this.copyTimeout) {
      clearTimeout(this.copyTimeout);
    }
  }
}
