import { Pipe, PipeTransform, inject } from '@angular/core';
import { SettingsService } from '../../core/services/settings.service';

@Pipe({
  name: 'appCurrency',
  standalone: true,
  pure: false
})
export class CurrencyFormatPipe implements PipeTransform {
  private settingsService = inject(SettingsService);

  transform(value: number | undefined | null, showSymbol: boolean = true): string {
    if (value === undefined || value === null || isNaN(value)) {
      return '$0.00';
    }
    const symbol = this.settingsService.currentSettings?.currencySymbol || '$';
    const formatted = Number(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return showSymbol ? `${symbol}${formatted}` : formatted;
  }
}
