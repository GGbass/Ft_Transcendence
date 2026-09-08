import { Bodies, Body } from "matter-js";
import { CollisionMasks, CollisionTypes, Hitbox, ObjectConstructData } from "../utility/Constructors";
import { IFile } from "../utility/SharedConfig";
import { GameObject, GameObjectType } from "./GameObject";
import { MatterData } from "@/game_server/utils/WorldConstructor";
import * as Colliders from "../utility/Collision";
import { Player } from "./Player";
import { GameEvents } from "../gameplay/Simulation";


const enum EPickupType
{
  heal = "heal",
  energy = "energy",
  speed = "speed",
  damage = "damage"
}

export interface IPickupConfig extends ObjectConstructData
{
  title: string,
  atlas: IFile,
  hitbox: Hitbox,
  typePickup: EPickupType,
  effect: number
}

export class Pickup extends GameObject
{
  hitbox: Hitbox;
  typePickup: EPickupType;
  effect: number;
  body: Body;
  events: GameEvents;
  matter: MatterData;

  constructor(id: number, config: IPickupConfig, matter: MatterData, events: GameEvents)
  {
    super(id, GameObjectType.pickup, config.label);
    this.matter = matter;
    this.events = events;
    this.typePickup = config.typePickup;
    this.effect = config.effect;
    this.body = Bodies.rectangle(-100, -100, this.hitbox.width, this.hitbox.height,
      {...this.hitbox.options, collisionFilter: {category: CollisionTypes.projectile, mask: CollisionMasks.projectile}});
    this.addListeners();
    this.body.plugin = this.body.plugin ?? {};
    this.body.plugin.gameObject = this;
  }




  private addListeners()
  {
    Colliders.onCollisionCallback("collisionStart", this.matter.engine, this.body, this.checkCollision.bind(this));
  }

  private checkCollision(collider: Body)
  {
    const gameObject = collider.plugin.gameObject as GameObject | undefined;
    if (!gameObject || gameObject.type !== GameObjectType.player)
      return ;
    if (this.checkAndApplyEffect(gameObject as Player))
      this.events.emit("destroy", this.id);
  }

  private checkAndApplyEffect(player: Player): boolean
  {
    switch(this.typePickup)
    {
      case EPickupType.heal:
        return player.heal(this.effect);
      case EPickupType.energy:
        return player.restoreEnergy(this.effect);
      case EPickupType.damage:
        return false; //TBD
      case EPickupType.speed:
        return false;
    }
  }

}
