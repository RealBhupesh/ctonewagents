export type Brand<T, BrandName extends string> = T & { readonly __brand: BrandName };

export type UUID = Brand<string, 'uuid'>;
