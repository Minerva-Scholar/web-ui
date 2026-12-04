import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  getAvatarInitials,
  MnvAvatarComponent,
  MnvAvatarShape,
  MnvAvatarSize,
} from './avatar.component';

const FULL_NAME_THREE_WORDS = 'Ana Clara Souza';
const FULL_NAME_TWO_WORDS = 'Minerva Scholar';
const SINGLE_WORD_NAME = 'Minerva';
const SINGLE_LETTER_NAME = 'A';
const BLANK_NAME = '   ';
const CUSTOM_ALT = 'Foto de perfil da Ana';
const IMAGE_SRC_VALID = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const IMAGE_SRC_BROKEN = 'https://invalid.local/avatar-broken.png';
const IMAGE_SRC_RECOVERED = 'https://invalid.local/avatar-recovered.png';
const EXPLICIT_ICON = 'graduation-cap';
const FALLBACK_ICON = 'user';
const CUSTOM_CLASS = 'bg-accent-soft text-accent-soft-fg border-0';

@Component({
  imports: [MnvAvatarComponent],
  template: `
    <mnv-avatar
      [src]="src()"
      [name]="name()"
      [alt]="alt()"
      [icon]="icon()"
      [size]="size()"
      [shape]="shape()"
      [class]="extraClass()"
    />
  `,
})
class AvatarHostComponent {
  readonly src = signal<string | undefined>(undefined);
  readonly name = signal('');
  readonly alt = signal<string | undefined>(undefined);
  readonly icon = signal<string | undefined>(undefined);
  readonly size = signal<MnvAvatarSize>('md');
  readonly shape = signal<MnvAvatarShape>('circle');
  readonly extraClass = signal('');
}

describe('getAvatarInitials', () => {
  it('computes initials for multi-word, single-word, single-letter and blank names', () => {
    expect(getAvatarInitials(FULL_NAME_THREE_WORDS)).toBe('AS');
    expect(getAvatarInitials(FULL_NAME_TWO_WORDS)).toBe('MS');
    expect(getAvatarInitials(SINGLE_WORD_NAME)).toBe('MI');
    expect(getAvatarInitials(SINGLE_LETTER_NAME)).toBe('A');
    expect(getAvatarInitials('')).toBe('');
    expect(getAvatarInitials(BLANK_NAME)).toBe('');
  });
});

describe('MnvAvatarComponent', () => {
  it('renders initials from the first and last name and exposes accessible role and label', () => {
    const fixture = TestBed.createComponent(AvatarHostComponent);
    fixture.componentInstance.name.set(FULL_NAME_THREE_WORDS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-avatar');
    expect(hostEl.textContent?.trim()).toBe('AS');
    expect(hostEl.getAttribute('role')).toBe('img');
    expect(hostEl.getAttribute('aria-label')).toBe(FULL_NAME_THREE_WORDS);
    expect(hostEl.getAttribute('aria-hidden')).toBeNull();

    fixture.componentInstance.name.set(SINGLE_WORD_NAME);
    fixture.detectChanges();

    expect(hostEl.textContent?.trim()).toBe('MI');
    expect(hostEl.getAttribute('aria-label')).toBe(SINGLE_WORD_NAME);
  });

  it('renders img when src is provided and falls back to initials on error, resetting when src changes', () => {
    const fixture = TestBed.createComponent(AvatarHostComponent);
    fixture.componentInstance.src.set(IMAGE_SRC_VALID);
    fixture.componentInstance.name.set(FULL_NAME_TWO_WORDS);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-avatar');
    const imgEl: HTMLImageElement | null = hostEl.querySelector('img');

    expect(imgEl).not.toBeNull();
    expect(imgEl?.getAttribute('src')).toBe(IMAGE_SRC_VALID);
    expect(imgEl?.getAttribute('alt')).toBe(FULL_NAME_TWO_WORDS);
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(hostEl.getAttribute('aria-label')).toBeNull();

    fixture.componentInstance.alt.set(CUSTOM_ALT);
    fixture.componentInstance.src.set(IMAGE_SRC_BROKEN);
    fixture.detectChanges();

    const brokenImgEl: HTMLImageElement | null = hostEl.querySelector('img');
    expect(brokenImgEl?.getAttribute('alt')).toBe(CUSTOM_ALT);

    brokenImgEl?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(hostEl.querySelector('img')).toBeNull();
    expect(hostEl.textContent?.trim()).toBe('MS');
    expect(hostEl.getAttribute('role')).toBe('img');
    expect(hostEl.getAttribute('aria-label')).toBe(CUSTOM_ALT);

    fixture.componentInstance.src.set(IMAGE_SRC_RECOVERED);
    fixture.detectChanges();

    const recoveredImgEl: HTMLImageElement | null = hostEl.querySelector('img');
    expect(recoveredImgEl).not.toBeNull();
    expect(recoveredImgEl?.getAttribute('src')).toBe(IMAGE_SRC_RECOVERED);
  });

  it('renders explicit icon or fallback user icon when src and name are absent', () => {
    const fixture = TestBed.createComponent(AvatarHostComponent);
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-avatar');
    const fallbackIconEl: HTMLElement | null = hostEl.querySelector('mnv-icon i');

    expect(hostEl.getAttribute('aria-hidden')).toBe('true');
    expect(hostEl.getAttribute('role')).toBeNull();
    expect(fallbackIconEl?.className).toContain(`ph-${FALLBACK_ICON}`);

    fixture.componentInstance.icon.set(EXPLICIT_ICON);
    fixture.componentInstance.alt.set(CUSTOM_ALT);
    fixture.detectChanges();

    const explicitIconEl: HTMLElement | null = hostEl.querySelector('mnv-icon i');
    expect(explicitIconEl?.className).toContain(`ph-${EXPLICIT_ICON}`);
    expect(hostEl.getAttribute('role')).toBe('img');
    expect(hostEl.getAttribute('aria-label')).toBe(CUSTOM_ALT);
    expect(hostEl.getAttribute('aria-hidden')).toBeNull();
  });

  it('applies size and shape classes and merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(AvatarHostComponent);
    const hostEl: HTMLElement = fixture.nativeElement.querySelector('mnv-avatar');

    const expectedSizes: Record<MnvAvatarSize, string[]> = {
      sm: ['size-7', 'text-xs'],
      md: ['size-9', 'text-sm'],
      lg: ['size-11', 'text-base'],
    };

    for (const [size, tokens] of Object.entries(expectedSizes) as [MnvAvatarSize, string[]][]) {
      fixture.componentInstance.size.set(size);
      fixture.detectChanges();
      for (const token of tokens) {
        expect(hostEl.className).toContain(token);
      }
    }

    fixture.componentInstance.shape.set('circle');
    fixture.detectChanges();
    expect(hostEl.className).toContain('rounded-full');

    fixture.componentInstance.shape.set('rounded');
    fixture.detectChanges();
    expect(hostEl.className).toContain('rounded-default');
    expect(hostEl.className).not.toContain('rounded-full');

    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();
    expect(hostEl.className).toContain('bg-accent-soft');
    expect(hostEl.className).toContain('text-accent-soft-fg');
    expect(hostEl.className).toContain('border-0');
    expect(hostEl.className).not.toContain('bg-primary-soft');
  });
});
