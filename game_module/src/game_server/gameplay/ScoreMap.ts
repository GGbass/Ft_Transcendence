

export class ScoreMap
{
  scores: Map<number, [number, number]>;
  array: Array<[number, [number, number]]>;

  constructor()
  {
    this.scores = new Map<number, [number, number]>();
    this.array = new Array<[number, [number, number]]>();
  }

  get(id: number): [number, number] | undefined
  {
    return this.scores.get(id);
  }

  has(id: number): boolean
  {
    return this.scores.has(id);
  }

  set(id: number, score: [number, number]): void
  {
    const existing = this.array.find(([playerId]) => playerId === id);
    if (!existing)
      this.array.push([id, score]);
    else
      existing[1] = score;
    this.scores.set(id, score);
    this.array.sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]);
  }

  delete(id: number): boolean
  {
    const existed = this.scores.delete(id);
    if (existed)
      this.array = this.array.filter(([playerId]) => playerId !== id);
    return existed;
  }

  clear(): void
  {
    this.scores.clear();
    this.array.length = 0;
  }

  values(): Array<[number, [number, number]]>
  {
    return this.array;
  }

  hasWinner(): boolean
  {
    if (this.array.length === 1)
      return true;
    if (this.array.length > 1 && this.array[0][1][0] > this.array[1][1][0])
      return true;
    return false;
  }
}
