import {
  ApplicationRef,
  ComponentRef,
  computed,
  DestroyRef,
  Directive,
  effect,
  EmbeddedViewRef,
  inject,
  input,
  TemplateRef,
  untracked,
  ViewContainerRef,
  WritableResource,
} from '@angular/core';
import { MnvLoaderComponent } from '../loader/loader.component';
import { MnvContentStateComponent } from './content-state.component';
import { MnvContentStateKind, MnvEmptyState, MnvErrorState } from './content-state.types';
import { resolveRetryLabel, RETRY_ACTION_ICON } from './retry-action';

export type MnvResourceValue<T> = Exclude<T, undefined>;

export type MnvResourceErrorState = MnvErrorState | ((error: Error) => MnvErrorState);

export interface MnvResourceContext<T> {
  readonly $implicit: MnvResourceValue<T>;
  readonly mnvResource: MnvResourceValue<T>;
}

export interface MnvResourceActionsContext {
  readonly $implicit: MnvContentStateKind;
  readonly kind: MnvContentStateKind;
  readonly error: Error | undefined;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

type ActionsTemplate = TemplateRef<MnvResourceActionsContext> | null;

type ResourceRenderState<T> =
  | { readonly view: 'idle' }
  | { readonly view: 'loading'; readonly template: TemplateRef<unknown> | null }
  | {
      readonly view: 'error';
      readonly error: Error;
      readonly content: MnvErrorState;
      readonly retrying: boolean;
      readonly actions: ActionsTemplate;
    }
  | { readonly view: 'empty'; readonly content: MnvEmptyState; readonly actions: ActionsTemplate }
  | { readonly view: 'content'; readonly value: MnvResourceValue<T> };

const DEFAULT_LOADER_CLASSES = 'flex w-full justify-center py-10';

export function isEmptyResourceValue(value: unknown): boolean {
  return value === null || value === undefined || (Array.isArray(value) && value.length === 0);
}

function resolveErrorState(errorState: MnvResourceErrorState, error: Error): MnvErrorState {
  return typeof errorState === 'function' ? errorState(error) : errorState;
}

@Directive({
  selector: '[mnvResource]',
})
export class MnvResourceDirective<T> {
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly appRef = inject(ApplicationRef);
  private readonly contentTemplate = inject<TemplateRef<MnvResourceContext<T>>>(TemplateRef);

  readonly mnvResource = input.required<WritableResource<T>>();
  readonly mnvResourceLoading = input<TemplateRef<unknown> | null>(null);
  readonly mnvResourceEmpty = input<MnvEmptyState>({});
  readonly mnvResourceError = input<MnvResourceErrorState>({});
  readonly mnvResourceActions = input<ActionsTemplate>(null);
  readonly mnvResourceIsEmpty =
    input<(value: MnvResourceValue<T>) => boolean>(isEmptyResourceValue);

  private readonly renderState = computed<ResourceRenderState<T>>(() => {
    const resource = this.mnvResource();
    const error = resource.error();
    if (error) {
      return {
        view: 'error',
        error,
        content: resolveErrorState(this.mnvResourceError(), error),
        retrying: resource.isLoading(),
        actions: this.mnvResourceActions(),
      };
    }
    if (resource.status() === 'loading') {
      return { view: 'loading', template: this.mnvResourceLoading() };
    }
    if (!resource.hasValue()) {
      return { view: 'idle' };
    }
    const value = resource.value() as MnvResourceValue<T>;
    return this.mnvResourceIsEmpty()(value)
      ? { view: 'empty', content: this.mnvResourceEmpty(), actions: this.mnvResourceActions() }
      : { view: 'content', value };
  });

  private contentView: EmbeddedViewRef<Mutable<MnvResourceContext<T>>> | null = null;
  private loadingTemplate: TemplateRef<unknown> | null | undefined = undefined;
  private stateRef: ComponentRef<MnvContentStateComponent> | null = null;
  private stateKind: MnvContentStateKind | null = null;
  private actionsTemplate: ActionsTemplate = null;
  private actionsView: EmbeddedViewRef<Mutable<MnvResourceActionsContext>> | null = null;

  static ngTemplateContextGuard<T>(
    _directive: MnvResourceDirective<T>,
    context: unknown,
  ): context is MnvResourceContext<T> {
    return true;
  }

  constructor() {
    effect(() => {
      const state = this.renderState();
      untracked(() => this.render(state));
    });
    inject(DestroyRef).onDestroy(() => this.destroyActionsView());
  }

  private render(state: ResourceRenderState<T>): void {
    switch (state.view) {
      case 'content':
        return this.renderContent(state.value);
      case 'error':
        this.renderContentState('error', state.actions, state.error);
        return this.applyErrorContent(state.content, state.retrying);
      case 'empty':
        this.renderContentState('empty', state.actions, undefined);
        return this.applyCommonContent(state.content);
      case 'loading':
        return this.renderLoading(state.template);
      case 'idle':
        return this.clear();
    }
  }

  private renderContent(value: MnvResourceValue<T>): void {
    if (this.contentView) {
      this.contentView.context.$implicit = value;
      this.contentView.context.mnvResource = value;
      this.contentView.markForCheck();
      return;
    }
    this.clear();
    this.contentView = this.viewContainer.createEmbeddedView<Mutable<MnvResourceContext<T>>>(
      this.contentTemplate,
      { $implicit: value, mnvResource: value },
    );
  }

  private renderContentState(
    kind: MnvContentStateKind,
    actions: ActionsTemplate,
    error: Error | undefined,
  ): void {
    if (this.stateRef && this.stateKind === kind && this.actionsTemplate === actions) {
      this.updateActionsView(error);
      return;
    }
    this.clear();
    this.actionsTemplate = actions;
    this.actionsView = actions ? this.createActionsView(actions, kind, error) : null;
    this.stateRef = this.viewContainer.createComponent(MnvContentStateComponent, {
      projectableNodes: [this.actionsView?.rootNodes ?? []],
    });
    this.stateKind = kind;
    this.stateRef.setInput('kind', kind);
    if (kind === 'error') {
      this.stateRef.setInput('actionIcon', RETRY_ACTION_ICON);
      this.stateRef.instance.action.subscribe(() => this.mnvResource().reload());
    }
  }

  private applyCommonContent(content: MnvEmptyState | MnvErrorState): void {
    this.stateRef?.setInput('title', content.title);
    this.stateRef?.setInput('description', content.description);
    this.stateRef?.setInput('icon', content.icon);
  }

  private applyErrorContent(content: MnvErrorState, retrying: boolean): void {
    this.applyCommonContent(content);
    this.stateRef?.setInput('actionLabel', resolveRetryLabel(content, true));
    this.stateRef?.setInput('actionLoading', retrying);
  }

  private createActionsView(
    template: TemplateRef<MnvResourceActionsContext>,
    kind: MnvContentStateKind,
    error: Error | undefined,
  ): EmbeddedViewRef<Mutable<MnvResourceActionsContext>> {
    const view = template.createEmbeddedView({ $implicit: kind, kind, error });
    this.appRef.attachView(view);
    view.detectChanges();
    return view;
  }

  private updateActionsView(error: Error | undefined): void {
    if (this.actionsView && this.actionsView.context.error !== error) {
      this.actionsView.context.error = error;
      this.actionsView.markForCheck();
    }
  }

  private renderLoading(template: TemplateRef<unknown> | null): void {
    if (this.loadingTemplate === template) {
      return;
    }
    this.clear();
    this.loadingTemplate = template;
    if (template) {
      this.viewContainer.createEmbeddedView(template);
      return;
    }
    const loaderRef = this.viewContainer.createComponent(MnvLoaderComponent);
    loaderRef.setInput('class', DEFAULT_LOADER_CLASSES);
  }

  private destroyActionsView(): void {
    this.actionsView?.destroy();
    this.actionsView = null;
    this.actionsTemplate = null;
  }

  private clear(): void {
    this.viewContainer.clear();
    this.destroyActionsView();
    this.contentView = null;
    this.loadingTemplate = undefined;
    this.stateRef = null;
    this.stateKind = null;
  }
}
