import {
  ApplicationRef,
  Component,
  inject,
  InjectionToken,
  Injector,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { MnvDialogService } from '../dialog';
import { MnvDrawerService } from '../drawer';
import { MnvOverlayConfig, MnvOverlayRef } from './index';

const PAGE_CONTEXT = new InjectionToken<string>('PAGE_CONTEXT');
const PAGE_VALUE = 'Campus Paulista';
const MISSING_VALUE = 'sem página';
const CONTENT_SELECTOR = '[data-testid="page-context"]';
const SHELL_SELECTOR = 'mnv-drawer-shell, mnv-dialog-shell';

@Component({
  template: `<p data-testid="page-context">{{ value }}</p>`,
})
class PageAwareComponent {
  readonly value = inject(PAGE_CONTEXT, { optional: true }) ?? MISSING_VALUE;
}

@Component({
  template: '',
  providers: [{ provide: PAGE_CONTEXT, useValue: PAGE_VALUE }],
})
class PageComponent {
  readonly injector = inject(Injector);
  readonly viewContainerRef = inject(ViewContainerRef);
}

interface PanelService {
  open(content: Type<unknown>, config?: MnvOverlayConfig): MnvOverlayRef;
}

const PANELS: { name: string; getService: () => PanelService }[] = [
  { name: 'Drawer', getService: () => TestBed.inject(MnvDrawerService) },
  { name: 'Dialog', getService: () => TestBed.inject(MnvDialogService) },
];

function getContent(): string | undefined {
  TestBed.inject(ApplicationRef).tick();
  return document.body.querySelector(CONTENT_SELECTOR)?.textContent?.trim();
}

describe.each(PANELS)('services available to the content of a $name', ({ getService }) => {
  afterEach(() => {
    document.body.querySelectorAll(SHELL_SELECTOR).forEach((shell) => shell.remove());
  });

  it('uses the root services by default', () => {
    getService().open(PageAwareComponent);

    expect(getContent()).toBe(MISSING_VALUE);
  });

  it('reaches the page services through viewContainerRef', () => {
    const { viewContainerRef } = TestBed.createComponent(PageComponent).componentInstance;

    getService().open(PageAwareComponent, { viewContainerRef });

    expect(getContent()).toBe(PAGE_VALUE);
  });

  it('reaches the page services through injector', () => {
    const { injector } = TestBed.createComponent(PageComponent).componentInstance;

    getService().open(PageAwareComponent, { injector });

    expect(getContent()).toBe(PAGE_VALUE);
  });
});
