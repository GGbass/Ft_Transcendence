import Matter, { Bodies, Body, Query } from "matter-js";
import { CollisionMasks, CollisionTypes, Hitbox, MatterData, ObjectConstructData } from "../utility/Constructors";
import { GameObject, GameObjectType } from "./GameObject";
import { IFile } from "../utility/SharedConfig";
import { Animator, IAnimationModes, IFrameData } from "../animation/Animator";
import { Player } from "./Player";
import { GameEvents } from "../gameplay/Simulation";
import { ISoundProfile } from "@/game_user/player/AudioSystem";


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

export interface IProjectileParams
{
  owner?: number,
  damage: number,
  team: number
}

export class Projectile extends GameObject
{
  private matter: MatterData; //probably unnecessary, see checkHit()
  private animator: Animator;
  private animModes: IAnimationModes;
  private events: GameEvents;
  private body: Body;
  private speed: number;
  private hit: boolean;
  private soundPlayed: boolean;
  private config: IProjectileData;
  params: IProjectileParams;

  constructor(id: number, config: IProjectileData, matter: MatterData, events: GameEvents)
  {
    super(id, GameObjectType.projectile, config.label);
    this.matter = matter;
    this.events = events;
    this.config = config;
    this.animModes = config.animModes;
    this.speed = config.speed;
    this.params = {damage: 0, team: -1};
    this.hit = false;
    this.soundPlayed = false;
    this.animator = new Animator(this);
    this.body = Bodies.rectangle(-100, -100, config.hitbox.width, config.hitbox.height, {isSensor: true, ...config.hitbox.options, frictionAir:0, collisionFilter:{category: CollisionTypes.projectile, mask: CollisionMasks.projectile}});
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
    if (this.animator.getType() === "dead" && this.animator.isLastTick())
      this.events.emit("destroy", this.id);
  }

  setOwner(player: Player)
  {
    this.params.owner = player.id;
    this.params.damage = player.config.moves[2].damage;
    this.params.team = player.team;
  }

  getSound(): keyof ISoundProfile | undefined
  {
    console.log("getting proj", this.soundPlayed, this.hit);
    if (this.soundPlayed || !this.hit)
      return undefined;
    this.soundPlayed = true;
    return "hit";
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
        otherObject.team === this.params.team)
        return ;
      const ownerId = this.params.owner ?? 0
      const result = otherObject.beHit(this.params.damage, this.body.position, ownerId);
      if (result && ownerId !== 0)
        (this.matter.dynamics.get(ownerId) as Player).gainCharge(1);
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
