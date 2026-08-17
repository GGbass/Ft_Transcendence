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

export interface PlayerConfig
{
  label: string,
  data: IFile,
  atlas: IFile,
  image: IFile,
  frames: IFrameData[],
  animModes: IAnimationModes,
  hitbox: Hitbox,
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
  action: EPlayerActionTypes,
  isOnGround: boolean,
  isReady: boolean,
  isInvulnerable: boolean
}

export enum EPlayerActionTypes
{
  melee,
  ranged,
  hit,
  move,
  dead
}

export class Player extends GameObject
{
  //events: EventEmitter;
  state: IPlayerState;
  params: IPlayerParams;
  body: Body;
  matter: MatterData;
  controller: MoverPlayer;
  animator: AnimatorPlayer;
  animModes: IAnimationModes;

  constructor(id:number, matter: MatterData, config: PlayerConfig)
  {
    super(id, GameObjectType.player, config.label);
    this.params = config.params;
    this.state = {groundContacts: 0, InputVelocity: 0, isOnGround: false, action: EPlayerActionTypes.move, isReady: false, isInvulnerable: false, facing: 1, hp: this.params.maxHP}
    this.matter = matter;
    //this.events = new EventEmitter;
    this.body = Constructors.constructBodyWithFeet(config.hitbox);
    this.body.plugin.gameObject = this;
    this.animModes = config.animModes;
    this.controller = new MoverPlayer(this, this.matter.engine);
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
        console.log("attack start", this.matter.tick);
        this.animator.playAnim('attack1');
        break ;
      case EPlayerActionTypes.ranged:
        this.animator.playAnim('attack2');
        break ;
      case EPlayerActionTypes.hit:
        console.log("playing hit", this.id);
        this.animator.playAnim('hit');
        break ;
    }
  }

  private resolveAction(type: keyof IAnimationModes)
  {
    switch (type)
    {
      case "attack1":
        console.log("attack end", this.matter.tick);
        this.controller.actionPlayer(EPlayerActionTypes.melee);
        break ;
      case "hit":
        console.log("resolving hit", this.state.action);
        this.state.isInvulnerable = false;
    }
    this.state.action = EPlayerActionTypes.move;
  }

  beHit(damage: number, hitOrigin: Matter.Vector)
  {
    if (this.state.isInvulnerable)
      return ;
    this.state.hp -= damage;
    if (this.state.hp < 1)
    {
      this.die();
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

  die()
  {
    this.state.action = EPlayerActionTypes.dead;
    this.state.isInvulnerable = true;
    this.animator.playAnim('dead', true);
    Body.setVelocity(this.body, {x: 0, y:this.body.velocity.y});
    console.log('dead', this.id);
  }

  destroy()
  {
    if (this.events)
      this.events.removeAllListeners();
  }
}
