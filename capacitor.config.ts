import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.pedrocafe.bichime",
  appName: "Bichime",
  webDir: "public",
  server: {
    url: "https://bichime.vercel.app",
  },
};

export default config;
