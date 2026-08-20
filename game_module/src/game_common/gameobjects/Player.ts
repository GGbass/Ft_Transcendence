import Matter, { Body } from "matter-js";
import { Constructors, Hitbox } from "../utility/Constructors";
import { MoverPlayer } from "../gameplay/MoverSimple";
import { MatterData } from "../../game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { GameObject, GameObjectType, IObjectState } from "../gameobjects/GameObject";
import { IFile } from "../utility/SharedConfig";
import { IAnimationModes, IFrameData } from "../animation/Animator";
import { AnimatorPlayer } from "../animation/AnimatorPlayer";
import { Normalize } from "../utility/Maths";
import { GameEvents } from "../gameplay/Simulation";
import { IAttackProfile } from "./PlayerActions";
import { GameObjectFactory } from "../gameplay/Factory";

export interface PlayerConfig
{
  label: string,
  data: IFile,
  atlas: IFile,
  image: IFile,
  frames: IFrameData[],
  animModes: IAnimationModes,
  hitbox: Hitbox,
  moves: IAttackProfile[],
  params: IPlayerParams
}

export interface IPlayerParams
{
  speedBase: number,
  jumpForce: number,
  maxHP: number,
  airDamping: number,
  meleeDamage: number,
  poise: number // between 0 and 1
}

export interface IPlayerState extends IObjectState
{
  groundContacts: number,
  InputVelocity: number,
  actionStep: number,
  actionEnd: number,
  action: EPlayerActionTypes,
  isOnGround: boolean,
  isReady: boolean,
  isInvulnerable: boolean
}

export enum EPlayerActionTypes
{
  melee,
  special,
  ranged,
  move,
  block,
  hit,
  dodge,
  dead
}

export class Player extends GameObject
{
  events: GameEvents;
  state: IPlayerState;
  params: IPlayerParams;
  body: Body;
  config: PlayerConfig;
  matter: MatterData;
  controller: MoverPlayer;
  animator: AnimatorPlayer;
  animModes: IAnimationModes;

  constructor(id:number, matter: MatterData, config: PlayerConfig, events: GameEvents, factory: GameObjectFactory)
  {
    super(id, GameObjectType.player, config.label);
    this.params = config.params;
    this.state = {groundContacts: 0, InputVelocity: 0, actionStep: 0, actionEnd: 1, isOnGround: false, action: EPlayerActionTypes.move, isReady: false, isInvulnerable: false, facing: 1, hp: this.params.maxHP}
    this.matter = matter;
    this.events = events;
    this.body = Constructors.constructBodyWithFeet(config.hitbox);
    this.body.plugin.gameObject = this;
    this.animModes = config.animModes;
    this.controller = new MoverPlayer(this, this.matter, factory);
    this.animator = new AnimatorPlayer(this, this.body, this.state);
  }

  applyInput(input: PlayerInput)
  {
    if (this.state.action === EPlayerActionTypes.dead)
      return ;
    if (input.x !== undefined)
      this.controller.movePlayer(input.x);
    if (input.jump)
      this.controller.jumpPlayer();
    if (input.action !== undefined)
      this.startAction(input.action);
  }

  update()
  {
    if (this.state.action < EPlayerActionTypes.move && this.animator.isLastTick())
      this.resolveAction(this.animator.getType());
    else if (this.state.action === EPlayerActionTypes.dead && this.animator.isLastTick())
      this.events.emit("dead", this.id);
    this.controller.update();
    this.animator.update();
  }


  private startAction(type: EPlayerActionTypes)
  {
    if (this.state.action < EPlayerActionTypes.move)
      return ;
    this.state.action = type;
    Body.setVelocity(this.body, {x: 0, y: this.body.velocity.y});
    switch (type)
    {
      case EPlayerActionTypes.melee:
        this.animator.playAnim('attack1');
        break ;
      case EPlayerActionTypes.ranged:
        this.animator.playAnim('attack2');
        break ;
      case EPlayerActionTypes.hit:
        this.animator.playAnim('hit');
        break ;
    }
  }

  private resolveAction(type: keyof IAnimationModes)
  {
    switch (type)
    {
      case "attack1":
        this.controller.actionPlayer(EPlayerActionTypes.melee);
        break ;
      case "hit":
        this.state.isInvulnerable = false;
    }
    this.state.action = EPlayerActionTypes.move;
  }

  beHit(damage: number, hitOrigin: Matter.Vector, id: number)
  {
    if (this.state.isInvulnerable)
      return ;
    this.state.hp -= damage;
    if (this.state.hp < 1)
    {
      this.die(id);
      return ;
    }
    this.state.action = EPlayerActionTypes.move;
    this.state.isInvulnerable = true;
    this.startAction(EPlayerActionTypes.hit);
    const pos = this.body.position;
    const push = damage * this.params.poise;
    const direction = Normalize(pos.x - hitOrigin.x);
    const velocity = {
      x: direction * push,
      y: -push
    }
    Body.setVelocity(this.body, velocity);
    this.state.facing = -direction;
  }

  die(id: number)
  {
    this.state.action = EPlayerActionTypes.dead;
    this.state.isInvulnerable = true;
    this.animator.playAnim('hit', true);
    Body.setVelocity(this.body, {x: 0, y:this.body.velocity.y});
    this.events.emit("frag", this.id, id);
  }

  reset()
  {
    this.state.action = EPlayerActionTypes.move;
    this.state.isInvulnerable = false;
    this.state.isReady = true;
    this.state.hp = this.params.maxHP;
  }

  destroy()
  {
    if (this.events)
      this.events.removeAllListeners();
  }
}
