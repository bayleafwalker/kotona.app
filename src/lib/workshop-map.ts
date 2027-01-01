import type { KnowledgeGraph } from "./knowledge-map";
import type { getShowcases } from "./showcases";
import type { SystemsAtlas } from "./systems-atlas";

export const places = [
  {
    id: "studio",
    name: "Studio",
    topic: "Art & publishing",
    cluster: "knowledge-editorial",
  },
  {
    id: "harbour",
    name: "Harbour",
    topic: "Agents & assurance",
    cluster: "agents-assurance",
  },
  {
    id: "mill",
    name: "Mill",
    topic: "Energy & hardware",
    cluster: "physical-systems",
  },
  {
    id: "archive",
    name: "Archive",
    topic: "Data & contracts",
    cluster: "architecture-contracts",
  },
  {
    id: "hall",
    name: "Hall",
    topic: "Work & institutions",
    cluster: "organizational-practice",
  },
  {
    id: "station",
    name: "Station",
    topic: "Operations & recovery",
    cluster: "infrastructure-recovery",
  },
] as const;

export type WorkshopMapData = {
  graph: KnowledgeGraph;
  showcases: ReturnType<typeof getShowcases>;
  atlas: SystemsAtlas;
};

// One editorial home for every publication. Exhibits travel with the note that
// owns them, then project work with the project. Standalone art lives at the studio.
export function workshopIslands({ graph, showcases, atlas }: WorkshopMapData) {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  for (const cluster of graph.clusters) {
    if (!places.some((place) => place.cluster === cluster.id))
      throw new Error(`Missing workshop island for ${cluster.id}`);
  }
  const shows = showcases.map((show) => {
    const owner = show.noteId ?? show.projectId;
    if (!owner) return { ...show, cluster: "knowledge-editorial" };
    const source = byId.get(owner);
    if (!source || source.lifecycle !== "current")
      throw new Error(`Missing current workshop source for ${show.id}`);
    return { ...show, cluster: source.cluster };
  });

  // Crossings reflect explicit current links, never just shared tags or
  // geography. Keep one example pair per destination, preferring project links.
  const crossings = graph.edges.flatMap((edge) => {
    if (edge.type !== "relates" && edge.type !== "project-membership")
      return [];
    const source = byId.get(edge.source);
    const target = byId.get(edge.target);
    if (
      !source ||
      !target ||
      source.cluster === target.cluster ||
      source.lifecycle !== "current" ||
      target.lifecycle !== "current"
    )
      return [];
    return [
      { from: source, to: target },
      { from: target, to: source },
    ];
  });

  return places.map((place) => {
    const works = graph.nodes
      .filter((node) => node.cluster === place.cluster)
      .sort(
        (a, b) =>
          Number(b.anchor) - Number(a.anchor) ||
          a.title.localeCompare(b.title, "en"),
      );
    const current = works.filter((node) => node.lifecycle === "current");
    const systems = atlas.nodes.filter(
      (node) =>
        node.lifecycle !== "retired" &&
        node.sources.some((source) =>
          current.some((work) => work.id === source.id),
        ),
    );
    const routes = places.flatMap((other, index) => {
      const pairs = crossings.filter(
        ({ from, to }) =>
          from.cluster === place.cluster && to.cluster === other.cluster,
      );
      if (!pairs.length) return [];
      const example =
        pairs.find(
          ({ from, to }) => from.type === "project" || to.type === "project",
        ) ?? pairs[0];
      return [{ ...other, index, ...example }];
    });
    return {
      ...place,
      notes: current.filter((node) => node.type === "note"),
      projects: current.filter((node) => node.type === "project"),
      history: works.filter((node) => node.lifecycle !== "current"),
      showcases: shows.filter((show) => show.cluster === place.cluster),
      systems,
      routes,
    };
  });
}
