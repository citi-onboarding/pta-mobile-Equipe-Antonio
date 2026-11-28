let sessionToken: string | null = null;

export const secureSession = {
  async read(): Promise<string | null> {
    return sessionToken;
  },
  async write(token: string): Promise<void> {
    sessionToken = token;
  },
  async clear(): Promise<void> {
    sessionToken = null;
  },
};
