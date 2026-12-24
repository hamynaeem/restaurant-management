import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { RestaurantSettings } from '../models/settings.model';
import { INITIAL_SETTINGS } from './mock-data';

const SETTINGS_KEY = 'rms_settings';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private settingsSubject = new BehaviorSubject<RestaurantSettings>(this.loadSettings());
  settings$ = this.settingsSubject.asObservable();

  private isDarkModeSubject = new BehaviorSubject<boolean>(this.settingsSubject.value.theme === 'dark');
  isDarkMode$ = this.isDarkModeSubject.asObservable();

  constructor() {
    this.applyTheme(this.settingsSubject.value.theme);
  }

  get currentSettings(): RestaurantSettings {
    return this.settingsSubject.value;
  }

  private loadSettings(): RestaurantSettings {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading settings', e);
    }
    return { ...INITIAL_SETTINGS };
  }

  updateSettings(newSettings: Partial<RestaurantSettings>): void {
    const updated = { ...this.settingsSubject.value, ...newSettings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    this.settingsSubject.next(updated);

    if (newSettings.theme && newSettings.theme !== this.settingsSubject.value.theme) {
      this.applyTheme(newSettings.theme);
    }
  }

  toggleTheme(): void {
    const newTheme = this.settingsSubject.value.theme === 'dark' ? 'light' : 'dark';
    this.updateSettings({ theme: newTheme });
    this.applyTheme(newTheme);
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const isDark = theme === 'dark';
    this.isDarkModeSubject.next(isDark);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-bs-theme', theme);
      if (isDark) {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    }
  }

  resetToDefaults(): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(INITIAL_SETTINGS));
    this.settingsSubject.next({ ...INITIAL_SETTINGS });
    this.applyTheme(INITIAL_SETTINGS.theme);
  }
}
