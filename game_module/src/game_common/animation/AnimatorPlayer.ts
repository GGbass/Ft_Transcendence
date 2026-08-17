import { Body } from "matter-js";
import { EPlayerActionTypes, IPlayerState, Player } from "../gameobjects/Player";
import { Animator } from "./Animator";
import { IsZero } from "../utility/Maths";


export class AnimatorPlayer extends Animator
{
  body: Body;
  playerState: IPlayerState;

  constructor(player: Player, body: Body, playerState: IPlayerState)
  {
    super(player);
    this.body = body;
    this.playerState = playerState;
  }

  override update()
  {
    if (this.playerState.action !== EPlayerActionTypes.move)
    {
      this.step();
      return ;
    }
    const isDirty = this.updateMoveAnim();
    if (!isDirty)
      this.step();
  }

  private updateMoveAnim(): boolean
  {
    const velocity = this.body.velocity;
    if (!IsZero(velocity.y))
    {
      if (velocity.y < 0)
        return this.playAnim('jump', true);
      else
        return this.playAnim('fall', true);
    }
    else if (!IsZero(velocity.x))
      return this.playAnim('walk', true);
    return this.playAnim('idle', true);
  }

}
