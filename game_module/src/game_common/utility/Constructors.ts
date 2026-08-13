import { IPlayerStats } from "../../game_user/player/PlayerClient";
import { Bodies, Body } from "matter-js";
import { GameObjectType } from "../gameplay/GameObject";

export interface ObjectConstructData
{
  label: string,
  type: GameObjectType,
  x: number,
  y: number,
  [key:string]: any
}

export interface Hitbox
{
  height: number,
  width: number,
  xOffset: number,
  yOffset: number,
  feetHeight: number,
  options?: any
}

export enum CollisionTypes
{
  player = 0x0001,
  solid = 0x0002
}

export namespace Constructors
{
  export function constructBodyWithFeet(hitbox: Hitbox): Body
  {
    const collisionOpts = hitbox.options?.collisionFilter ?? {category: CollisionTypes.player, mask: CollisionTypes.solid};
    const body = Bodies.rectangle(0, 0, hitbox.width, hitbox.height, {...hitbox.options, render:{fillStyle: "#c2bd30",strokeStyle: "#211cb7"}, collisionFilter: collisionOpts, label: 'torso'});
    const feet = Bodies.rectangle(0, hitbox.height / 2 + hitbox.feetHeight / 2 + 2, hitbox.width - 2, hitbox.feetHeight, {...hitbox.options, isSensor: true, label: 'feet', render:{fillStyle: "#E53935",strokeStyle: "#1cb748"}, collisionFilter: collisionOpts});
    const compound = Body.create({ parts: [body, feet], ...hitbox.options, collisionFilter: collisionOpts });
    return compound;
  }

  export function getPlaceholderStats (): IPlayerStats
  {
    let stats: IPlayerStats = {
      speedBase: 5,
      canMove: true,
      canFly: true,
      airDamping: 0.7,
      InputVelocity: 0,
      speedCurrent: 7,
      hp: 10,
      jumpForce: 20,
      isOnGround: false,
      groundContacts: 0,
      facing: 1,
      isReady: false
    }
    return stats;
  }

  export function getWolrdObjects(worldConfig: any): ObjectConstructData[]
  {
    const layers = worldConfig.layers;
    const worldObjects = layers.filter((obj: any) => { return obj.type === "objectgroup"})[0].objects;
    return worldObjects;
  }

}
