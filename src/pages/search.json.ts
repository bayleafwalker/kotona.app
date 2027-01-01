import { getCollection } from "astro:content";
import { getShowcases } from "../lib/showcases";
import { searchProjection } from "../lib/search-projection";
export const prerender = true;
export async function GET() {
  const [notes, projects] = await Promise.all([
    getCollection("notes"),
    getCollection("projects"),
  ]);
  return Response.json({
    documents: searchProjection([...notes, ...projects]),
    shows: getShowcases(notes).map(({ id, title, summary, kind }) => ({
      id,
      title,
      summary,
      kind,
    })),
  });
}
