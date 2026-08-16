
export interface Transform
{
  x: number,
  y: number
}

export const enum GameObjectType
{
  player,
  staticObstacle,
  spawnPoint,
  movingObstacle,
  trigger,
  projectile
}

export interface IObjectState
{
  hp: number,
  facing: boolean
}

export const GameObjectTypesArray: Array<number> = [
  GameObjectType.player,
  GameObjectType.staticObstacle,
  GameObjectType.spawnPoint,
  GameObjectType.movingObstacle,
  GameObjectType.trigger,
  GameObjectType.projectile ]

export class GameObject
{
  id: number;
  type: GameObjectType;
  label: string;
  lastTick: number;
  state: IObjectState;
  [key: string]: any;

  constructor (id: number, type: GameObjectType, label: string)
  {
    this.id = id;
    this.type = type;
    this.label = label;
    this.lastTick = 0;
    this.state = {hp: 100, facing: true};
  }

}
