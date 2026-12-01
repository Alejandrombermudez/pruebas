import type { Metadata } from "next";
import { getContent } from "./get-content";
import Site from "./site";

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getContent();
  return { description: copy.en.description };
}

export default async function Home() {
  return <Site content={await getContent()} />;
}
