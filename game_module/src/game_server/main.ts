import { MatchManager } from "./network/MatchManager"


const manager = new MatchManager();

export async function StartServer(): Promise<void>
{
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  while (42 === 42)
  {
    manager.update();
    await sleep(0);
  }
}

StartServer();

