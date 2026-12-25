import {
  ApplicationRef,
  Component,
  effect,
  inject,
  InjectionToken,
  Injector,
  OnInit,
  output,
  signal,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MNV_DIALOG_REF, MnvDialogService } from '../dialog';
import { MNV_DRAWER_REF, MnvDrawerService } from '../drawer';
import { MnvHeaderComponent } from '../section';
import { MnvComponentBindings } from '../../utils/component-bindings';
import { MnvOverlayConfig, MnvOverlayRef } from './index';

const PAGE_CONTEXT = new InjectionToken<string>('PAGE_CONTEXT');
const PAGE_VALUE = 'Campus Paulista';
const MISSING_VALUE = 'sem página';
const CONTENT_SELECTOR = '[data-testid="page-context"]';
const SHELL_SELECTOR = 'mnv-drawer-shell, mnv-dialog-shell';
const CLOSE_BUTTON_SELECTOR = '[mnvHeader] button';
const OTHER_ROUTE = 'other';
const READY_VALUE = 'pronto';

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

@Component({ template: '' })
class EagerComponent implements OnInit {
  readonly ready = output<string>();

  ngOnInit(): void {
    this.ready.emit(READY_VALUE);
  }
}

const uploading = signal(true);
const stepVisible = signal(true);

@Component({ selector: 'mnv-test-upload-step', template: 'Envio' })
class UploadStepComponent {
  constructor() {
    const ref = inject(MNV_DRAWER_REF, { optional: true }) ?? inject<MnvOverlayRef>(MNV_DIALOG_REF);
    ref.preventCloseWhile(uploading);
  }
}

@Component({
  imports: [MnvHeaderComponent, UploadStepComponent],
  template: `
    <header mnvHeader title="Anexos"></header>
    @if (stepVisible()) {
      <mnv-test-upload-step />
    }
  `,
})
class WizardComponent {
  readonly stepVisible = stepVisible;
}

interface PanelService {
  open<TContent, TResult = unknown>(
    content: Type<TContent>,
    config?: MnvOverlayConfig & MnvComponentBindings<TContent>,
  ): MnvOverlayRef<TResult>;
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

describe.each(PANELS)('content lifecycle in a $name', ({ getService }) => {
  afterEach(() => {
    document.body.querySelectorAll(SHELL_SELECTOR).forEach((shell) => shell.remove());
  });

  it('lets an output emitted on creation close the panel through the returned reference', async () => {
    const ref: MnvOverlayRef<string> = getService().open<EagerComponent, string>(EagerComponent, {
      outputs: { ready: (value) => ref.close(value) },
    });
    TestBed.tick();

    expect(await ref.afterClosed()).toBe(READY_VALUE);
  });
});

describe.each(PANELS)('preventing a $name from closing', ({ getService }) => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: OTHER_ROUTE, component: PageComponent }])],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.querySelectorAll(SHELL_SELECTOR).forEach((shell) => shell.remove());
  });

  it('does not repeat an ignored close() called from an effect', () => {
    const saving = signal(true);
    const done = signal(false);
    const ref = getService().open(PageAwareComponent);
    ref.preventCloseWhile(saving);
    TestBed.runInInjectionContext(() =>
      effect(() => {
        if (done()) {
          ref.close();
        }
      }),
    );

    done.set(true);
    TestBed.tick();
    saving.set(false);
    TestBed.tick();

    expect(ref.closed()).toBe(false);
  });

  it('releases the condition when the component that registered it is destroyed', () => {
    stepVisible.set(true);
    const ref = getService().open(WizardComponent);
    TestBed.tick();
    const closeButton = document.body.querySelector<HTMLButtonElement>(CLOSE_BUTTON_SELECTOR);
    expect(closeButton?.disabled).toBe(true);

    stepVisible.set(false);
    TestBed.tick();

    expect(closeButton?.disabled).toBe(false);
    ref.close();
    expect(ref.closed()).toBe(true);
  });

  it('still closes when the user navigates to another route', async () => {
    const ref = getService().open(PageAwareComponent);
    ref.preventCloseWhile(signal(true));
    TestBed.tick();

    await TestBed.inject(Router).navigateByUrl(`/${OTHER_ROUTE}`);
    await ref.afterClosed();

    expect(ref.closed()).toBe(true);
  });
});
