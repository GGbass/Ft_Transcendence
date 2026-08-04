import { Body } from "matter-js";
import { IPlayerStats } from "../../game_user/player/PlayerClient";
import { Constructors, Hitbox } from "../utility/Constructors";
import { MoverSimple } from "./Mover";
import { MatterData } from "../../game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { GameObject, GameObjectType } from "./GameObject";
import { IFile } from "@/game_server/network/MatchManager";
import { IAnimationModes, IFrameData } from "@/game_user/player/Animator";

export interface PlayerConfig
{
  label: string,
  data: IFile,
  atlas: IFile,
  image: IFile,
  frames: IFrameData[],
  animModes: IAnimationModes,
  hitbox: Hitbox,
  stats?: IPlayerStats
}

export class Player extends GameObject
{
  //events: EventEmitter;
  stats: IPlayerStats;
  body: Body;
  matter: MatterData;
  controller: MoverSimple; //playermover class

  constructor(id:number, matter: MatterData, config: PlayerConfig)
  {
    super(id, GameObjectType.player, config.label);
    this.stats = config.stats ?? Constructors.getPlaceholderStats();
    this.matter = matter;
    //this.events = new EventEmitter;
    this.body = Constructors.constructBodyWithFeet(config.hitbox);
    this.body.plugin.gameObject = this;
    this.controller = new MoverSimple(this.body, this.stats, this.matter.engine);
  }

  applyInput(input: PlayerInput)
  {
    console.log("input recieved", input);
    if (input.x !== undefined)
      this.controller.movePlayer(input.x);
    if (input.jump)
      this.controller.jumpPlayer();
    if (input.action)
      this.controller.actionPlayer(input.action);
  }

  setListen()
  {

  }

  update()
  {
    this.controller.update();
  }

  destroy()
  {
    this.events.removeAllListeners();
  }
}
