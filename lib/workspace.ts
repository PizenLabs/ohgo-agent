export type WorkspaceKey = "ASK" | "FUZZ" | "BUILD";

export interface WorkspaceData {
  color: string;
  name: WorkspaceKey;
  title: string;
  mutation: string;
  colorName: string;
  statusTitle: string;
  statusDesc: string;
  emotion: string;
  promptSymbol: string;
  headerWs: string;
}

export const WORKSPACE_DATA: Record<WorkspaceKey, WorkspaceData> = {
  ASK: {
    color: "#2dd4bf",
    name: "ASK",
    title: "ASK [READ-ONLY]",
    mutation: "DENIED ✗",
    colorName: "Teal (#2dd4bf)",
    statusTitle: "ohgo BLOB — ASK MODE",
    statusDesc:
      "Analyzing symbols, reading specs, & planning tasks. No code changes allowed.",
    emotion: "CALM_REASONING",
    promptSymbol: "ask>",
    headerWs: "ask",
  },
  FUZZ: {
    color: "#a855f7",
    name: "FUZZ",
    title: "FUZZ [EXPLORE/TEST]",
    mutation: "EXECUTE YES / MUTATE NO",
    colorName: "Purple (#a855f7)",
    statusTitle: "ohgo BLOB — FUZZ MODE",
    statusDesc:
      "Executing tests, probing edge cases & hunting bugs. Mutation requires BUILD authority.",
    emotion: "ADVERSARIAL_PROBING",
    promptSymbol: "fuzz>",
    headerWs: "fuzz",
  },
  BUILD: {
    color: "#5b9cf5",
    name: "BUILD",
    title: "BUILD [MUTATE]",
    mutation: "ALLOWED ✓",
    colorName: "Blue (#5b9cf5)",
    statusTitle: "ohgo BLOB — BUILD MODE",
    statusDesc:
      "Full repository mutation authority active. Modifying files & running verifications.",
    emotion: "AUTHORITATIVE_BUILD",
    promptSymbol: "build>",
    headerWs: "build",
  },
};

export const WORKSPACE_KEYS: WorkspaceKey[] = ["ASK", "FUZZ", "BUILD"];
