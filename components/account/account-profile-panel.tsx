import { useWatch, type UseFormReturn } from "react-hook-form";

import { DatePicker } from "@/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormError,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Address, Region } from "@/lib/api/types";
import { useComunas } from "@/lib/hooks/use-comunas";
import { site } from "@/lib/site";
import type { ProfileValues } from "@/lib/validation/auth";

export function AccountProfilePanel({
  form,
  regions,
  formError,
  defaultAddress,
  onSubmit,
}: {
  form: UseFormReturn<ProfileValues>;
  regions: Region[];
  formError: string;
  defaultAddress?: Address;
  onSubmit: (values: ProfileValues) => Promise<void>;
}) {
  const regionId = useWatch({ control: form.control, name: "regionId" });
  const comunas = useComunas(regionId);

  return (
    <section id="datos" className="border-b border-border px-6 py-8 md:px-8">
      <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">
        Datos personales
      </h2>
      <Form {...form}>
        <form
          className="mt-5 grid gap-2"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellidos</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="run"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RUN</FormLabel>
                  <FormControl>
                    <Input maxLength={9} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder={site.phonePlaceholder}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nacimiento</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Selecciona tu fecha"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="regionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Región</FormLabel>
                  <Select
                    key={`region-${field.value}-${regions.length}`}
                    items={regions.map((region) => ({
                      value: String(region.id),
                      label: region.name,
                    }))}
                    value={field.value ? String(field.value) : undefined}
                    onValueChange={(value) => {
                      field.onChange(Number(value));
                      form.setValue("comunaId", 0);
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Región" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region.id} value={String(region.id)}>
                          {region.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="comunaId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comuna</FormLabel>
                  <Select
                    key={`comuna-${field.value}-${comunas.length}`}
                    items={comunas.map((comuna) => ({
                      value: String(comuna.id),
                      label: comuna.name,
                    }))}
                    value={field.value ? String(field.value) : undefined}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Comuna" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {comunas.map((comuna) => (
                        <SelectItem key={comuna.id} value={String(comuna.id)}>
                          {comuna.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormError message={formError} />
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-fit border border-border bg-main px-6 py-3.5 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-70"
          >
            {form.formState.isSubmitting ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      </Form>
      {defaultAddress ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Dirección principal: {defaultAddress.street},{" "}
          {defaultAddress.comunaName}, {defaultAddress.regionName}
        </p>
      ) : null}
    </section>
  );
}
