import * as React from "react";
import { KaleroseLogin } from "@/components/ui/kalerose-login";
import { Example } from "@/components/ui/dashboard-with-collapsible-sidebar";

export default function DemoOne() {
  const [isDemoLoggedIn, setIsDemoLoggedIn] = React.useState(false);

  React.useEffect(() => {
    const login = () => setIsDemoLoggedIn(true);
    window.addEventListener("kalerose-demo-login", login);
    return () => window.removeEventListener("kalerose-demo-login", login);
  }, []);

  return isDemoLoggedIn ? <Example /> : <KaleroseLogin />;
}
