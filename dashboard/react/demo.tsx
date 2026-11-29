import * as React from "react";
import { KaleroseLogin } from "@/components/ui/kalerose-login";
import { Example } from "@/components/ui/dashboard-with-collapsible-sidebar";

import { getDataSource } from "@/services/dashboard.service";
import { loginBackend, type BackendSession } from "@/services/backend-api.service";

function BackendApp() {
  const [session, setSession] = React.useState<BackendSession | null>(null);
  if (session) return <Example apiSession={session} onLogout={() => setSession(null)} />;
  return <KaleroseLogin onLogin={async (email, password, signal) => {
    const next = await loginBackend(email, password, signal);
    if (!signal.aborted) setSession(next);
  }} />;
}

export default function DemoOne() {
  return getDataSource() === "api" ? <BackendApp /> : <LocalApp />;
}

function LocalApp() {
  const [isDemoLoggedIn, setIsDemoLoggedIn] = React.useState(false);

  React.useEffect(() => {
    const login = () => setIsDemoLoggedIn(true);
    window.addEventListener("kalerose-demo-login", login);
    return () => window.removeEventListener("kalerose-demo-login", login);
  }, []);

  return isDemoLoggedIn ? <Example /> : <KaleroseLogin />;
}
