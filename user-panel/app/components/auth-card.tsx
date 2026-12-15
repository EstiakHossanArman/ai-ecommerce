import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({ eyebrow, title, description, children, footer }: {
  eyebrow?: string; title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-gradient-to-b from-secondary/60 to-background px-4 py-12">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          {eyebrow && <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">{eyebrow}</p>}
          <CardTitle className="font-serif text-3xl">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">
          {children}
          {footer && <div className="pt-2 text-center text-sm text-muted-foreground">{footer}</div>}
        </CardContent>
      </Card>
    </main>
  );
}

export function Notice({ ok, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <p role={ok ? "status" : "alert"} className={`rounded-md border px-3 py-2 text-sm ${ok ? "border-green-200 bg-green-50 text-green-800" : "border-destructive/30 bg-destructive/5 text-destructive"}`}>
      {children}
    </p>
  );
}
