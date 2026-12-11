import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MnvPageSize } from './page-container.directive';
import { MnvPageComponent } from './page.component';

const PAGE_TITLE = 'Pessoas';
const PAGE_DESCRIPTION = 'Gerencie o cadastro central de pessoas da instituição.';
const BREADCRUMB_TEXT = 'Início / Pessoas';
const ACTION_LABEL = 'Nova pessoa';
const BODY_TEXT = 'Tabela de registros';
const CUSTOM_CLASS = 'bg-background';

@Component({
  imports: [MnvPageComponent],
  template: `
    <mnv-page
      [size]="size()"
      [padded]="padded()"
      [title]="title()"
      [description]="description()"
      [class]="extraClass()"
    >
      @if (showBreadcrumb()) {
        <nav mnvPageBreadcrumb>{{ breadcrumbText }}</nav>
      }
      @if (showActions()) {
        <button mnvPageActions type="button">{{ actionLabel }}</button>
      }
      <p data-testid="page-body">{{ bodyText }}</p>
    </mnv-page>
  `,
})
class PageHostComponent {
  readonly size = signal<MnvPageSize>('default');
  readonly padded = signal<boolean | string>(true);
  readonly title = signal(PAGE_TITLE);
  readonly description = signal(PAGE_DESCRIPTION);
  readonly extraClass = signal('');
  readonly showBreadcrumb = signal(true);
  readonly showActions = signal(true);

  readonly breadcrumbText = BREADCRUMB_TEXT;
  readonly actionLabel = ACTION_LABEL;
  readonly bodyText = BODY_TEXT;
}

describe('MnvPageComponent', () => {
  it('renders header with title, description, breadcrumb, actions and body content', () => {
    const fixture = TestBed.createComponent(PageHostComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('mnv-page');
    const heading = host.querySelector('h1');
    const description = host.querySelector('header p');
    const breadcrumb = host.querySelector('[mnvPageBreadcrumb]');
    const action = host.querySelector('[mnvPageActions]');
    const body = host.querySelector('[data-testid="page-body"]');

    expect(host.className).toContain('max-w-page-default');
    expect(host.className).toContain('px-default');
    expect(host.getAttribute('title')).toBeNull();
    expect(heading?.textContent?.trim()).toBe(PAGE_TITLE);
    expect(description?.textContent?.trim()).toBe(PAGE_DESCRIPTION);
    expect(breadcrumb?.textContent?.trim()).toBe(BREADCRUMB_TEXT);
    expect(action?.textContent?.trim()).toBe(ACTION_LABEL);
    expect(body?.textContent?.trim()).toBe(BODY_TEXT);
  });

  it('omits the header landmark when neither title nor description is provided', () => {
    const fixture = TestBed.createComponent(PageHostComponent);
    fixture.componentInstance.title.set('');
    fixture.componentInstance.description.set('');
    fixture.componentInstance.showBreadcrumb.set(false);
    fixture.componentInstance.showActions.set(false);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('mnv-page');
    expect(host.querySelector('header')).toBeNull();
    expect(host.querySelector('h1')).toBeNull();
    expect(host.querySelector('[data-testid="page-body"]')?.textContent?.trim()).toBe(BODY_TEXT);
  });

  it('supports size variants, padded=false and custom classes', () => {
    const fixture = TestBed.createComponent(PageHostComponent);
    fixture.componentInstance.size.set('narrow');
    fixture.componentInstance.padded.set('false');
    fixture.componentInstance.extraClass.set(CUSTOM_CLASS);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement.querySelector('mnv-page');
    expect(host.className).toContain('max-w-page-narrow');
    expect(host.className).not.toContain('px-default');
    expect(host.className).toContain(CUSTOM_CLASS);
    expect(host.getAttribute('data-size')).toBe('narrow');
  });
});
