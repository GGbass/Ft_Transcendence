import { Body } from "matter-js";
import { Constructors, Hitbox } from "../utility/Constructors";
import { MoverPlayer } from "../gameplay/MoverSimple";
import { MatterData } from "../../game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { GameObject, GameObjectType, IObjectState } from "../gameobjects/GameObject";
import { IFile } from "../utility/SharedConfig";
import { IAnimationModes, IFrameData } from "../animation/Animator";
import { AnimatorPlayer } from "../animation/AnimatorPlayer";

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
  airDamping: number
}

export interface IPlayerState extends IObjectState
{
  groundContacts: number,
  InputVelocity: number,
  isOnGround: boolean,
  isMoving: boolean,
  isReady: boolean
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
    this.state = {groundContacts: 0, InputVelocity: 0, isOnGround: false, isMoving: true, isReady: false, facing: true, hp: this.params.maxHP}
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
    if (input.x !== undefined)
      this.controller.movePlayer(input.x);
    if (input.jump)
      this.controller.jumpPlayer();
    if (input.action !== undefined)
      this.controller.actionPlayer(input.action);
  }

  update()
  {
    this.controller.update();
    this.animator.update();
  }

  destroy()
  {
    if (this.events)
      this.events.removeAllListeners();
  }
}
