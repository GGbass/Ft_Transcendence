import Matter, { Bodies, Body, Query } from "matter-js";
import { CollisionMasks, CollisionTypes, Hitbox, ObjectConstructData } from "../utility/Constructors";
import { GameObject, GameObjectType } from "./GameObject";
import { IFile } from "../utility/SharedConfig";
import { Animator, IAnimationModes, IFrameData } from "../animation/Animator";
import { MatterData } from "@/game_server/utils/WorldConstructor";
import { Player } from "./Player";
import { GameEvents } from "../gameplay/Simulation";


export interface IProjectileData extends ObjectConstructData
{
  data: IFile,
  atlas: IFile,
  image: IFile,
  frames: IFrameData[],
  animModes: IAnimationModes,
  hitbox: Hitbox,
  speed: number
}

export class Projectile extends GameObject
{
  private matter: MatterData; //probably unnecessary, see checkHit()
  private animator: Animator;
  private animModes: IAnimationModes;
  private events: GameEvents;
  private body: Body;
  private speed: number;
  ownerId: number;
  damage: number;
  private hit: boolean;

  constructor(id: number, config: IProjectileData, matter: MatterData, events: GameEvents)
  {
    super(id, GameObjectType.projectile, config.label);
    this.matter = matter;
    this.events = events;
    this.animModes = config.animModes;
    this.speed = config.speed;
    this.ownerId = 0;
    this.damage = 0;
    this.hit = false;
    this.animator = new Animator(this);
    this.body = Bodies.rectangle(-100, -100, config.hitbox.width, config.hitbox.height, {isSensor: true, ...config.hitbox.options, collisionFilter:{category: CollisionTypes.projectile, mask: CollisionMasks.projectile}});
    this.body.plugin = this.body.plugin ?? {};
    this.body.plugin.gameObject = this;
  }

  fly(start: Matter.Vector, dir: number)
  {
    this.speed *= dir;
    this.state.facing = dir;
    this.animator.playAnim('idle');
    Body.setPosition(this.body, start);
    Body.setVelocity(this.body, {x: this.speed, y: 0});
  }

  update()
  {
    if (!this.hit)
      this.checkHit();
    this.animator.update();
    if (this.hit && this.animator.getType() === "dead" && this.animator.isLastTick())
    {
      console.log("emitting destroy to ", this.id, this.events);
      this.events.emit("destroy", this.id);
    }
  }

  //should be incorporated into the global collision event handler
  private checkHit()
  {
    const collisions = Query.collides(this.body, this.matter.world.bodies);
    collisions.forEach((collision: Matter.Collision) =>
    {
      if (this.hit)
        return ;
      const otherBody = collision.bodyA === this.body ? collision.bodyB : collision.bodyA;
      if (otherBody.parent === this.body)
        return ;
      if (otherBody.label === "ground")
        this.explode();
      const otherObject = otherBody.parent.plugin.gameObject as Player | undefined;
      if (!otherObject ||
        otherObject.type !== GameObjectType.player ||
        otherObject.state.isInvulnerable ||
        otherObject.id === this.ownerId)
        return ;
      otherObject.beHit(this.damage, this.body.position, this.ownerId);
      this.explode();
    })
  }

  private explode()
  {
    this.animator.playAnim("dead");
    this.hit = true;
    Body.setVelocity(this.body, {x: 0, y: 0});
  }

  destroy()
  {
    this.sprite = undefined;
  }

}
