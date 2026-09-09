import { Bodies, Body } from "matter-js";
import { GameObjectType } from "../gameobjects/GameObject";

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
  scale: number,
  options?: any
}

export enum CollisionTypes
{
  player = 0x0001,
  solid = 0x0002,
  attack = 0x0004,
  projectile = 0x0008,
  pickup = 0x0010
}

export enum CollisionMasks
{
  player = CollisionTypes.solid | CollisionTypes.attack | CollisionTypes.projectile,
  solid = CollisionTypes.player | CollisionTypes.projectile | CollisionTypes.pickup,
  attack = CollisionTypes.player,
  projectile = CollisionTypes.player | CollisionTypes.solid,
  pickup = CollisionTypes.solid
}

export namespace Constructors
{
  export function constructBodyWithFeet(hitbox: Hitbox): Body
  {
    const collisionOpts = hitbox.options?.collisionFilter ?? {category: CollisionTypes.player, mask: CollisionMasks.player};
    const body = Bodies.rectangle(0, 0, hitbox.width, hitbox.height, {...hitbox.options, render:{fillStyle: "#c2bd30",strokeStyle: "#211cb7"}, collisionFilter: collisionOpts, label: 'torso'});
    const feet = Bodies.rectangle(0, hitbox.height / 2 + hitbox.feetHeight / 2 + 2, hitbox.width - 2, hitbox.feetHeight, {...hitbox.options, isSensor: true, label: 'feet', render:{fillStyle: "#E53935",strokeStyle: "#1cb748"}, collisionFilter: collisionOpts});
    const compound = Body.create({ parts: [body, feet], ...hitbox.options, collisionFilter: collisionOpts });
    return compound;
  }

  export function getWolrdObjects(worldConfig: any): ObjectConstructData[]
  {
    const layers = worldConfig.layers;
    const worldObjects = layers.filter((obj: any) => { return obj.type === "objectgroup"})[0].objects;
    return worldObjects;
  }

}
