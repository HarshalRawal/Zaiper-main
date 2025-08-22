export const AuthType = ["OAUTH2", "API_KEY"] as const;
export type AuthType = typeof AuthType[number]; // "OAUTH2" | "API_KEY"
