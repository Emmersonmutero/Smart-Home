import { startGateway } from "./gateway";

const gateway = await startGateway().catch((e: NodeJS.ErrnoException) => {
  console.error(e.code === "EADDRINUSE" ? "[gateway] That port is in use. Stop the other copy, or set GATEWAY_PORT and NEXT_PUBLIC_GATEWAY_URL." : e);
  process.exit(1);
});
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.once(signal, () => { gateway.close().finally(() => process.exit(0)); });
