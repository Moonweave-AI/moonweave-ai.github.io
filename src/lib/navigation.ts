import { siteCopy, localizedPath, policyIds, type Locale } from "@/i18n/site";
import { words } from "@/i18n/atlas";
import { projects } from "./projects";

// Old topic names resolve to the closest current question. New topics use
// the architecture page directly and never need nested redirect pages.
const formerTopics = {
  "persona-kernel": 0,
  "memory-weave": 1,
  "affect-runtime": 0,
  "multimodal-interface": 4,
  "embodiment-bridge": 4,
  "safety-governance": 5
};
export const legacyRoutes: Record<string, string> = {
  project: "kaguya",
  "projects/cantilune": "projects",
  "project/manifesto": "kaguya/manifesto",
  "project/vision": "kaguya/vision",
  "project/principles": "kaguya/principles",
  architecture: "kaguya/architecture",
  roadmap: "kaguya/roadmap",
  ...Object.fromEntries(
    Object.entries(formerTopics).flatMap(([id, i]) =>
      ["architecture/", "kaguya/architecture/"].map((path) => [path + id, "kaguya/architecture#layer-" + i])
    )
  ),
  ...Object.fromEntries(policyIds.map((id) => ["governance/" + id, "governance#" + id]))
};
export function topSection(slug: string) {
  const root = slug.split("/")[0];
  if (root === "repositories") return "projects";
  if (["contact", "accessibility", "governance"].includes(root)) return "about";
  return root;
}
export function navigation(lang: Locale) {
  const copy = siteCopy[lang];
  const names = new Map<string, string>(
    Object.entries(copy.pages).map(([path, page]) => [path, page.eyebrow])
  );
  const work = projects(lang);
  names.set("about#team", words(lang)("Team members", "团队成员", "チームメンバー"));
  for (const p of work) names.set(p.slug, p.name);
  const link = (slug: string) => ({ slug, label: names.get(slug), url: localizedPath(lang, slug) });
  const groups = [
    [
      "kaguya",
      "kaguya/architecture",
      "kaguya/roadmap",
      "kaguya/manifesto",
      "kaguya/vision",
      "kaguya/principles"
    ],
    ["projects", ...work.map((p) => p.slug), "repositories"],
    ["research", "moonlog"],
    ["about", "about#team", "governance", "accessibility", "contact"]
  ].map((group) => group.map(link));
  function trail(slug: string) {
    const result = [link("home")];
    const paths = slug.split("/");
    const root = topSection(slug);
    if (root !== paths[0]) result.push(link(root));
    if (paths.length > 1) result.push(link(paths[0]));
    if (root === "projects" && paths.length > 1) result[result.length - 1].url += "#" + paths[1];
    return result;
  }
  return { groups, link, trail, main: copy.nav.map((item) => link(item.slug)) };
}
