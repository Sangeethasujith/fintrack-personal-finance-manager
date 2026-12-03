import { Component, OnInit } from '@angular/core';
import { SettingsService, UserProfile } from '../../core/services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent implements OnInit {

  profile: UserProfile | null = null;

  name = '';

  isLoading = false;
  isSaving = false;

  successMessage = '';
  errorMessage = '';

  constructor(private settingsService: SettingsService) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.settingsService.getProfile().subscribe({
      next: (response) => {
        this.profile = response.data;
        this.name = response.data.name;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Profile loading failed:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load profile.';

        this.isLoading = false;
      }
    });
  }

  updateProfile(): void {
    this.successMessage = '';
    this.errorMessage = '';

    const trimmedName = this.name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      this.errorMessage =
        'Name must contain between 2 and 80 characters.';
      return;
    }

    if (trimmedName === this.profile?.name) {
      this.successMessage = 'No changes to save.';
      return;
    }

    this.isSaving = true;

    this.settingsService.updateProfile(trimmedName).subscribe({
      next: (response) => {
        this.profile = response.data;
        this.name = response.data.name;

        this.successMessage = response.message;
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Profile update failed:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update profile.';

        this.isSaving = false;
      }
    });
  }
}