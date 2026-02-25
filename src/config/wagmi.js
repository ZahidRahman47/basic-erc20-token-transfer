import { createConfig, http } from "wagmi";
import { arbitrum } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

export const config = createConfig({
  chains: [arbitrum],
  connectors: [
    injected(),
    walletConnect({
      projectId: "14808831369ecdaaab7b8869eb13c6b0",
    }),
  ],
  transports: {
    [arbitrum.id]: http(),
  
  },
});