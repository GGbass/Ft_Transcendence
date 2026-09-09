import Matter, { Bodies, Body, Composite } from "matter-js";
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
  data: IFile,
  hitbox: Hitbox,
  typePickup: EPickupType,
  effect: number
}

export class Pickup extends GameObject
{
  hitbox:     Hitbox;
  typePickup: EPickupType;
  effect:     number;
  body:       Body;
  sensor:     Body;
  events:     GameEvents;
  matter:     MatterData;
  gravity:    Matter.Vector;

  constructor(id: number, config: IPickupConfig, matter: MatterData, events: GameEvents)
  {
    super(id, GameObjectType.pickup, config.label);
    this.matter = matter;
    this.events = events;
    this.hitbox = config.hitbox;
    this.typePickup = config.typePickup;
    this.effect = config.effect;
    this.body = Bodies.rectangle(-100, -100, this.hitbox.width, this.hitbox.height,
      {...this.hitbox.options, collisionFilter: {category: CollisionTypes.pickup, mask: CollisionMasks.pickup}});
    this.gravity = {x: 0, y: matter.gravity * this.body.mass};
    this.sensor = Bodies.rectangle(-100, -100, this.hitbox.width, this.hitbox.height,
      {...this.hitbox.options, isSensor: true, collisionFilter: {category: CollisionTypes.attack, mask: CollisionMasks.attack}});
    Composite.add(this.matter.world, this.sensor);
    this.addListeners();
    this.body.plugin = this.body.plugin ?? {};
    this.body.plugin.gameObject = this;
  }

  spawn(position: Matter.Vector)
  {
    Body.setPosition(this.body, position);
  }

  jump(force: number)
  {
    const velY = -Math.random() * force;
    const velX = Math.random() * force;
    Body.setVelocity(this.body, {x: velX, y: velY});
  }

  update()
  {
    Body.applyForce(this.body, this.body.position, {x: 0, y: this.matter.gravity * this.body.mass});
    Body.setPosition(this.sensor, this.body.position);
  }

  private addListeners()
  {
    Colliders.onCollisionCallback("collisionStart", this.matter.engine, this.sensor, this.checkCollision.bind(this));
  }

  private checkCollision(collider: Body)
  {
    const body = collider.parent;
    const gameObject = body.plugin.gameObject as GameObject | undefined;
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

  destroy()
  {
    Composite.remove(this.matter.world, this.sensor);
    this.sprite = undefined;
  }

}
