export const instant = false;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <main className="flex min-h-svh flex-col">{children}</main>;
}
