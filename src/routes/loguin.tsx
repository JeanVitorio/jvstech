import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/loguin")({
  head: () => ({
    meta: [{ title: "Acesso" }, { name: "robots", content: "noindex" }],
  }),
  component: LoguinRedirect,
});

function LoguinRedirect() {
  useEffect(() => {
    window.location.replace("/LeadFlow/login");
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      Abrindo o acesso…
    </main>
  );
}
