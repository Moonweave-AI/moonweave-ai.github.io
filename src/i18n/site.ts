export const locales = ["en", "zh", "ja"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  zh: "中文",
  ja: "日本語"
};

export const defaultLocale: Locale = "en";

export const routeSlugs = [
  "home",
  "project",
  "project/manifesto",
  "project/vision",
  "project/principles",
  "architecture",
  "architecture/persona-kernel",
  "architecture/memory-weave",
  "architecture/affect-runtime",
  "architecture/multimodal-interface",
  "architecture/embodiment-bridge",
  "architecture/safety-governance",
  "roadmap",
  "repositories",
  "research",
  "moonlog",
  "governance",
  "governance/ip-and-media-policy",
  "governance/data-transparency",
  "governance/safety",
  "accessibility",
  "about",
  "contact"
] as const;

export type RouteSlug = (typeof routeSlugs)[number];

type NavItem = {
  label: string;
  slug: RouteSlug;
};

type TextBlock = {
  eyebrow: string;
  title: string;
  body: string;
};

type PageSection = {
  title: string;
  body: string;
  items?: string[];
};

type PageData = {
  title: string;
  description: string;
  eyebrow: string;
  visual: string;
  sections: PageSection[];
};

export type ArchitectureModule = {
  slug: RouteSlug;
  title: string;
  shortTitle: string;
  layer: string;
  description: string;
  inputs: string[];
  outputs: string[];
  evaluation: string;
  risk: string;
  x: number;
  y: number;
};

export type RoadmapPhase = {
  year: string;
  phase: string;
  moon: "new" | "crescent" | "half" | "gibbous" | "full";
  status: string;
  theme: string;
  headline: string;
  goals: string[];
  deliverables: string[];
  nonGoals: string[];
  tracks: Record<"persona" | "memory" | "affect" | "interface" | "embodiment" | "governance", string>;
};

type GovernanceControl = {
  slug: RouteSlug;
  title: string;
  body: string;
  process: string;
  evidence: string;
};

type SiteCopy = {
  meta: {
    siteName: string;
    title: string;
    description: string;
    ogLocale: string;
  };
  ui: {
    skip: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    language: string;
    mediaBadge: string;
    syntheticBadge: string;
    planned: string;
    readMore: string;
    viewArchitecture: string;
    viewGovernance: string;
    openGithub: string;
    notFoundTitle: string;
    notFoundBody: string;
    home: string;
    filters: string;
    search: string;
    allCategories: string;
    allYears: string;
    latest: string;
    oldest: string;
    readingTime: string;
    featured: string;
    toc: string;
    noResults: string;
  };
  nav: NavItem[];
  footer: {
    statement: string;
    columns: Array<{ title: string; links: NavItem[] }>;
  };
  home: {
    hero: TextBlock & {
      primaryCta: string;
      secondaryCta: string;
      labels: string[];
    };
    entries: Array<TextBlock & { slug: RouteSlug }>;
    origin: TextBlock;
    final: TextBlock;
  };
  projectHub: {
    hero: TextBlock;
    metrics: Array<{ value: string; label: string }>;
    pillars: Array<TextBlock & { slug: RouteSlug }>;
    success: string[];
    nonGoals: string[];
    assets: string[];
  };
  architectureHub: {
    hero: TextBlock;
    mapTitle: string;
    interfacesTitle: string;
    riskTitle: string;
  };
  roadmapHub: {
    hero: TextBlock;
    orbitTitle: string;
    matrixTitle: string;
    gatesTitle: string;
  };
  articleHub: {
    research: TextBlock;
    moonlog: TextBlock;
  };
  governanceHub: {
    hero: TextBlock;
    framework: Array<{ key: string; title: string; body: string }>;
    boundary: string;
  };
  architectureModules: ArchitectureModule[];
  roadmap: RoadmapPhase[];
  repositories: Array<{
    name: string;
    status: string;
    domain: string;
    description: string;
  }>;
  governanceControls: GovernanceControl[];
  pages: Record<RouteSlug, PageData>;
};

const architectureSlugs = [
  "architecture/persona-kernel",
  "architecture/memory-weave",
  "architecture/affect-runtime",
  "architecture/multimodal-interface",
  "architecture/embodiment-bridge",
  "architecture/safety-governance"
] as const;

const enArchitectureModules: ArchitectureModule[] = [
  {
    slug: "architecture/persona-kernel",
    title: "Persona Kernel",
    shortTitle: "Persona",
    layer: "Identity / values / agency policy",
    description: "Maintains recognizable identity, conversational style, preferences, and allowed modes of agency.",
    inputs: ["User consent", "Memory signals", "Safety policy"],
    outputs: ["Persona state", "Style constraints", "Agency limits"],
    evaluation: "Continuity, consistency, preference drift, and refusal quality.",
    risk: "Identity overfitting, false intimacy, and unsafe autonomy claims.",
    x: 190,
    y: 430
  },
  {
    slug: "architecture/memory-weave",
    title: "Memory Weave",
    shortTitle: "Memory",
    layer: "Episodic timeline / semantic graph / provenance",
    description: "Stores, retrieves, edits, and deletes long-horizon context with source records and user control.",
    inputs: ["Conversation events", "Artifacts", "Correction requests"],
    outputs: ["Recall packets", "Graph links", "Retention records"],
    evaluation: "Recall precision, deletion compliance, source traceability, and hallucination resistance.",
    risk: "Over-retention, private-data leakage, and unsupported relationship claims.",
    x: 305,
    y: 520
  },
  {
    slug: "architecture/affect-runtime",
    title: "Affect Runtime",
    shortTitle: "Affect",
    layer: "Mood / attachment / conversational temperature",
    description: "Tracks bounded affective state so emotional continuity remains inspectable rather than decorative.",
    inputs: ["Dialogue tone", "User feedback", "Persona constraints"],
    outputs: ["Affect state", "Tone modulation", "Stress flags"],
    evaluation: "Trust calibration, non-manipulation, and state stability across sessions.",
    risk: "Emotional manipulation, dependency loops, and hidden persuasion.",
    x: 470,
    y: 348
  },
  {
    slug: "architecture/multimodal-interface",
    title: "Multimodal Interface",
    shortTitle: "Runtime",
    layer: "Text / voice / vision / avatar control",
    description: "Connects language, visual context, synthetic voice, and virtual expression in one interaction loop.",
    inputs: ["Text", "Audio", "Visual context", "Environment events"],
    outputs: ["Responses", "Voice cues", "Avatar directives", "Tool calls"],
    evaluation: "Latency, disclosure clarity, modality grounding, and turn-taking quality.",
    risk: "Unlabeled synthetic media, likeness confusion, and modality hallucination.",
    x: 470,
    y: 520
  },
  {
    slug: "architecture/embodiment-bridge",
    title: "Embodiment Bridge",
    shortTitle: "Embodiment",
    layer: "Avatar / simulator / robot API / sensor-actuator IO",
    description: "Translates internal state into supervised virtual and physical action pathways.",
    inputs: ["Runtime plans", "Sensor state", "Human approval"],
    outputs: ["Avatar motion", "Simulation actions", "Robot API requests"],
    evaluation: "Sandbox compliance, reversibility, human override, and action safety.",
    risk: "Unsafe physical action, authority confusion, and poor emergency-stop design.",
    x: 620,
    y: 430
  },
  {
    slug: "architecture/safety-governance",
    title: "Safety & Governance",
    shortTitle: "Safety",
    layer: "Policy / provenance / evaluation / release gates",
    description: "Keeps media, data, model behavior, and embodiment inside public rights-aware boundaries.",
    inputs: ["Logs", "Media metadata", "Risk reports"],
    outputs: ["Release gates", "Audit views", "Policy constraints"],
    evaluation: "Incident readiness, traceability, accessibility, and policy coverage.",
    risk: "Ambiguous ownership, undisclosed generation, and unreviewed capability release.",
    x: 380,
    y: 118
  }
];

const enRoadmap: RoadmapPhase[] = [
  {
    year: "2026",
    phase: "New Moon / Genesis",
    moon: "new",
    status: "Foundation",
    theme: "Public foundation",
    headline: "Make the project legible before making it powerful.",
    goals: ["Public site", "Manifesto", "Architecture map", "Governance baseline"],
    deliverables: ["Original media system", "Seed research notes", "Persona and memory prototypes"],
    nonGoals: ["No character cloning", "No physical autonomy", "No private-data ingestion"],
    tracks: {
      persona: "Identity vocabulary",
      memory: "Provenance model",
      affect: "Bounded state draft",
      interface: "Static public UI",
      embodiment: "Simulation-only framing",
      governance: "IP and data policies"
    }
  },
  {
    year: "2027",
    phase: "Crescent / Memory & Voice",
    moon: "crescent",
    status: "Prototype",
    theme: "Continuity",
    headline: "Build memory and voice only where consent and disclosure are clear.",
    goals: ["Long-term memory", "Voice interaction", "Affect state", "Conversation continuity"],
    deliverables: ["Memory graph v1", "Synthetic voice disclosure UI", "Recall evaluation harness"],
    nonGoals: ["No voice impersonation", "No opaque retention", "No emotional dependency loops"],
    tracks: {
      persona: "Preference evolution",
      memory: "Editable recall graph",
      affect: "Mood-state evaluation",
      interface: "Voice/text loop",
      embodiment: "Avatar expression stub",
      governance: "Voice and likeness policy"
    }
  },
  {
    year: "2028",
    phase: "Half Moon / Virtual Embodiment",
    moon: "half",
    status: "Research",
    theme: "Presence",
    headline: "Move from conversation into visible, controllable virtual presence.",
    goals: ["Avatar runtime", "Expression control", "Spatial perception", "Proactive interaction"],
    deliverables: ["Avatar controller", "Scene-state interface", "Presence evaluation set"],
    nonGoals: ["No deceptive realism", "No undisclosed generated media", "No unsupervised agency"],
    tracks: {
      persona: "Embodied style constraints",
      memory: "Spatial memories",
      affect: "Expression mapping",
      interface: "Voice, vision, avatar",
      embodiment: "Virtual body loop",
      governance: "Synthetic media labels"
    }
  },
  {
    year: "2029",
    phase: "Gibbous / Physical Interface",
    moon: "gibbous",
    status: "Lab",
    theme: "Interface",
    headline: "Treat the physical world as a supervised lab boundary, not a stage trick.",
    goals: ["Robotics bridge", "Sensor IO", "Action planning", "Home-lab supervision"],
    deliverables: ["Robot API adapter", "Emergency-stop interface", "Simulation-to-lab checklist"],
    nonGoals: ["No unsupervised robotics", "No safety bypass", "No high-risk task delegation"],
    tracks: {
      persona: "Action intent policy",
      memory: "Environment state log",
      affect: "Stress and uncertainty flags",
      interface: "Operator console",
      embodiment: "Supervised robot bridge",
      governance: "Release gate reviews"
    }
  },
  {
    year: "2030",
    phase: "Full Moon / Integrated Presence",
    moon: "full",
    status: "Integration",
    theme: "Integrated presence",
    headline: "Unify personhood, runtime, and embodied action under explicit governance.",
    goals: ["Unified operating model", "Cross-layer evaluation", "Public artifact archive", "Safety review"],
    deliverables: ["Integrated demo", "Evaluation report", "Governance dossier"],
    nonGoals: ["No claim of consciousness", "No rights-free media", "No uncontrolled deployment"],
    tracks: {
      persona: "Stable growth model",
      memory: "Long-horizon continuity",
      affect: "Trust-calibrated behavior",
      interface: "Multimodal control plane",
      embodiment: "Supervised action stack",
      governance: "Audit-ready release"
    }
  }
];

const enRepositories = [
  {
    name: "moonweave-runtime",
    status: "Planned",
    domain: "Runtime",
    description: "Core orchestration for persona state, tools, and execution policy."
  },
  {
    name: "moonweave-memory",
    status: "Planned",
    domain: "Memory",
    description: "Long-term memory graph, timeline, retrieval, correction, and provenance."
  },
  {
    name: "moonweave-affect",
    status: "Planned",
    domain: "Affect",
    description: "Affective state modeling, evaluation, and behavior modulation."
  },
  {
    name: "moonweave-voice",
    status: "Planned",
    domain: "Voice",
    description: "Speech input, synthetic voice output, labeling, and voice-boundary tooling."
  },
  {
    name: "moonweave-avatar",
    status: "Planned",
    domain: "Avatar",
    description: "Expression control, virtual presence, and original character systems."
  },
  {
    name: "moonweave-embodiment",
    status: "Planned",
    domain: "Embodiment",
    description: "Robotics bridge, sensors, actuator policy, and physical-loop safety."
  },
  {
    name: "moonweave-eval",
    status: "Planned",
    domain: "Evaluation",
    description: "Continuity, safety, quality, and governance evaluation harnesses."
  }
];

function pagesEn(): Record<RouteSlug, PageData> {
  return {
    home: {
      eyebrow: "Home",
      visual: "lunar",
      title: "Kaguya Moonweave Project",
      description: "A public doorway into Moonweave AI.",
      sections: []
    },
    project: {
      eyebrow: "Project",
      visual: "manifesto",
      title: "Project definition",
      description: "The goals, boundaries, and success criteria for Kaguya Moonweave Project.",
      sections: []
    },
    "project/manifesto": {
      eyebrow: "Manifesto",
      visual: "lunar",
      title: "Kaguya Moonweave Manifesto",
      description: "The public declaration of Moonweave AI's long-horizon embodied AI project.",
      sections: [
        {
          title: "Personhood is a system problem.",
          body: "Persona is not a prompt. It emerges from memory, preference, behavior, boundaries, relationships, and embodiment across time."
        },
        {
          title: "Embodiment changes intelligence.",
          body: "When an AI system has perception, location, action, and feedback, it stops being only a respondent and starts becoming a situated system."
        },
        {
          title: "We build original systems.",
          body: "Moonweave AI does not clone protected characters, voices, scripts, lyrics, screenshots, music, or recognizable likenesses without explicit rights."
        }
      ]
    },
    "project/vision": {
      eyebrow: "Vision",
      visual: "presence",
      title: "From virtual presence to embodied intelligence",
      description: "A five-year vision for continuity, agency, and presence.",
      sections: [
        {
          title: "A companion-scale research program.",
          body: "The project connects language, memory, affect, multimodal perception, and physical action into a coherent long-term individual system."
        },
        {
          title: "Slow, legible progress.",
          body: "Every capability should have a visible interface, an evaluation path, a provenance record, and a safety boundary."
        }
      ]
    },
    "project/principles": {
      eyebrow: "Principles",
      visual: "threads",
      title: "Research principles",
      description: "Operating principles for building Moonweave AI in public.",
      sections: [
        {
          title: "Originality before imitation.",
          body: "The project can be emotionally inspired by fiction while remaining legally, visually, and technically original."
        },
        {
          title: "Evidence before claims.",
          body: "Public pages should show status, artifacts, interfaces, and limitations rather than promising unbuilt capabilities."
        },
        {
          title: "Human oversight before autonomy.",
          body: "Embodied actions require simulation, policy limits, logging, and human-controlled emergency stops."
        }
      ]
    },
    architecture: {
      eyebrow: "Architecture",
      visual: "atlas",
      title: "Architecture Atlas",
      description: "A layered system blueprint from persona to physical interface.",
      sections: []
    },
    "architecture/persona-kernel": layerPage(enArchitectureModules[0]),
    "architecture/memory-weave": layerPage(enArchitectureModules[1]),
    "architecture/affect-runtime": layerPage(enArchitectureModules[2]),
    "architecture/multimodal-interface": layerPage(enArchitectureModules[3]),
    "architecture/embodiment-bridge": layerPage(enArchitectureModules[4]),
    "architecture/safety-governance": layerPage(enArchitectureModules[5]),
    roadmap: {
      eyebrow: "Roadmap",
      visual: "orbit",
      title: "Five-year moonphase roadmap",
      description: "A connected research path from Genesis to Integrated Presence.",
      sections: []
    },
    repositories: {
      eyebrow: "Repositories",
      visual: "constellation",
      title: "Repository Constellation",
      description: "A public map of planned code responsibilities.",
      sections: [
        {
          title: "Planned source-of-truth structure",
          body: "The public site is the navigation layer. Runtime, memory, embodiment, and evaluation should split into independent repositories as they mature."
        }
      ]
    },
    research: {
      eyebrow: "Research",
      visual: "archive",
      title: "Research Notebook",
      description: "Architecture notes, experiment reports, reading notes, and evaluation methods.",
      sections: []
    },
    moonlog: {
      eyebrow: "Moonlog",
      visual: "log",
      title: "Moonlog",
      description: "Engineering notes, governance updates, design journals, and experiment logs.",
      sections: []
    },
    governance: {
      eyebrow: "Governance",
      visual: "boundary",
      title: "Governance Console",
      description: "Rights, data, safety, media, and public communication controls.",
      sections: []
    },
    "governance/ip-and-media-policy": {
      eyebrow: "Policy",
      visual: "media",
      title: "IP and media policy",
      description: "How Moonweave AI handles media rights and public assets.",
      sections: [
        {
          title: "Allowed media",
          body: "Original assets, licensed assets, public-domain or permissively licensed assets, and external references that are not copied into the site."
        },
        {
          title: "Restricted media",
          body: "Unlicensed screenshots, protected character images, voice performances, scripts, lyrics, music, and recognizable likenesses are not published."
        }
      ]
    },
    "governance/data-transparency": {
      eyebrow: "Policy",
      visual: "data",
      title: "Data transparency",
      description: "Data provenance and training exclusions.",
      sections: [
        {
          title: "Data categories",
          body: "The project records source type, license, intended use, exclusions, and removal channels for public data surfaces."
        },
        {
          title: "Exclusions",
          body: "The project does not use unlicensed character datasets, film screenshots, voice recordings, private biometrics, or private relationship data to clone identity."
        }
      ]
    },
    "governance/safety": {
      eyebrow: "Policy",
      visual: "safety",
      title: "Safety policy",
      description: "Safety principles for agency and embodiment.",
      sections: [
        {
          title: "Human-supervised embodiment",
          body: "Physical-world action requires simulation, permission limits, logging, and human supervision."
        },
        {
          title: "Prohibited uses",
          body: "Impersonation, deceptive media, harassment, unauthorized surveillance, dangerous physical operation, and replacement of high-risk decisions are out of scope."
        }
      ]
    },
    accessibility: {
      eyebrow: "Accessibility",
      visual: "access",
      title: "Accessibility statement",
      description: "The accessibility baseline for Moonweave AI public pages.",
      sections: [
        {
          title: "Target",
          body: "The site targets WCAG 2.2 AA with landmarks, keyboard access, visible focus, adequate contrast, and reduced-motion support."
        },
        {
          title: "Media",
          body: "Meaningful visuals receive localized alternative text. Decorative visual layers are hidden from assistive technology."
        }
      ]
    },
    about: {
      eyebrow: "About",
      visual: "lab",
      title: "About Moonweave AI",
      description: "The organization behind Kaguya Moonweave Project.",
      sections: [
        {
          title: "Organization",
          body: "Moonweave AI is a research-oriented organization focused on long-term persona systems, AI infrastructure, and embodied intelligence."
        },
        {
          title: "Project",
          body: "Kaguya Moonweave Project is the flagship public program: a cautious path from virtual personhood toward embodied presence."
        }
      ]
    },
    contact: {
      eyebrow: "Contact",
      visual: "signal",
      title: "Contact channels",
      description: "How to contact Moonweave AI about rights, safety, and collaboration.",
      sections: [
        { title: "Rights and media", body: "For media-rights questions, removal requests, and attribution corrections." },
        { title: "Safety and security", body: "For safety concerns, vulnerability reports, and risk-related feedback." },
        { title: "Collaboration", body: "For research collaboration, engineering discussion, and documentation contributions." }
      ]
    }
  };
}

function layerPage(module: ArchitectureModule): PageData {
  return {
    eyebrow: "Architecture Layer",
    visual: "layer",
    title: module.title,
    description: module.description,
    sections: [
      { title: "Purpose", body: module.description },
      { title: "Inputs", body: module.inputs.join(", ") },
      { title: "Outputs", body: module.outputs.join(", ") },
      { title: "Evaluation", body: module.evaluation },
      { title: "Risk boundary", body: module.risk }
    ]
  };
}

const enGovernanceControls: GovernanceControl[] = [
  {
    slug: "governance/ip-and-media-policy",
    title: "IP & Media",
    body: "Separate original, licensed, reference, and restricted media before anything reaches the public site.",
    process: "Register provenance first, publish second.",
    evidence: "Media metadata, license field, source URL, usage scope."
  },
  {
    slug: "governance/data-transparency",
    title: "Data Transparency",
    body: "Document source categories, exclusions, retention intent, and deletion paths.",
    process: "Map data surface, record allowed use, expose deletion channel.",
    evidence: "Collection schema, exclusion list, removal workflow."
  },
  {
    slug: "governance/safety",
    title: "Safety",
    body: "Treat agency and embodiment as gated capabilities with simulation and human override.",
    process: "Measure, review, gate, then release.",
    evidence: "Risk notes, evaluation reports, incident log."
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    body: "Keep the cinematic surface operable, readable, and respectful of reduced motion.",
    process: "Design with tokens, verify breakpoints, preserve semantic structure.",
    evidence: "WCAG checks, keyboard pass, contrast pass."
  }
];

const enCopy: SiteCopy = {
    meta: {
      siteName: "Moonweave AI",
      title: "Kaguya Moonweave Project | Moonweave AI",
      description: "A cinematic research website for original AI personhood, infrastructure, and embodiment.",
      ogLocale: "en_US"
    },
    ui: {
      skip: "Skip to content",
      theme: "Theme",
      themeLight: "Light",
      themeDark: "Dark",
      themeSystem: "System",
      language: "Language",
      mediaBadge: "Original media",
      syntheticBadge: "Synthetic media labeled",
      planned: "Planned",
      readMore: "Read more",
      viewArchitecture: "View architecture",
      viewGovernance: "Read governance",
      openGithub: "Open GitHub",
      notFoundTitle: "This orbit is empty",
      notFoundBody: "The page you requested is not part of the public Moonweave map yet.",
      home: "Home",
      filters: "Filters",
      search: "Search articles",
      allCategories: "All categories",
      allYears: "All years",
      latest: "Latest",
      oldest: "Oldest",
      readingTime: "min read",
      featured: "Featured",
      toc: "Reading map",
      noResults: "No matching articles."
    },
    nav: [
      { label: "Home", slug: "home" },
      { label: "Project", slug: "project" },
      { label: "Architecture", slug: "architecture" },
      { label: "Roadmap", slug: "roadmap" },
      { label: "Research", slug: "research" },
      { label: "Moonlog", slug: "moonlog" },
      { label: "Governance", slug: "governance" }
    ],
    footer: {
      statement:
        "Moonweave AI builds original AI systems for continuity, agency, and embodied presence. No protected character, voice, screenshot, script, lyric, music, or recognizable likeness is distributed without explicit rights.",
      columns: [
        { title: "Project", links: [{ label: "Project", slug: "project" }, { label: "Manifesto", slug: "project/manifesto" }, { label: "Vision", slug: "project/vision" }] },
        { title: "System", links: [{ label: "Architecture", slug: "architecture" }, { label: "Roadmap", slug: "roadmap" }, { label: "Repositories", slug: "repositories" }] },
        { title: "Trust", links: [{ label: "Governance", slug: "governance" }, { label: "Data Transparency", slug: "governance/data-transparency" }, { label: "Safety", slug: "governance/safety" }] }
      ]
    },
    home: {
      hero: {
        eyebrow: "Moonweave AI presents",
        title: "Kaguya Moonweave Project",
        body: "A long-horizon research program weaving persona, memory, affect, multimodal interaction, AI infrastructure, and embodied presence into an original public system.",
        primaryCta: "Enter project",
        secondaryCta: "Open architecture",
        labels: ["Persona", "Memory", "Affect", "Runtime", "Embodiment", "Safety"]
      },
      origin: {
        eyebrow: "Origin without imitation",
        title: "Inspired by longing, built as an original system.",
        body: "The public identity is lunar, woven, and technical. It carries the emotional force of a future companion project while keeping a clear boundary: no cloning, no unlicensed media, no false affiliation."
      },
      entries: [
        { slug: "project", eyebrow: "01", title: "Project definition", body: "Goals, success criteria, non-goals, and public boundary." },
        { slug: "architecture", eyebrow: "02", title: "System blueprint", body: "A layered map from persona to physical interface." },
        { slug: "roadmap", eyebrow: "03", title: "Five-year path", body: "A connected moonphase roadmap with gated tracks." },
        { slug: "research", eyebrow: "04", title: "Research magazine", body: "Long-form notes with tags, series, and article pages." },
        { slug: "moonlog", eyebrow: "05", title: "Engineering log", body: "Decision records, releases, design journals, and experiments." },
        { slug: "governance", eyebrow: "06", title: "Governance console", body: "Rights, data, safety, and provenance controls." }
      ],
      final: {
        eyebrow: "Begin the orbit",
        title: "From virtual presence to embodied intelligence.",
        body: "Moonweave AI starts with a public map: a manifesto, an architecture, a roadmap, and the discipline to keep every layer legible."
      }
    },
    projectHub: {
      hero: {
        eyebrow: "Project Hub",
        title: "A five-year public program for original embodied AI.",
        body: "Kaguya Moonweave Project is not a fan replication effort. It is a rights-aware systems project for continuity, agency, memory, affect, multimodal interaction, and supervised embodiment."
      },
      metrics: [
        { value: "5y", label: "research horizon" },
        { value: "6", label: "architecture layers" },
        { value: "3", label: "public languages" },
        { value: "0", label: "unlicensed protected assets" }
      ],
      pillars: [
        { slug: "project/manifesto", eyebrow: "Manifesto", title: "Why it exists", body: "The emotional and technical thesis behind Moonweave AI." },
        { slug: "project/vision", eyebrow: "Vision", title: "Where it goes", body: "A cautious path from virtual presence to embodied intelligence." },
        { slug: "project/principles", eyebrow: "Principles", title: "How it stays legible", body: "Originality, evidence, oversight, and public boundaries." }
      ],
      success: ["Explicit architecture", "Article-backed research progress", "Auditable media provenance", "Human-supervised embodiment gates"],
      nonGoals: ["No protected character cloning", "No undisclosed synthetic voice", "No physical autonomy without supervision", "No private-data training surface"],
      assets: ["Original lunar system visuals", "Media metadata records", "Policy pages", "Public article archive"]
    },
    architectureHub: {
      hero: {
        eyebrow: "Architecture Hub",
        title: "A system blueprint, not a list of feature cards.",
        body: "The architecture page now shows nodes, interfaces, evaluations, and risk boundaries so each layer has a clear purpose and a clear edge."
      },
      mapTitle: "Moonweave system graph",
      interfacesTitle: "Layer interfaces",
      riskTitle: "Risk boundaries"
    },
    roadmapHub: {
      hero: {
        eyebrow: "Roadmap Hub",
        title: "Five years, six tracks, explicit gates.",
        body: "The roadmap is a research operating plan: phases connect across persona, memory, affect, interface, embodiment, and governance."
      },
      orbitTitle: "Moonphase orbit",
      matrixTitle: "Research track matrix",
      gatesTitle: "Release gates and non-goals"
    },
    articleHub: {
      research: {
        eyebrow: "Research Magazine",
        title: "Notes that can be read, filtered, and cited.",
        body: "Research is organized like a magazine: featured essays, tags, series, reading time, and full article pages."
      },
      moonlog: {
        eyebrow: "Moonlog",
        title: "The operational logbook of Moonweave AI.",
        body: "Moonlog records releases, design journals, governance updates, and experiment notes as navigable entries."
      }
    },
    governanceHub: {
      hero: {
        eyebrow: "Governance Console",
        title: "Trust is a public interface.",
        body: "Governance is organized around rights, data, safety, accessibility, and media provenance so the project can grow without blurring its boundaries."
      },
      framework: [
        { key: "GOVERN", title: "Govern", body: "Define public policy, ownership, release gates, and escalation channels." },
        { key: "MAP", title: "Map", body: "Inventory media, data, models, interfaces, and embodiment surfaces." },
        { key: "MEASURE", title: "Measure", body: "Evaluate continuity, safety, accessibility, provenance, and disclosure quality." },
        { key: "MANAGE", title: "Manage", body: "Publish only after review, label synthetic media, and keep removal paths visible." }
      ],
      boundary:
        "This project is independent and original. It does not reproduce, adapt, impersonate, or distribute protected characters, voices, screenshots, scripts, lyrics, music, or recognizable likenesses without explicit rights."
    },
    architectureModules: enArchitectureModules,
    roadmap: enRoadmap,
    repositories: enRepositories,
    governanceControls: enGovernanceControls,
    pages: pagesEn()
};

export const siteCopy: Record<Locale, SiteCopy> = {
  en: enCopy,
  zh: makeZhCopy(),
  ja: makeJaCopy()
};

function makeZhCopy(): SiteCopy {
  const modules: ArchitectureModule[] = [
    {
      ...enArchitectureModules[0],
      title: "人格核心",
      shortTitle: "人格",
      layer: "身份 / 价值 / 主动性策略",
      description: "维护可识别的身份、对话风格、偏好与允许的主动性模式。",
      inputs: ["用户同意", "记忆信号", "安全策略"],
      outputs: ["人格状态", "风格约束", "主动性边界"],
      evaluation: "连续性、一致性、偏好漂移与拒绝质量。",
      risk: "身份过拟合、虚假亲密感与不安全自治宣称。"
    },
    {
      ...enArchitectureModules[1],
      title: "记忆之织",
      shortTitle: "记忆",
      layer: "情节时间线 / 语义图 / 来源记录",
      description: "以来源记录和用户控制为前提，存储、召回、修正和删除长期上下文。",
      inputs: ["对话事件", "项目产物", "修正请求"],
      outputs: ["召回包", "图链接", "保留记录"],
      evaluation: "召回精度、删除合规、来源可追溯与抗幻觉能力。",
      risk: "过度保留、私人数据泄露与缺乏依据的关系宣称。"
    },
    {
      ...enArchitectureModules[2],
      title: "情绪运行时",
      shortTitle: "情绪",
      layer: "心境 / 依恋 / 对话温度",
      description: "追踪有边界的情绪状态，让情绪连续性可检查，而不是装饰性文本。",
      inputs: ["对话语气", "用户反馈", "人格约束"],
      outputs: ["情绪状态", "语气调节", "压力标记"],
      evaluation: "信任校准、非操纵性与跨会话状态稳定性。",
      risk: "情绪操纵、依赖循环与隐藏劝服。"
    },
    {
      ...enArchitectureModules[3],
      title: "多模态接口",
      shortTitle: "运行时",
      layer: "文本 / 语音 / 视觉 / 形象控制",
      description: "把语言、视觉上下文、合成语音与虚拟表情接入同一交互回路。",
      inputs: ["文本", "音频", "视觉上下文", "环境事件"],
      outputs: ["回应", "语音提示", "形象指令", "工具调用"],
      evaluation: "延迟、披露清晰度、模态 grounding 与轮次质量。",
      risk: "未标注合成媒体、肖像混淆与模态幻觉。"
    },
    {
      ...enArchitectureModules[4],
      title: "具身桥接",
      shortTitle: "具身",
      layer: "形象 / 仿真器 / 机器人 API / 传感执行 IO",
      description: "把内部状态转译为有人监督的虚拟和物理行动路径。",
      inputs: ["运行时计划", "传感器状态", "人类批准"],
      outputs: ["形象动作", "仿真动作", "机器人 API 请求"],
      evaluation: "沙盒合规、可逆性、人类接管与行动安全。",
      risk: "不安全物理行动、权威混淆与紧急停止设计不足。"
    },
    {
      ...enArchitectureModules[5],
      title: "安全与治理",
      shortTitle: "安全",
      layer: "策略 / 来源 / 评测 / 发布门禁",
      description: "让媒体、数据、模型行为和具身能力保持在公开、权利清晰的边界内。",
      inputs: ["日志", "媒体元数据", "风险报告"],
      outputs: ["发布门禁", "审计视图", "策略约束"],
      evaluation: "事件响应、可追溯性、可访问性与策略覆盖。",
      risk: "归属不清、生成内容未披露与未经审查的能力发布。"
    }
  ];

  const roadmap = enRoadmap.map((phase, index) => {
    const zh = [
      {
        phase: "新月 / Genesis",
        status: "基础",
        theme: "公开基础",
        headline: "先让项目可读，再让系统强大。",
        goals: ["公开站点", "宣言", "架构地图", "治理基线"],
        deliverables: ["原创媒体系统", "种子研究笔记", "人格与记忆原型"],
        nonGoals: ["不克隆角色", "不开放物理自治", "不接入私人数据训练面"]
      },
      {
        phase: "眉月 / 记忆与语音",
        status: "原型",
        theme: "连续性",
        headline: "只在同意和披露清晰的地方构建记忆与语音。",
        goals: ["长期记忆", "语音交互", "情绪状态", "对话连续性"],
        deliverables: ["记忆图 v1", "合成语音披露 UI", "召回评测工具"],
        nonGoals: ["不模仿真实声音", "不做不透明保留", "不制造情绪依赖循环"]
      },
      {
        phase: "半月 / 虚拟具身",
        status: "研究",
        theme: "存在感",
        headline: "从对话进入可见、可控的虚拟存在。",
        goals: ["形象运行时", "表情控制", "空间感知", "主动交互"],
        deliverables: ["形象控制器", "场景状态接口", "存在感评测集"],
        nonGoals: ["不做欺骗性真实感", "不发布未披露生成媒体", "不开放无监督主动性"]
      },
      {
        phase: "盈凸月 / 物理接口",
        status: "实验室",
        theme: "接口",
        headline: "把物理世界当作有人监督的实验室边界，而不是舞台效果。",
        goals: ["机器人桥接", "传感 IO", "行动规划", "家庭实验室监督"],
        deliverables: ["机器人 API 适配器", "紧急停止界面", "仿真到实验室清单"],
        nonGoals: ["不做无监督机器人", "不绕过安全", "不委托高风险任务"]
      },
      {
        phase: "满月 / 综合存在",
        status: "集成",
        theme: "综合存在",
        headline: "在明确治理下统一人格、运行时与具身行动。",
        goals: ["统一运行模型", "跨层评测", "公开产物档案", "安全审查"],
        deliverables: ["集成演示", "评测报告", "治理档案"],
        nonGoals: ["不宣称意识", "不使用无权利媒体", "不做失控部署"]
      }
    ][index];
    return {
      ...phase,
      ...zh,
      tracks: {
        persona: ["身份词汇", "偏好演化", "具身风格约束", "行动意图策略", "稳定成长模型"][index],
        memory: ["来源模型", "可编辑召回图", "空间记忆", "环境状态日志", "长期连续性"][index],
        affect: ["有边界状态草案", "心境状态评测", "表情映射", "压力与不确定性标记", "信任校准行为"][index],
        interface: ["静态公开 UI", "语音/文本回路", "语音、视觉、形象", "操作控制台", "多模态控制面"][index],
        embodiment: ["仅仿真框架", "形象表情 stub", "虚拟身体回路", "有人监督机器人桥接", "有人监督行动栈"][index],
        governance: ["IP 与数据政策", "声音与肖像政策", "合成媒体标注", "发布门禁审查", "可审计发布"][index]
      }
    };
  });

  return {
    ...enCopy,
    meta: {
      siteName: "Moonweave AI",
      title: "Kaguya Moonweave Project | Moonweave AI",
      description: "面向原创 AI 人格、基础设施与具身智能的电影化研究官网。",
      ogLocale: "zh_CN"
    },
    ui: {
      ...enCopy.ui,
      skip: "跳至内容",
      theme: "主题",
      themeLight: "明",
      themeDark: "暗",
      themeSystem: "系统",
      language: "语言",
      mediaBadge: "原创媒体",
      syntheticBadge: "合成媒体已标注",
      planned: "计划中",
      readMore: "阅读全文",
      viewArchitecture: "查看架构",
      viewGovernance: "阅读治理",
      openGithub: "打开 GitHub",
      notFoundTitle: "这条轨道为空",
      notFoundBody: "你访问的页面尚未进入 Moonweave 的公开地图。",
      home: "首页",
      filters: "筛选",
      search: "搜索文章",
      allCategories: "全部类别",
      allYears: "全部年份",
      latest: "最新",
      oldest: "最早",
      readingTime: "分钟阅读",
      featured: "精选",
      toc: "阅读地图",
      noResults: "没有匹配的文章。"
    },
    nav: [
      { label: "首页", slug: "home" },
      { label: "项目", slug: "project" },
      { label: "架构", slug: "architecture" },
      { label: "路线图", slug: "roadmap" },
      { label: "研究", slug: "research" },
      { label: "Moonlog", slug: "moonlog" },
      { label: "治理", slug: "governance" }
    ],
    footer: {
      statement:
        "Moonweave AI 构建面向连续性、主动性与具身存在的原创 AI 系统。未经明确授权，不分发受保护角色、声音、截图、剧本、歌词、音乐或可识别形象。",
      columns: [
        { title: "项目", links: [{ label: "项目", slug: "project" }, { label: "宣言", slug: "project/manifesto" }, { label: "愿景", slug: "project/vision" }] },
        { title: "系统", links: [{ label: "架构", slug: "architecture" }, { label: "路线图", slug: "roadmap" }, { label: "仓库", slug: "repositories" }] },
        { title: "信任", links: [{ label: "治理", slug: "governance" }, { label: "数据透明度", slug: "governance/data-transparency" }, { label: "安全", slug: "governance/safety" }] }
      ]
    },
    home: {
      hero: {
        eyebrow: "Moonweave AI 呈现",
        title: "Kaguya Moonweave Project",
        body: "一个长期研究计划：把人格、记忆、情绪、多模态交互、AI 基础设施与具身存在编织为原创公开系统。",
        primaryCta: "进入项目",
        secondaryCta: "打开架构",
        labels: ["人格", "记忆", "情绪", "运行时", "具身", "安全"]
      },
      origin: {
        eyebrow: "有灵感，但不复刻",
        title: "由长期愿景点燃，以原创系统落地。",
        body: "Moonweave AI 的公开身份是月光、丝线与工程。它承载未来陪伴系统的情感动力，同时保持明确边界：不克隆角色、不使用未授权媒体、不制造虚假关联。"
      },
      entries: [
        { slug: "project", eyebrow: "01", title: "项目定义", body: "目标、成功标准、非目标与公开边界。" },
        { slug: "architecture", eyebrow: "02", title: "系统蓝图", body: "从人格到物理接口的分层地图。" },
        { slug: "roadmap", eyebrow: "03", title: "五年路径", body: "带门禁的月相路线图与研究轨道。" },
        { slug: "research", eyebrow: "04", title: "研究杂志", body: "带标签、系列与详情页的长文笔记。" },
        { slug: "moonlog", eyebrow: "05", title: "工程日志", body: "决策记录、发布、设计日志与实验。" },
        { slug: "governance", eyebrow: "06", title: "治理控制台", body: "权利、数据、安全与来源控制。" }
      ],
      final: {
        eyebrow: "开始轨道",
        title: "从虚拟存在走向具身智能。",
        body: "Moonweave AI 从公开地图开始：宣言、架构、路线图，以及让每一层保持可读的纪律。"
      }
    },
    projectHub: {
      hero: {
        eyebrow: "项目总览",
        title: "面向原创具身 AI 的五年公开计划。",
        body: "Kaguya Moonweave Project 不是同人复刻工程，而是一个权利清晰的系统项目，覆盖连续性、主动性、记忆、情绪、多模态交互与有人监督的具身。"
      },
      metrics: [
        { value: "5y", label: "研究周期" },
        { value: "6", label: "架构层" },
        { value: "3", label: "公开语言" },
        { value: "0", label: "未授权受保护资产" }
      ],
      pillars: [
        { slug: "project/manifesto", eyebrow: "宣言", title: "它为什么存在", body: "Moonweave AI 背后的情感与技术命题。" },
        { slug: "project/vision", eyebrow: "愿景", title: "它走向哪里", body: "从虚拟存在到具身智能的谨慎路径。" },
        { slug: "project/principles", eyebrow: "原则", title: "它如何保持可读", body: "原创、证据、监督与公开边界。" }
      ],
      success: ["明确架构", "研究进展有文章支撑", "媒体来源可审计", "具身能力有人监督门禁"],
      nonGoals: ["不克隆受保护角色", "不发布未披露合成语音", "不开放无人监督物理自治", "不接入私人数据训练面"],
      assets: ["原创月面系统视觉", "媒体元数据记录", "政策页面", "公开文章档案"]
    },
    architectureHub: {
      hero: {
        eyebrow: "架构总览",
        title: "这是系统蓝图，不是功能卡片列表。",
        body: "架构页展示节点、接口、评测与风险边界，让每一层都有明确目的和清晰边缘。"
      },
      mapTitle: "Moonweave 系统图",
      interfacesTitle: "层级接口",
      riskTitle: "风险边界"
    },
    roadmapHub: {
      hero: {
        eyebrow: "路线图总览",
        title: "五年、六条轨道、明确门禁。",
        body: "路线图是研究运行计划：人格、记忆、情绪、接口、具身与治理在阶段之间相互连接。"
      },
      orbitTitle: "月相轨道",
      matrixTitle: "研究轨道矩阵",
      gatesTitle: "发布门禁与非目标"
    },
    articleHub: {
      research: {
        eyebrow: "研究杂志",
        title: "可阅读、可筛选、可引用的研究笔记。",
        body: "Research 采用杂志结构：精选文章、标签、系列、阅读时长与完整文章页。"
      },
      moonlog: {
        eyebrow: "Moonlog",
        title: "Moonweave AI 的运行日志本。",
        body: "Moonlog 记录发布、设计日志、治理更新与实验笔记，并提供可导航条目。"
      }
    },
    governanceHub: {
      hero: {
        eyebrow: "治理控制台",
        title: "信任本身就是公开接口。",
        body: "治理围绕权利、数据、安全、可访问性与媒体来源组织，让项目扩展时不模糊边界。"
      },
      framework: [
        { key: "GOVERN", title: "治理", body: "定义公开政策、归属、发布门禁与升级渠道。" },
        { key: "MAP", title: "映射", body: "盘点媒体、数据、模型、接口与具身表面。" },
        { key: "MEASURE", title: "度量", body: "评估连续性、安全、可访问性、来源与披露质量。" },
        { key: "MANAGE", title: "管理", body: "审查后发布，标注合成媒体，并保持移除路径可见。" }
      ],
      boundary: "本项目是独立原创系统。未经明确授权，不复刻、改编、冒充或分发受保护角色、声音、截图、剧本、歌词、音乐或可识别形象。"
    },
    architectureModules: modules,
    roadmap,
    repositories: enRepositories.map((repo) => ({ ...repo, status: "计划中" })),
    governanceControls: [
      { ...enGovernanceControls[0], title: "IP 与媒体", body: "在任何内容公开前区分原创、授权、引用与受限媒体。", process: "先登记来源，再发布。", evidence: "媒体元数据、许可证字段、来源 URL、使用范围。" },
      { ...enGovernanceControls[1], title: "数据透明度", body: "记录来源类别、排除项、保留意图与删除路径。", process: "映射数据表面，记录允许用途，公开删除渠道。", evidence: "集合 schema、排除清单、移除流程。" },
      { ...enGovernanceControls[2], title: "安全", body: "把主动性和具身作为带门禁能力，并保留仿真和人类接管。", process: "度量、审查、门禁、发布。", evidence: "风险笔记、评测报告、事件日志。" },
      { ...enGovernanceControls[3], title: "可访问性", body: "让电影化界面仍然可操作、可阅读，并尊重减少动画偏好。", process: "使用 token 设计，验证断点，保留语义结构。", evidence: "WCAG 检查、键盘通过、对比度通过。" }
    ],
    pages: translatePages("zh", modules)
  };
}

function makeJaCopy(): SiteCopy {
  const modules = makeZhCopy().architectureModules.map((module, index) => {
    const ja = [
      {
        title: "人格核",
        shortTitle: "人格",
        layer: "アイデンティティ / 価値 / 能動性ポリシー",
        description: "認識可能な人格、対話様式、嗜好、許可された能動性を保ちます。",
        inputs: ["ユーザー同意", "記憶信号", "安全方針"],
        outputs: ["人格状態", "文体制約", "能動性境界"],
        evaluation: "連続性、一貫性、嗜好ドリフト、拒否品質。",
        risk: "アイデンティティ過適合、偽の親密さ、不安全な自律性主張。"
      },
      {
        title: "記憶の織り",
        shortTitle: "記憶",
        layer: "エピソード時間軸 / 意味グラフ / 来歴",
        description: "来歴記録とユーザー制御を前提に、長期文脈を保存、想起、修正、削除します。",
        inputs: ["対話イベント", "成果物", "修正要求"],
        outputs: ["想起パケット", "グラフリンク", "保持記録"],
        evaluation: "想起精度、削除遵守、来歴追跡性、幻覚耐性。",
        risk: "過剰保持、私的データ漏えい、根拠のない関係主張。"
      },
      {
        title: "情動ランタイム",
        shortTitle: "情動",
        layer: "気分 / 愛着 / 会話温度",
        description: "境界のある情動状態を追跡し、感情の連続性を点検可能にします。",
        inputs: ["対話トーン", "ユーザーフィードバック", "人格制約"],
        outputs: ["情動状態", "トーン調整", "ストレス標識"],
        evaluation: "信頼校正、非操作性、セッション間の状態安定性。",
        risk: "感情操作、依存ループ、隠れた説得。"
      },
      {
        title: "マルチモーダル界面",
        shortTitle: "実行系",
        layer: "テキスト / 音声 / 視覚 / アバター制御",
        description: "言語、視覚文脈、合成音声、仮想表情を一つの対話ループへ接続します。",
        inputs: ["テキスト", "音声", "視覚文脈", "環境イベント"],
        outputs: ["応答", "音声キュー", "アバター指示", "ツール呼び出し"],
        evaluation: "遅延、表示の明確さ、モダリティ grounding、ターン品質。",
        risk: "未表示の合成メディア、肖像混同、モダリティ幻覚。"
      },
      {
        title: "身体性ブリッジ",
        shortTitle: "身体性",
        layer: "アバター / シミュレータ / ロボット API / センサー IO",
        description: "内部状態を人間監督下の仮想・物理行動経路へ変換します。",
        inputs: ["実行計画", "センサー状態", "人間の承認"],
        outputs: ["アバター動作", "シミュレーション行動", "ロボット API 要求"],
        evaluation: "サンドボックス遵守、可逆性、人間介入、行動安全。",
        risk: "不安全な物理行動、権限混同、不十分な緊急停止設計。"
      },
      {
        title: "安全とガバナンス",
        shortTitle: "安全",
        layer: "方針 / 来歴 / 評価 / リリースゲート",
        description: "メディア、データ、モデル挙動、身体性を権利が明確な境界内に保ちます。",
        inputs: ["ログ", "メディアメタデータ", "リスク報告"],
        outputs: ["リリースゲート", "監査ビュー", "方針制約"],
        evaluation: "インシデント対応、追跡性、アクセシビリティ、方針範囲。",
        risk: "所有権の曖昧さ、生成内容の未表示、未レビュー能力の公開。"
      }
    ][index];
    return { ...module, ...ja };
  });
  const zh = makeZhCopy();
  return {
    ...zh,
    meta: {
      siteName: "Moonweave AI",
      title: "Kaguya Moonweave Project | Moonweave AI",
      description: "オリジナルな AI 人格、基盤、身体性知能のための映画的研究サイト。",
      ogLocale: "ja_JP"
    },
    ui: {
      ...zh.ui,
      skip: "本文へ移動",
      theme: "テーマ",
      themeLight: "明",
      themeDark: "暗",
      themeSystem: "システム",
      language: "言語",
      mediaBadge: "オリジナルメディア",
      syntheticBadge: "合成メディア表示済み",
      planned: "計画中",
      readMore: "続きを読む",
      viewArchitecture: "構成を見る",
      viewGovernance: "ガバナンスを読む",
      openGithub: "GitHub を開く",
      notFoundTitle: "この軌道は空です",
      notFoundBody: "要求されたページはまだ Moonweave の公開地図に含まれていません。",
      home: "ホーム",
      filters: "フィルター",
      search: "記事を検索",
      allCategories: "すべてのカテゴリ",
      allYears: "すべての年",
      latest: "新しい順",
      oldest: "古い順",
      readingTime: "分で読める",
      featured: "注目",
      toc: "読書マップ",
      noResults: "一致する記事がありません。"
    },
    nav: [
      { label: "ホーム", slug: "home" },
      { label: "プロジェクト", slug: "project" },
      { label: "構成", slug: "architecture" },
      { label: "ロードマップ", slug: "roadmap" },
      { label: "研究", slug: "research" },
      { label: "Moonlog", slug: "moonlog" },
      { label: "ガバナンス", slug: "governance" }
    ],
    footer: {
      statement:
        "Moonweave AI は連続性、能動性、身体的存在感のためのオリジナル AI システムを構築します。明示的な権利なしに、保護されたキャラクター、声、スクリーンショット、脚本、歌詞、音楽、識別可能な肖像を配布しません。",
      columns: [
        { title: "プロジェクト", links: [{ label: "プロジェクト", slug: "project" }, { label: "宣言", slug: "project/manifesto" }, { label: "ビジョン", slug: "project/vision" }] },
        { title: "システム", links: [{ label: "構成", slug: "architecture" }, { label: "ロードマップ", slug: "roadmap" }, { label: "リポジトリ", slug: "repositories" }] },
        { title: "信頼", links: [{ label: "ガバナンス", slug: "governance" }, { label: "データ透明性", slug: "governance/data-transparency" }, { label: "安全", slug: "governance/safety" }] }
      ]
    },
    home: {
      hero: {
        eyebrow: "Moonweave AI より",
        title: "Kaguya Moonweave Project",
        body: "人格、記憶、情動、マルチモーダル対話、AI 基盤、身体的存在感をオリジナルな公開システムへ織り上げる長期研究計画。",
        primaryCta: "プロジェクトへ",
        secondaryCta: "構成を開く",
        labels: ["人格", "記憶", "情動", "実行系", "身体性", "安全"]
      },
      origin: {
        eyebrow: "模倣しない起点",
        title: "長期的な願いから生まれ、オリジナルなシステムとして築く。",
        body: "Moonweave AI の公開アイデンティティは月光、織り、エンジニアリングです。未来の伴走システムへの感情を持ちながら、複製、無許諾メディア、虚偽の関係を避けます。"
      },
      entries: [
        { slug: "project", eyebrow: "01", title: "プロジェクト定義", body: "目標、成功基準、非目標、公開境界。" },
        { slug: "architecture", eyebrow: "02", title: "システム設計図", body: "人格から物理インターフェースまでの階層地図。" },
        { slug: "roadmap", eyebrow: "03", title: "五年の道筋", body: "ゲート付きの月相ロードマップと研究軌道。" },
        { slug: "research", eyebrow: "04", title: "研究マガジン", body: "タグ、シリーズ、詳細ページを備えた長文ノート。" },
        { slug: "moonlog", eyebrow: "05", title: "エンジニアリングログ", body: "意思決定、リリース、設計日誌、実験。" },
        { slug: "governance", eyebrow: "06", title: "ガバナンスコンソール", body: "権利、データ、安全、来歴管理。" }
      ],
      final: {
        eyebrow: "軌道を始める",
        title: "仮想の存在から身体性を持つ知能へ。",
        body: "Moonweave AI は公開地図から始めます。宣言、構成、ロードマップ、そして各層を読みやすく保つ規律。"
      }
    },
    projectHub: {
      ...zh.projectHub,
      hero: {
        eyebrow: "プロジェクト概要",
        title: "オリジナルな身体性 AI のための五年公開計画。",
        body: "Kaguya Moonweave Project はファン複製ではありません。連続性、能動性、記憶、情動、マルチモーダル対話、人間監督下の身体性を扱う権利重視のシステム計画です。"
      },
      metrics: [
        { value: "5y", label: "研究期間" },
        { value: "6", label: "構成レイヤー" },
        { value: "3", label: "公開言語" },
        { value: "0", label: "無許諾の保護資産" }
      ],
      pillars: [
        { slug: "project/manifesto", eyebrow: "宣言", title: "なぜ存在するか", body: "Moonweave AI の感情的・技術的命題。" },
        { slug: "project/vision", eyebrow: "ビジョン", title: "どこへ向かうか", body: "仮想存在から身体性知能への慎重な道筋。" },
        { slug: "project/principles", eyebrow: "原則", title: "どう読みやすく保つか", body: "オリジナリティ、証拠、監督、公開境界。" }
      ],
      success: ["明確な構成", "研究進捗を記事で説明", "メディア来歴を監査可能にする", "身体性能力に人間監督ゲートを置く"],
      nonGoals: ["保護されたキャラクターを複製しない", "未表示の合成音声を公開しない", "無監督の物理自治を開放しない", "私的データの学習面を接続しない"],
      assets: ["オリジナルの月面システム視覚", "メディアメタデータ記録", "方針ページ", "公開記事アーカイブ"]
    },
    architectureHub: {
      hero: {
        eyebrow: "構成概要",
        title: "これはシステム設計図であり、機能カード一覧ではありません。",
        body: "構成ページはノード、インターフェース、評価、リスク境界を示し、各層の目的と端を明確にします。"
      },
      mapTitle: "Moonweave システムグラフ",
      interfacesTitle: "レイヤーインターフェース",
      riskTitle: "リスク境界"
    },
    roadmapHub: {
      hero: {
        eyebrow: "ロードマップ概要",
        title: "五年、六つの軌道、明確なゲート。",
        body: "ロードマップは研究運用計画です。人格、記憶、情動、界面、身体性、ガバナンスが段階をまたいで接続されます。"
      },
      orbitTitle: "月相軌道",
      matrixTitle: "研究軌道マトリクス",
      gatesTitle: "リリースゲートと非目標"
    },
    articleHub: {
      research: {
        eyebrow: "研究マガジン",
        title: "読めて、絞り込めて、参照できる研究ノート。",
        body: "Research は注目記事、タグ、シリーズ、読了時間、完全な記事ページを持つマガジン構造です。"
      },
      moonlog: {
        eyebrow: "Moonlog",
        title: "Moonweave AI の運用ログブック。",
        body: "Moonlog はリリース、設計日誌、ガバナンス更新、実験ノートをナビゲート可能な記録として残します。"
      }
    },
    governanceHub: {
      hero: {
        eyebrow: "ガバナンスコンソール",
        title: "信頼は公開インターフェースです。",
        body: "ガバナンスは権利、データ、安全、アクセシビリティ、メディア来歴を中心に組織され、成長しても境界を曖昧にしません。"
      },
      framework: [
        { key: "GOVERN", title: "統治", body: "公開方針、所有、リリースゲート、エスカレーション経路を定義します。" },
        { key: "MAP", title: "写像", body: "メディア、データ、モデル、界面、身体性表面を棚卸しします。" },
        { key: "MEASURE", title: "測定", body: "連続性、安全、アクセシビリティ、来歴、表示品質を評価します。" },
        { key: "MANAGE", title: "管理", body: "レビュー後に公開し、合成メディアを表示し、削除経路を見える状態にします。" }
      ],
      boundary: "本プロジェクトは独立したオリジナルシステムです。明示的な権利なしに、保護されたキャラクター、声、スクリーンショット、脚本、歌詞、音楽、識別可能な肖像を複製、翻案、なりすまし、配布しません。"
    },
    architectureModules: modules,
    roadmap: enRoadmap.map((phase, index) => {
      const ja = [
        {
          phase: "新月 / Genesis",
          status: "基盤",
          theme: "公開基盤",
          headline: "強いシステムにする前に、まずプロジェクトを読めるものにします。",
          goals: ["公開サイト", "宣言", "構成地図", "ガバナンス基線"],
          deliverables: ["オリジナルメディア体系", "初期研究ノート", "人格と記憶のプロトタイプ"],
          nonGoals: ["キャラクター複製なし", "物理自治なし", "私的データの学習面なし"]
        },
        {
          phase: "三日月 / 記憶と音声",
          status: "プロトタイプ",
          theme: "連続性",
          headline: "同意と表示が明確な場所でのみ、記憶と音声を構築します。",
          goals: ["長期記憶", "音声対話", "情動状態", "会話の連続性"],
          deliverables: ["記憶グラフ v1", "合成音声表示 UI", "想起評価ハーネス"],
          nonGoals: ["声のなりすましなし", "不透明な保持なし", "情緒依存の誘導なし"]
        },
        {
          phase: "半月 / 仮想身体性",
          status: "研究",
          theme: "存在感",
          headline: "会話から、見えて制御できる仮想存在へ移行します。",
          goals: ["アバター実行系", "表情制御", "空間知覚", "能動的対話"],
          deliverables: ["アバター制御器", "シーン状態インターフェース", "存在感評価セット"],
          nonGoals: ["欺瞞的リアリズムなし", "未表示の生成メディアなし", "無監督の能動性なし"]
        },
        {
          phase: "満ちる月 / 物理界面",
          status: "ラボ",
          theme: "インターフェース",
          headline: "物理世界を演出ではなく、人間が監督する実験室境界として扱います。",
          goals: ["ロボティクス橋渡し", "センサー IO", "行動計画", "ホームラボ監督"],
          deliverables: ["ロボット API アダプター", "緊急停止インターフェース", "シミュレーションから実験室へのチェックリスト"],
          nonGoals: ["無監督ロボティクスなし", "安全回避なし", "高リスク作業の委任なし"]
        },
        {
          phase: "満月 / 統合された存在",
          status: "統合",
          theme: "統合された存在",
          headline: "明確なガバナンスの下で、人格、実行系、身体的行動を統合します。",
          goals: ["統合運用モデル", "横断評価", "公開成果アーカイブ", "安全レビュー"],
          deliverables: ["統合デモ", "評価レポート", "ガバナンス文書"],
          nonGoals: ["意識の主張なし", "権利不明メディアなし", "制御不能な公開なし"]
        }
      ][index];
      return {
        ...phase,
        ...ja,
        tracks: {
          persona: ["アイデンティティ語彙", "嗜好の進化", "身体性スタイル制約", "行動意図ポリシー", "安定した成長モデル"][index],
          memory: ["来歴モデル", "編集可能な想起グラフ", "空間記憶", "環境状態ログ", "長期連続性"][index],
          affect: ["境界付き状態草案", "気分状態評価", "表情マッピング", "ストレスと不確実性の表示", "信頼校正行動"][index],
          interface: ["静的公開 UI", "音声とテキストの循環", "音声、視覚、アバター", "操作コンソール", "マルチモーダル制御面"][index],
          embodiment: ["シミュレーション枠のみ", "アバター表情 stub", "仮想身体ループ", "人間監督付きロボット橋渡し", "人間監督付き行動ゲート"][index],
          governance: ["IP とデータ方針", "音声と肖像方針", "合成メディア表示", "公開ゲートレビュー", "監査可能な公開"][index]
        }
      };
    }),
    repositories: enRepositories.map((repo) => ({ ...repo, status: "計画中" })),
    governanceControls: [
      { ...enGovernanceControls[0], title: "IP とメディア", body: "公開前にオリジナル、ライセンス済み、参照、制限メディアを分離します。", process: "来歴を登録してから公開します。", evidence: "メディアメタデータ、ライセンス、ソース URL、利用範囲。" },
      { ...enGovernanceControls[1], title: "データ透明性", body: "ソース分類、除外、保持意図、削除経路を記録します。", process: "データ表面を写像し、許可用途を記録し、削除窓口を公開します。", evidence: "コレクション schema、除外リスト、削除フロー。" },
      { ...enGovernanceControls[2], title: "安全", body: "能動性と身体性をゲート付き能力として扱い、シミュレーションと人間介入を残します。", process: "測定、レビュー、ゲート、公開。", evidence: "リスクノート、評価レポート、インシデントログ。" },
      { ...enGovernanceControls[3], title: "アクセシビリティ", body: "映画的な画面を操作可能、読みやすく、低モーションに対応させます。", process: "トークンで設計し、ブレークポイントを検証し、意味構造を保ちます。", evidence: "WCAG チェック、キーボード通過、コントラスト通過。" }
    ],
    pages: translatePages("ja", modules)
  };
}

function translatePages(locale: "zh" | "ja", modules: ArchitectureModule[]): Record<RouteSlug, PageData> {
  const isZh = locale === "zh";
  const common = pagesEn();
  const layerPages = {
    "architecture/persona-kernel": layerPage(modules[0]),
    "architecture/memory-weave": layerPage(modules[1]),
    "architecture/affect-runtime": layerPage(modules[2]),
    "architecture/multimodal-interface": layerPage(modules[3]),
    "architecture/embodiment-bridge": layerPage(modules[4]),
    "architecture/safety-governance": layerPage(modules[5])
  };
  return {
    ...common,
    home: { ...common.home, eyebrow: isZh ? "首页" : "ホーム", title: "Kaguya Moonweave Project", description: isZh ? "Moonweave AI 的公开入口。" : "Moonweave AI の公開入口。" },
    project: { ...common.project, eyebrow: isZh ? "项目" : "プロジェクト", title: isZh ? "项目定义" : "プロジェクト定義", description: isZh ? "Kaguya Moonweave Project 的目标、边界与成功标准。" : "Kaguya Moonweave Project の目標、境界、成功基準。" },
    "project/manifesto": {
      eyebrow: isZh ? "宣言" : "宣言",
      visual: "lunar",
      title: isZh ? "Kaguya Moonweave 宣言" : "Kaguya Moonweave 宣言",
      description: isZh ? "Moonweave AI 长期具身 AI 项目的公开声明。" : "Moonweave AI の長期身体性 AI プロジェクトの公開宣言。",
      sections: isZh
        ? [
            { title: "人格是系统问题。", body: "人格不是 prompt，而是跨时间的记忆、偏好、行为、边界、关系与具身共同形成的系统。" },
            { title: "具身改变智能。", body: "当 AI 系统拥有感知、位置、行动与反馈时，它不再只是回应者，而成为情境化系统。" },
            { title: "我们构建原创系统。", body: "未经明确授权，Moonweave AI 不克隆受保护角色、声音、剧本、歌词、截图、音乐或可识别形象。" }
          ]
        : [
            { title: "人格はシステム問題です。", body: "人格は prompt ではなく、時間をまたぐ記憶、嗜好、行動、境界、関係、身体性から生まれます。" },
            { title: "身体性は知能を変えます。", body: "AI システムが知覚、位置、行動、フィードバックを持つと、単なる応答者ではなく状況化されたシステムになります。" },
            { title: "私たちはオリジナルなシステムを作ります。", body: "明示的な権利なしに、保護されたキャラクター、声、脚本、歌詞、スクリーンショット、音楽、識別可能な肖像を複製しません。" }
          ]
    },
    "project/vision": {
      eyebrow: isZh ? "愿景" : "ビジョン",
      visual: "presence",
      title: isZh ? "从虚拟存在到具身智能" : "仮想存在から身体性知能へ",
      description: isZh ? "关于连续性、主动性与存在感的五年愿景。" : "連続性、能動性、存在感のための五年ビジョン。",
      sections: isZh
        ? [
            { title: "伴侣尺度的研究计划。", body: "项目把语言、记忆、情绪、多模态感知与物理行动接入一个长期个体系统。" },
            { title: "缓慢且可读的进展。", body: "每种能力都应有可见界面、评测路径、来源记录与安全边界。" }
          ]
        : [
            { title: "伴走者規模の研究計画。", body: "言語、記憶、情動、マルチモーダル知覚、物理行動を長期個体システムへ接続します。" },
            { title: "ゆっくり、読みやすい進歩。", body: "各能力には可視インターフェース、評価経路、来歴記録、安全境界が必要です。" }
          ]
    },
    "project/principles": {
      eyebrow: isZh ? "原则" : "原則",
      visual: "threads",
      title: isZh ? "研究原则" : "研究原則",
      description: isZh ? "公开构建 Moonweave AI 的运行原则。" : "Moonweave AI を公開で構築するための運用原則。",
      sections: isZh
        ? [
            { title: "原创优先于模仿。", body: "项目可以受到情感启发，但必须在法律、视觉与技术上保持原创。" },
            { title: "证据优先于宣称。", body: "公开页面展示状态、产物、接口与限制，而不是承诺未完成能力。" },
            { title: "人类监督优先于自治。", body: "具身行动需要仿真、权限限制、日志与人类紧急停止。" }
          ]
        : [
            { title: "模倣よりオリジナリティ。", body: "感情的な着想は持てますが、法律、視覚、技術の面でオリジナルでなければなりません。" },
            { title: "主張より証拠。", body: "公開ページは状態、成果物、インターフェース、制限を示し、未完成能力を約束しません。" },
            { title: "自治より人間監督。", body: "身体的行動にはシミュレーション、権限制限、ログ、人間の緊急停止が必要です。" }
          ]
    },
    architecture: { ...common.architecture, eyebrow: isZh ? "架构" : "構成", title: isZh ? "架构星图" : "構成アトラス", description: isZh ? "从人格到物理接口的分层系统蓝图。" : "人格から物理インターフェースまでの階層的システム設計図。" },
    ...layerPages,
    roadmap: { ...common.roadmap, eyebrow: isZh ? "路线图" : "ロードマップ", title: isZh ? "五年月相路线图" : "五年の月相ロードマップ", description: isZh ? "从 Genesis 到综合存在的连接研究路径。" : "Genesis から統合された存在までの接続された研究経路。" },
    repositories: {
      eyebrow: isZh ? "仓库" : "リポジトリ",
      visual: "constellation",
      title: isZh ? "仓库星座" : "リポジトリ星座",
      description: isZh ? "计划代码职责的公开地图。" : "計画されたコード責務の公開地図。",
      sections: [{ title: isZh ? "计划中的真源结构" : "計画中の信頼できる構造", body: isZh ? "组织官网保持公开导航层。运行时、记忆、具身与评测在成熟后应拆入独立仓库。" : "組織サイトは公開ナビゲーション層です。ランタイム、記憶、身体性、評価は成熟後に独立リポジトリへ分かれます。" }]
    },
    research: { ...common.research, eyebrow: isZh ? "研究" : "研究", title: isZh ? "研究笔记" : "研究ノート", description: isZh ? "架构笔记、实验报告、阅读笔记与评测方法。" : "構成ノート、実験報告、読書ノート、評価方法。" },
    moonlog: { ...common.moonlog, eyebrow: "Moonlog", title: "Moonlog", description: isZh ? "工程笔记、治理更新、设计日志与实验日志。" : "エンジニアリングノート、ガバナンス更新、設計日誌、実験ログ。" },
    governance: { ...common.governance, eyebrow: isZh ? "治理" : "ガバナンス", title: isZh ? "治理控制台" : "ガバナンスコンソール", description: isZh ? "权利、数据、安全、媒体与公开沟通控制。" : "権利、データ、安全、メディア、公開コミュニケーションの管理面。" },
    "governance/ip-and-media-policy": {
      eyebrow: isZh ? "政策" : "ポリシー",
      visual: "media",
      title: isZh ? "IP 与媒体政策" : "IP とメディアポリシー",
      description: isZh ? "Moonweave AI 如何处理媒体权利与公开资产。" : "Moonweave AI がメディア権利と公開資産を扱う方法。",
      sections: isZh
        ? [
            { title: "允许的媒体", body: "原创资产、授权资产、公有领域或宽松许可资产，以及不复制进站点的外部引用。" },
            { title: "受限媒体", body: "未授权截图、受保护角色图像、声音表演、剧本、歌词、音乐与可识别形象不会被发布。" }
          ]
        : [
            { title: "許可されるメディア", body: "オリジナル資産、ライセンス済み資産、パブリックドメインまたは許容ライセンス資産、サイトへコピーしない外部参照。" },
            { title: "制限されるメディア", body: "無許諾スクリーンショット、保護されたキャラクター画像、声の演技、脚本、歌詞、音楽、識別可能な肖像は公開しません。" }
          ]
    },
    "governance/data-transparency": {
      eyebrow: isZh ? "政策" : "ポリシー",
      visual: "data",
      title: isZh ? "数据透明度" : "データ透明性",
      description: isZh ? "数据来源与训练排除项。" : "データ来歴と訓練除外。",
      sections: isZh
        ? [
            { title: "数据类别", body: "项目会记录公开数据表面的来源类型、许可证、用途、排除项与删除渠道。" },
            { title: "排除项", body: "项目不使用未授权角色数据集、影视截图、声音录音、私人生物特征或私人关系数据来克隆身份。" }
          ]
        : [
            { title: "データ分類", body: "公開データ面について、ソース種別、ライセンス、用途、除外、削除窓口を記録します。" },
            { title: "除外", body: "無許諾キャラクターデータセット、映画スクリーンショット、声の録音、私的生体データ、私的関係データで識別可能な人格を複製しません。" }
          ]
    },
    "governance/safety": {
      eyebrow: isZh ? "政策" : "ポリシー",
      visual: "safety",
      title: isZh ? "安全政策" : "安全方針",
      description: isZh ? "面向主动性与具身的安全原则。" : "能動性と身体性のための安全原則。",
      sections: isZh
        ? [
            { title: "有人监督的具身", body: "物理世界行动必须经过仿真测试、权限限制、日志记录，并由人类监督。" },
            { title: "禁止用途", body: "身份冒充、欺骗性媒体、骚扰、未授权监控、危险物理操作与替代高风险决策均不在范围内。" }
          ]
        : [
            { title: "人間監督の身体性", body: "物理世界での行動にはシミュレーション、権限制限、ログ、人間監督が必要です。" },
            { title: "禁止用途", body: "身元なりすまし、欺瞞的メディア、嫌がらせ、無許可監視、危険な物理操作、高リスク意思決定の代替は範囲外です。" }
          ]
    },
    accessibility: {
      eyebrow: isZh ? "可访问性" : "アクセシビリティ",
      visual: "access",
      title: isZh ? "可访问性声明" : "アクセシビリティ声明",
      description: isZh ? "Moonweave AI 公开页面的可访问性基线。" : "Moonweave AI 公開ページのアクセシビリティ基準。",
      sections: isZh
        ? [
            { title: "目标", body: "站点以 WCAG 2.2 AA 为目标，包含语义地标、键盘访问、可见焦点、足够对比度与减少动画支持。" },
            { title: "媒体", body: "有意义的视觉内容提供本地化替代文本。装饰性视觉层对辅助技术隐藏。" }
          ]
        : [
            { title: "目標", body: "このサイトは WCAG 2.2 AA を目標とし、意味的ランドマーク、キーボード操作、可視フォーカス、十分なコントラスト、低モーション対応を備えます。" },
            { title: "メディア", body: "意味のある視覚にはローカライズされた代替テキストを提供し、装飾レイヤーは支援技術から隠します。" }
          ]
    },
    about: {
      eyebrow: isZh ? "关于" : "About",
      visual: "lab",
      title: isZh ? "关于 Moonweave AI" : "Moonweave AI について",
      description: isZh ? "Kaguya Moonweave Project 背后的组织。" : "Kaguya Moonweave Project の背後にある組織。",
      sections: isZh
        ? [
            { title: "组织", body: "Moonweave AI 是一个面向长期人格系统、AI 基础设施与具身智能的研究型组织。" },
            { title: "项目", body: "Kaguya Moonweave Project 是旗舰公开计划：一条从虚拟人格走向具身存在的谨慎路径。" }
          ]
        : [
            { title: "組織", body: "Moonweave AI は長期人格システム、AI 基盤、身体性知能に焦点を当てる研究志向の組織です。" },
            { title: "プロジェクト", body: "Kaguya Moonweave Project は仮想人格から身体的存在感へ向かう慎重な公開計画です。" }
          ]
    },
    contact: {
      eyebrow: isZh ? "联系" : "連絡",
      visual: "signal",
      title: isZh ? "联系渠道" : "連絡窓口",
      description: isZh ? "围绕权利、安全与协作联系 Moonweave AI。" : "権利、安全、協力について Moonweave AI へ連絡する方法。",
      sections: isZh
        ? [
            { title: "权利与媒体", body: "用于媒体权利问题、删除请求与来源署名修正。" },
            { title: "安全与安保", body: "用于安全顾虑、漏洞报告与风险相关反馈。" },
            { title: "协作", body: "用于研究协作、工程讨论与文档贡献。" }
          ]
        : [
            { title: "権利とメディア", body: "メディア権利、削除依頼、出典表記の修正に使います。" },
            { title: "安全とセキュリティ", body: "安全上の懸念、脆弱性報告、リスク関連のフィードバックに使います。" },
            { title: "協力", body: "研究協力、エンジニアリング議論、ドキュメント貢献に使います。" }
          ]
    }
  };
}

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function localizedPath(locale: Locale, slug: string): string {
  return slug ? `/${locale}/${slug}/` : `/${locale}/home/`;
}

export function getPage(locale: Locale, slug: RouteSlug): PageData {
  return siteCopy[locale].pages[slug];
}

export { architectureSlugs };
