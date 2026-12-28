import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  MnvButtonComponent,
  MnvButtonSize,
  MnvButtonVariant,
  MnvIconButtonComponent,
  MnvIconButtonVariant,
} from './index';

const BUTTON_LABEL = 'Salvar alterações';
const LINK_LABEL = 'Abrir guia';
const SUBMIT_LABEL = 'Enviar';
const LEADING_ICON = 'plus';
const TRAILING_ICON = 'arrow-right';
const ACTION_ICON = 'pencil-simple';
const ICON_BUTTON_ARIA_LABEL = 'Editar registro';
const ICON_BUTTON_LABELLED_BY_ID = 'icon-action-label';
const ICON_BUTTON_ARIA_ERROR =
  'mnvIconButton requires an aria-label or aria-labelledby attribute for accessibility.';
const CUSTOM_CLASS = 'tracking-wide shadow-sm';
const LINK_LABEL_UNDERLINE_CLASS = 'group-hover/mnv-button:underline';

@Component({
  imports: [MnvButtonComponent],
  template: `
    <button
      mnvButton
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading()"
      [leadingIcon]="leadingIcon()"
      [trailingIcon]="trailingIcon()"
      [class]="extraClass()"
      (click)="handleClick()"
    >
      {{ label() }}
    </button>
    <a
      mnvButton
      href="#section"
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading()"
      (click)="handleLinkClick()"
    >
      {{ linkLabel() }}
    </a>
  `,
})
class ButtonHostComponent {
  readonly label = signal(BUTTON_LABEL);
  readonly linkLabel = signal(LINK_LABEL);
  readonly variant = signal<MnvButtonVariant>('primary');
  readonly size = signal<MnvButtonSize>('lg');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  readonly leadingIcon = signal<string | undefined>(undefined);
  readonly trailingIcon = signal<string | undefined>(undefined);
  readonly extraClass = signal('');
  readonly clickCount = signal(0);
  readonly linkClickCount = signal(0);

  handleClick(): void {
    this.clickCount.update((count) => count + 1);
  }

  handleLinkClick(): void {
    this.linkClickCount.update((count) => count + 1);
  }
}

@Component({
  imports: [MnvIconButtonComponent],
  template: `
    <button
      [mnvIconButton]="icon()"
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled()"
      [loading]="loading()"
      [class]="extraClass()"
      [attr.aria-label]="ariaLabel()"
      (click)="handleClick()"
    ></button>
  `,
})
class IconButtonHostComponent {
  readonly icon = signal(ACTION_ICON);
  readonly variant = signal<MnvIconButtonVariant>('primary');
  readonly size = signal<MnvButtonSize>('lg');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  readonly extraClass = signal('');
  readonly ariaLabel = signal(ICON_BUTTON_ARIA_LABEL);
  readonly clickCount = signal(0);

  handleClick(): void {
    this.clickCount.update((count) => count + 1);
  }
}

@Component({
  imports: [MnvButtonComponent, MnvIconButtonComponent],
  template: `
    <button mnvButton type="submit">${SUBMIT_LABEL}</button>
    <button [mnvIconButton]="icon" type="submit" [attr.aria-label]="ariaLabel"></button>
  `,
})
class SubmitOverrideHostComponent {
  readonly icon = ACTION_ICON;
  readonly ariaLabel = ICON_BUTTON_ARIA_LABEL;
}

@Component({
  imports: [MnvIconButtonComponent],
  template: `<button [mnvIconButton]="icon"></button>`,
})
class MissingAriaIconButtonHostComponent {
  readonly icon = ACTION_ICON;
}

@Component({
  imports: [MnvIconButtonComponent],
  template: `
    <span [id]="labelId">${ICON_BUTTON_ARIA_LABEL}</span>
    <button [mnvIconButton]="icon" [attr.aria-labelledby]="labelId"></button>
  `,
})
class AriaLabelledByIconButtonHostComponent {
  readonly icon = ACTION_ICON;
  readonly labelId = ICON_BUTTON_LABELLED_BY_ID;
}

describe('MnvButtonComponent', () => {
  it('renders projected content with default primary variant, lg size, rounded-default and focus-ring', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    expect(buttonEl.textContent?.trim()).toBe(BUTTON_LABEL);
    expect(buttonEl.className).toContain('bg-primary');
    expect(buttonEl.className).toContain('text-primary-fg');
    expect(buttonEl.className).toContain('h-control-lg');
    expect(buttonEl.className).toContain('rounded-default');
    expect(buttonEl.className).toContain('focus-visible:focus-ring');
    expect(buttonEl.disabled).toBe(false);
  });

  it('applies classes for every variant including soft and destructive focus ring', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    const expectedByVariant: Record<MnvButtonVariant, string[]> = {
      primary: [
        'bg-primary',
        'text-primary-fg',
        'hover:bg-primary-hover',
        'focus-visible:focus-ring',
      ],
      secondary: [
        'bg-surface',
        'text-foreground',
        'border-default',
        'hover:bg-surface-hover',
        'hover:border-hover',
        'focus-visible:focus-ring',
      ],
      soft: [
        'bg-primary-soft',
        'text-primary-soft-fg',
        'hover:bg-primary-soft-hover',
        'focus-visible:focus-ring',
      ],
      ghost: [
        'bg-transparent',
        'text-foreground',
        'hover:bg-foreground/10',
        'active:bg-foreground/10',
        'focus-visible:focus-ring',
      ],
      destructive: [
        'bg-destructive',
        'text-destructive-fg',
        'hover:bg-destructive-hover',
        'focus-visible:focus-ring-destructive',
      ],
      link: [
        'group/mnv-button',
        'bg-transparent',
        'text-primary-soft-fg',
        'focus-visible:focus-ring',
      ],
    };

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');

    for (const [variant, tokens] of Object.entries(expectedByVariant) as [
      MnvButtonVariant,
      string[],
    ][]) {
      fixture.componentInstance.variant.set(variant);
      fixture.detectChanges();

      for (const token of tokens) {
        expect(buttonEl.className).toContain(token);
      }
    }
  });

  it('underlines only the label of the link variant on hover, never the icons', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.variant.set('link');
    fixture.componentInstance.leadingIcon.set(LEADING_ICON);
    fixture.componentInstance.trailingIcon.set(TRAILING_ICON);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    const labelEl = buttonEl.querySelector('span') as HTMLSpanElement;

    expect(buttonEl.className).not.toContain('hover:underline');
    expect(labelEl.textContent?.trim()).toBe(BUTTON_LABEL);
    expect(labelEl.className).toContain(LINK_LABEL_UNDERLINE_CLASS);
    for (const iconEl of Array.from(buttonEl.querySelectorAll('mnv-icon'))) {
      expect(iconEl.className).not.toContain('underline');
    }

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(labelEl.className).not.toContain(LINK_LABEL_UNDERLINE_CLASS);

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.variant.set('primary');
    fixture.detectChanges();
    expect(labelEl.className).not.toContain(LINK_LABEL_UNDERLINE_CLASS);
  });

  it('applies control heights for sm, md and lg sizes', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');

    fixture.componentInstance.size.set('sm');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('h-control-sm');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('h-control-md');

    fixture.componentInstance.size.set('lg');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('h-control-lg');
  });

  it('renders leadingIcon and trailingIcon via mnv-icon', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.leadingIcon.set(LEADING_ICON);
    fixture.componentInstance.trailingIcon.set(TRAILING_ICON);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    const icons = buttonEl.querySelectorAll('mnv-icon');
    expect(icons.length).toBe(2);
    expect(icons[0].querySelector('i')?.className).toContain(`ph-${LEADING_ICON}`);
    expect(icons[1].querySelector('i')?.className).toContain(`ph-${TRAILING_ICON}`);
  });

  it('shows inline spinner, sets aria-busy and blocks clicks while loading', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.leadingIcon.set(LEADING_ICON);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    buttonEl.click();
    expect(fixture.componentInstance.clickCount()).toBe(1);

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const spinnerEl: SVGElement | null = buttonEl.querySelector('svg.animate-spin');
    expect(spinnerEl).not.toBeNull();
    expect(buttonEl.getAttribute('aria-busy')).toBe('true');
    expect(buttonEl.getAttribute('aria-disabled')).toBe('true');
    expect(buttonEl.hasAttribute('data-pending')).toBe(true);
    expect(buttonEl.querySelectorAll('mnv-icon').length).toBe(0);

    buttonEl.click();
    expect(fixture.componentInstance.clickCount()).toBe(1);
  });

  it('applies neutral gray disabled tokens and blocks clicks on button and anchor hosts', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.variant.set('destructive');
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    const anchorEl: HTMLAnchorElement = fixture.nativeElement.querySelector('a[mnvButton]');

    for (const el of [buttonEl, anchorEl]) {
      expect(el.className).toContain('bg-disabled');
      expect(el.className).toContain('text-disabled');
      expect(el.className).toContain('border-disabled');
      expect(el.className).toContain('cursor-not-allowed');
      expect(el.className).not.toContain('bg-destructive');
    }

    expect(buttonEl.disabled).toBe(true);
    expect(buttonEl.hasAttribute('data-disabled')).toBe(true);
    expect(anchorEl.getAttribute('aria-disabled')).toBe('true');

    buttonEl.click();
    anchorEl.click();
    expect(fixture.componentInstance.clickCount()).toBe(0);
    expect(fixture.componentInstance.linkClickCount()).toBe(0);
  });

  it('applies type="button" by default on button host, omits type on anchor host and allows submit override', () => {
    const defaultFixture = TestBed.createComponent(ButtonHostComponent);
    defaultFixture.detectChanges();

    const buttonEl: HTMLButtonElement =
      defaultFixture.nativeElement.querySelector('button[mnvButton]');
    const anchorEl: HTMLAnchorElement = defaultFixture.nativeElement.querySelector('a[mnvButton]');
    expect(buttonEl.getAttribute('type')).toBe('button');
    expect(anchorEl.getAttribute('type')).toBeNull();

    const submitFixture = TestBed.createComponent(SubmitOverrideHostComponent);
    submitFixture.detectChanges();

    const submitButtonEl: HTMLButtonElement =
      submitFixture.nativeElement.querySelector('button[mnvButton]');
    expect(submitButtonEl.getAttribute('type')).toBe('submit');
  });

  it('merges custom classes via cn()', () => {
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button[mnvButton]');
    expect(buttonEl.className).toContain('tracking-wide');
    expect(buttonEl.className).toContain('shadow-sm');
  });
});

describe('MnvIconButtonComponent', () => {
  it('renders square lg control by default with bold Phosphor mnv-icon and aria-label', () => {
    const fixture = TestBed.createComponent(IconButtonHostComponent);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const glyphEl = buttonEl.querySelector('mnv-icon i');

    expect(buttonEl.className).toContain('w-control-lg');
    expect(buttonEl.className).toContain('h-control-lg');
    expect(buttonEl.className).toContain('rounded-default');
    expect(buttonEl.getAttribute('aria-label')).toBe(ICON_BUTTON_ARIA_LABEL);
    expect(glyphEl).not.toBeNull();
    expect(glyphEl?.className).toContain('ph-bold');
    expect(glyphEl?.className).toContain(`ph-${ACTION_ICON}`);
  });

  it('applies square sizing for sm, md and lg', () => {
    const fixture = TestBed.createComponent(IconButtonHostComponent);
    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    fixture.componentInstance.size.set('sm');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('w-control-sm');
    expect(buttonEl.className).toContain('h-control-sm');

    fixture.componentInstance.size.set('md');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('w-control-md');
    expect(buttonEl.className).toContain('h-control-md');

    fixture.componentInstance.size.set('lg');
    fixture.detectChanges();
    expect(buttonEl.className).toContain('w-control-lg');
    expect(buttonEl.className).toContain('h-control-lg');
  });

  it('replaces icon with spinner, sets aria-busy and blocks clicks when loading', () => {
    const fixture = TestBed.createComponent(IconButtonHostComponent);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(buttonEl.getAttribute('aria-busy')).toBe('true');
    expect(buttonEl.querySelector('svg.animate-spin')).not.toBeNull();
    expect(buttonEl.querySelector('mnv-icon')).toBeNull();

    buttonEl.click();
    expect(fixture.componentInstance.clickCount()).toBe(0);
  });

  it('renders neutral gray disabled styling and blocks clicks when disabled', () => {
    const fixture = TestBed.createComponent(IconButtonHostComponent);
    fixture.componentInstance.variant.set('soft');
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const buttonEl: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(buttonEl.disabled).toBe(true);
    expect(buttonEl.className).toContain('bg-disabled');
    expect(buttonEl.className).toContain('text-disabled');
    expect(buttonEl.className).toContain('border-disabled');
    expect(buttonEl.className).toContain('cursor-not-allowed');
    expect(buttonEl.className).not.toContain('bg-primary-soft');

    buttonEl.click();
    expect(fixture.componentInstance.clickCount()).toBe(0);
  });

  it('applies type="button" by default and allows type="submit" override', () => {
    const defaultFixture = TestBed.createComponent(IconButtonHostComponent);
    defaultFixture.detectChanges();

    const buttonEl: HTMLButtonElement = defaultFixture.nativeElement.querySelector('button');
    expect(buttonEl.getAttribute('type')).toBe('button');

    const submitFixture = TestBed.createComponent(SubmitOverrideHostComponent);
    submitFixture.detectChanges();

    const submitButtonEl = submitFixture.nativeElement.querySelectorAll(
      'button',
    )[1] as HTMLButtonElement;
    expect(submitButtonEl.getAttribute('type')).toBe('submit');
  });

  it('throws when rendered without aria-label or aria-labelledby and accepts aria-labelledby', () => {
    const missingAriaFixture = TestBed.createComponent(MissingAriaIconButtonHostComponent);
    expect(() => missingAriaFixture.detectChanges()).toThrowError(ICON_BUTTON_ARIA_ERROR);

    const labelledByFixture = TestBed.createComponent(AriaLabelledByIconButtonHostComponent);
    expect(() => labelledByFixture.detectChanges()).not.toThrow();

    const buttonEl: HTMLButtonElement = labelledByFixture.nativeElement.querySelector('button');
    expect(buttonEl.getAttribute('aria-labelledby')).toBe(ICON_BUTTON_LABELLED_BY_ID);
  });
});
