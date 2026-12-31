import Landing from "@/components/landing/Landing";
import { meta } from "@/components/landing/pages";

export const metadata = meta("home", "es");
export default function Home() {
  return <Landing page="home" lang="es" />;
}
