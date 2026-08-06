import { MatchManager } from "./network/MatchManager"


const manager = new MatchManager();

export async function StartServer(): Promise<void>
{
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  while (42 === 42)
  {
    manager.runMatches();
    await sleep(1);
  }
}

StartServer();

