/** The most a connection to a Nicer MCP server may do. */
export type McpAccess = "MONEY" | "READ" | "WRITE";

/** The Nicer MCP server a connection opens. */
export type McpSurface = "ADVISOR" | "INTERNAL";

/**
 * What a connection to Nicer's MCP servers looks like to the people who make
 * one: the portal's consent page for both servers and its Profile for the
 * advisor one, Octopus's MCP connections for the internal one. Both apps
 * name access, servers and clients with these words.
 */

/** The most a connection may do, in words. */
export const MCP_ACCESS_LABELS: Readonly<Record<McpAccess, string>> = {
  MONEY: "Read, write and money actions",
  READ: "Read only",
  WRITE: "Read and write",
};

/** What each access a consent page can grant lets the client do. */
export const MCP_ACCESS_DESCRIPTIONS: Readonly<Record<McpAccess, string>> = {
  MONEY:
    "Also holds and books travel, cancels bookings with refunds and changes the agency's books. Most assistants ask you before each of these; Nicer does not ask again.",
  READ: "Looks things up and changes nothing.",
  WRITE: "Also edits records, creates payment links and enters bookkeeping.",
};

/** The accesses a consent page offers, least first; the person picks one. */
export const MCP_GRANTABLE_ACCESS: readonly McpAccess[] = [
  "READ",
  "WRITE",
  "MONEY",
];

/** The MCP server a connection opens, in words. */
export const MCP_SURFACE_LABELS: Readonly<Record<McpSurface, string>> = {
  ADVISOR: "Advisor",
  INTERNAL: "Internal",
};

/** Where one AI client takes the server's address. */
export interface McpConnectStep {
  /** The client, or the clients, as people know them. */
  readonly client: string;
  /** Where the address goes in it. */
  readonly where: string;
  /** The command that adds the server, for a client set up in a terminal. */
  readonly command?: string;
}

/**
 * Where each AI client takes an MCP server's address. Pasted and connected,
 * the client opens Nicer in the browser for the person to approve it; there
 * is nothing else to copy. A client whose menus are not documented is named
 * only by its MCP settings.
 *
 * @param server - The name a client set up in a terminal lists it under.
 * @param url - The server's address.
 * @returns One step per client.
 */
export const mcpConnectSteps = ({
  server,
  url,
}: {
  readonly server: string;
  readonly url: string;
}): McpConnectStep[] => [
  { client: "Claude", where: "Settings, Connectors, Add custom connector." },
  { client: "ChatGPT", where: "Settings, Apps and connectors." },
  {
    client: "Claude Code",
    command: `claude mcp add --transport http ${server} ${url}`,
    where: "Run this, then /mcp to connect.",
  },
  { client: "Cursor, Codex and VS Code", where: "Their MCP settings." },
];
