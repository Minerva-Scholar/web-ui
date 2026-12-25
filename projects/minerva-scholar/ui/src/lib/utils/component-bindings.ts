import {
  Binding,
  inputBinding,
  InputSignalWithTransform,
  isSignal,
  outputBinding,
  OutputRef,
  Signal,
} from '@angular/core';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyInput = InputSignalWithTransform<any, any>;
type AnyOutput = OutputRef<unknown>;

type InputName<TComponent> = {
  [TKey in keyof TComponent]: TComponent[TKey] extends AnyInput ? TKey : never;
}[keyof TComponent];

type OutputName<TComponent> = {
  [TKey in keyof TComponent]: TComponent[TKey] extends AnyInput & AnyOutput
    ? `${TKey & string}Change`
    : TComponent[TKey] extends AnyOutput
      ? TKey
      : never;
}[keyof TComponent];

type InputValue<TInput> =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TInput extends InputSignalWithTransform<any, infer TValue> ? TValue | Signal<TValue> : never;

type OutputListener<TOutput> =
  TOutput extends OutputRef<infer TEvent> ? (event: TEvent) => void : never;

type OutputSource<TComponent, TName> = TName extends keyof TComponent
  ? TComponent[TName]
  : TName extends `${infer TModel}Change`
    ? TModel extends keyof TComponent
      ? TComponent[TModel]
      : never
    : never;

export type MnvComponentInputs<TComponent> = [InputName<TComponent>] extends [never]
  ? Record<string, never>
  : { [TName in InputName<TComponent>]?: InputValue<TComponent[TName]> };

export type MnvComponentOutputs<TComponent> = [OutputName<TComponent>] extends [never]
  ? Record<string, never>
  : { [TName in OutputName<TComponent>]?: OutputListener<OutputSource<TComponent, TName>> };

export interface MnvComponentBindings<TComponent> {
  inputs?: MnvComponentInputs<TComponent>;
  outputs?: MnvComponentOutputs<TComponent>;
}

export type RequiredComponentBindings<TComponent> = MnvComponentBindings<TComponent> &
  ({ inputs: object } | { outputs: object });

export interface UntypedComponentBindings {
  inputs?: Record<string, unknown>;
  outputs?: Record<string, ((event: never) => void) | undefined>;
}

export function createComponentBindings(source: UntypedComponentBindings = {}): Binding[] {
  const inputs = Object.entries(source.inputs ?? {}).map(([name, value]) =>
    inputBinding(name, isSignal(value) ? value : () => value),
  );
  const outputs = Object.entries(source.outputs ?? {}).flatMap(([name, listener]) =>
    listener ? [outputBinding(name, listener)] : [],
  );

  return [...inputs, ...outputs];
}
