// The website roster is opt-in. GitHub membership alone does not grant permission to list someone.
type Member = { login: string; name?: string; format?: "png" | "jpg" };

export const owner = "Joker-of-Gotham";

export const members: readonly Member[] = [
  { login: owner, name: "Chika Komari" },
  { login: "wangdeng0606", name: "W_Dich" },
  { login: "Steaming-Fresh" },
  { login: "Quanyi-Li", name: "Quanyi Li" },
  { login: "linmu115", format: "png" },
  { login: "dangzhy", name: "Zhengyang Dang" },
  { login: "Magic486" },
  { login: "AlexenderSokolov", name: "Siyu Chen" }
];
