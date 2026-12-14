/* eslint-disable @typescript-eslint/no-unused-vars -- checks de tipos intencionales */
import type { SessionResponse } from "@/lib/api/auth";
import type { components } from "@/lib/api/schema";
import type { ApiUser, PageResponse } from "@/lib/api/types";

type Schemas = components["schemas"];

type AssertSameKeys<Manual, Generated> =
  Exclude<keyof Manual, keyof Generated> extends never
    ? Exclude<keyof Generated, keyof Manual> extends never
      ? true
      : { missingInManual: Exclude<keyof Generated, keyof Manual> }
    : { missingInGenerated: Exclude<keyof Manual, keyof Generated> };

type WithoutNull<T> = Exclude<T, null>;
type AssertFieldTypes<Manual, Generated> = {
  [Key in keyof Manual]: WithoutNull<Manual[Key]> extends NonNullable<
    Generated[Key & keyof Generated]
  >
    ? true
    : {
        field: Key;
        manual: Manual[Key];
        generated: NonNullable<Generated[Key & keyof Generated]>;
      };
};
type AssertNullability<Manual, Generated> = {
  [Key in keyof Manual]: null extends Generated[Key & keyof Generated]
    ? null extends Manual[Key]
      ? true
      : { field: Key; missingNull: true }
    : true;
};

type ExpectTrue<T extends true> = T;
type ExpectAllTrue<T extends Record<string, unknown>> =
  T[keyof T] extends true ? true : T;

// La mayoría de los tipos de `types.ts` son aliases directos del schema.
// Solo los overrides manuales necesitan un check explícito.
type _PageResponseKeys = ExpectTrue<
  AssertSameKeys<
    PageResponse<Schemas["ProductSummaryResponse"]>,
    Schemas["PageResponseProductSummaryResponse"]
  >
>;
type _PageResponseFields = ExpectAllTrue<
  AssertFieldTypes<
    PageResponse<Schemas["ProductSummaryResponse"]>,
    Schemas["PageResponseProductSummaryResponse"]
  >
>;

type _ApiUserKeys = ExpectTrue<
  AssertSameKeys<ApiUser, Schemas["UserResponse"]>
>;
type _ApiUserFields = ExpectAllTrue<
  AssertFieldTypes<ApiUser, Schemas["UserResponse"]>
>;
type _ApiUserNullability = ExpectAllTrue<
  AssertNullability<ApiUser, Schemas["UserResponse"]>
>;

// SessionResponse.user se mantiene manual: Springdoc emite `$ref` + `type: null`
// y openapi-typescript no lo traduce a `UserResponse | null`.
type _SessionKeys = ExpectTrue<
  AssertSameKeys<SessionResponse, Schemas["SessionResponse"]>
>;
type _SessionFields = ExpectAllTrue<
  AssertFieldTypes<SessionResponse, Schemas["SessionResponse"]>
>;
type _SessionNullability = ExpectAllTrue<
  AssertNullability<SessionResponse, Schemas["SessionResponse"]>
>;
