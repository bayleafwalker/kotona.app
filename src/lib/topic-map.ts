import type { KnowledgeGraph } from "./knowledge-map";
import type { getShowcases } from "./showcases";

// Keep original identifiers only for inbound links published before the topic map.
export const topics = [
  {
    legacy: "place-studio",
    label: "Art & publishing",
    cluster: "knowledge-editorial",
  },
  {
    legacy: "place-harbour",
    label: "Agents & assurance",
    cluster: "agents-assurance",
  },
  {
    legacy: "place-hall",
    label: "Work & institutions",
    cluster: "organizational-practice",
  },
  {
    legacy: "place-station",
    label: "Operations & recovery",
    cluster: "infrastructure-recovery",
  },
  {
    legacy: "place-archive",
    label: "Data & contracts",
    cluster: "architecture-contracts",
  },
  {
    legacy: "place-mill",
    label: "Energy & hardware",
    cluster: "physical-systems",
  },
] as const;

// Each publication belongs to one topic. Exhibits follow their note, then
// their project. Standalone paintings belong to Art & publishing.
export function groupByTopic(
  graph: KnowledgeGraph,
  showcases: ReturnType<typeof getShowcases>,
) {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  for (const cluster of graph.clusters) {
    if (!topics.some((topic) => topic.cluster === cluster.id))
      throw new Error(`Missing topic for ${cluster.id}`);
  }
  const shows = showcases.map((show) => {
    const owner = show.noteId ?? show.projectId;
    if (!owner) return { ...show, cluster: "knowledge-editorial" };
    const source = byId.get(owner);
    if (!source || source.lifecycle !== "current")
      throw new Error(`Missing current source for ${show.id}`);
    return { ...show, cluster: source.cluster };
  });

  // Draw only explicit current links. Retain one example for each pair
  // of topics, preferring links that involve a project.
  const links = graph.edges.flatMap((edge) => {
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

  return topics.map((topic) => {
    const works = graph.nodes
      .filter((node) => node.cluster === topic.cluster)
      .sort(
        (a, b) =>
          Number(b.anchor) - Number(a.anchor) ||
          a.title.localeCompare(b.title, "en"),
      );
    const current = works.filter((node) => node.lifecycle === "current");
    const related = topics.flatMap((other, index) => {
      const pairs = links.filter(
        ({ from, to }) =>
          from.cluster === topic.cluster && to.cluster === other.cluster,
      );
      if (!pairs.length) return [];
      const example =
        pairs.find(
          ({ from, to }) => from.type === "project" || to.type === "project",
        ) ?? pairs[0];
      return [{ ...other, index, ...example, count: pairs.length }];
    });
    return {
      ...topic,
      notes: current.filter((node) => node.type === "note"),
      projects: current.filter((node) => node.type === "project"),
      history: works.filter((node) => node.lifecycle !== "current"),
      showcases: shows.filter((show) => show.cluster === topic.cluster),
      related: related.sort((a, b) => b.count - a.count),
    };
  });
}
