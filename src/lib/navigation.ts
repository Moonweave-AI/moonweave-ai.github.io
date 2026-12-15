import { siteCopy, localizedPath, policyIds, type Locale } from "@/i18n/site";
import { layerIds } from "@/i18n/layers";
import { projects } from "./projects";

// Only former public URLs belong here. No component links to these routes.
export const legacyRoutes: Record<string, string> = {
  project: "kaguya",
  "project/manifesto": "kaguya/manifesto",
  "project/vision": "kaguya/vision",
  "project/principles": "kaguya/principles",
  architecture: "kaguya/architecture",
  roadmap: "kaguya/roadmap",
  ...Object.fromEntries(
    layerIds.flatMap((id, i) =>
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
  const names = new Map<string, string>(Object.entries(copy.pages).map(([path, page]) => [path, page.eyebrow]));
  const work = projects(lang);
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
    ["about", "governance", "accessibility", "contact"]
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
