import { notFound } from "next/navigation";
import Landing from "@/components/landing/Landing";
import { meta, pages, type Page } from "@/components/landing/pages";

const paths = (Object.keys(pages) as Page[])
  .flatMap((page) =>
    (["en", "es"] as const).map((lang) => ({
      page,
      lang,
      path: pages[page][lang][0].slice(1),
    })),
  )
  .filter((row) => row.path);
export const dynamicParams = false;
export const generateStaticParams = () =>
  paths.map(({ path }) => ({ slug: path.split("/") }));
type Props = { params: Promise<{ slug: string[] }> };
async function match({ params }: Props) {
  const path = (await params).slug.join("/");
  return paths.find((row) => row.path === path) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { page, lang } = await match(props);
  return meta(page, lang);
}
export default async function PageView(props: Props) {
  const { page, lang } = await match(props);
  return <Landing page={page} lang={lang} />;
}
