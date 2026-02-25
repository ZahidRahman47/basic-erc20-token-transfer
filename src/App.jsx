import { useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useChainId,
} from "wagmi";
import { arbitrum } from "wagmi/chains";
import { formatUnits, parseUnits } from "viem";

const CONTRACT_ADDRESS = "0xCa4f77A38d8552Dd1D5E44e890173921B67725F4";

const ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "decimals",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
  {
    name: "symbol",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string" }],
  },
  {
    name: "transfer",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_recipient", type: "address" },
      { name: "_amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
];

function App() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  /* ---------------- Native ETH Balance ---------------- */

  const { data: ethBalance, isLoading: ethLoading } = useBalance({
    address,
  });


  const { data: decimals } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "decimals",
  });

  const { data: symbol } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "symbol",
  });

  const {
    data: tokenBalance,
    refetch: refetchTokenBalance,
    isLoading: tokenLoading,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: "balanceOf",
    args: [address],
    query: {
      enabled: !!address,
    },
  });


  const {
    data: hash,
    writeContractAsync,
    isPending: isWriting,
  } = useWriteContract();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
    onSuccess: () => {
      refetchTokenBalance();
      setAmount("");
      setRecipient("");
    },
  });

  const handleTransfer = async () => {
    if (!recipient || !amount || !decimals) return;

    await writeContractAsync({
      address: CONTRACT_ADDRESS,
      abi: ABI,
      functionName: "transfer",
      args: [recipient, parseUnits(amount, decimals)],
    });
  };


  return (
    <div style={{ padding: 40, maxWidth: 600 }}>
      <h2>Arbitrum Token dApp</h2>
      {!isConnected && (
        <>
          {connectors.map((connector) => (
            <button
              key={connector.id}
              onClick={() =>{
                 connect({ connector })}}
              style={{ marginRight: 10 }}
            >
              Connect {connector.name}
            </button>
          ))}
        </>
      )}

      {isConnected && (
        <>
          <button onClick={disconnect}>Disconnect</button>

          <p><strong>Wallet:</strong> {address}</p>

          {chainId !== arbitrum.id && (
            <p style={{ color: "red" }}>
              Please switch to Arbitrum network
            </p>
          )}
        

          <h4>{symbol} Balance</h4>
          <p>
            {tokenLoading || !decimals
              ? "Loading..."
              : formatUnits(tokenBalance ?? 0n, decimals)}
          </p>

          <h4>Transfer Tokens</h4>

          <input
            type="text"
            placeholder="Recipient address"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            style={{ width: "100%", marginBottom: 10 }}
          />

          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: "100%", marginBottom: 10 }}
          />

          <button
            onClick={handleTransfer}
            disabled={isWriting || isConfirming}
          >
            {isWriting
              ? "Submitting..."
              : isConfirming
              ? "Confirming..."
              : "Transfer"}
          </button>
        </>
      )}
    </div>
  );
}

export default App;