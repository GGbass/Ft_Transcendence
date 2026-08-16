import { Body, Engine } from "matter-js";
import * as Colliders from "../utility/Collision";
import { IPlayerParams, IPlayerState, Player } from "../gameobjects/Player";
import { IsZero } from "../utility/Maths";

export class MoverPlayer
{
  state: IPlayerState;
  params: IPlayerParams;
  body: Body;
  engine: Engine;

  constructor(player: Player, engine: Engine)
  {
    this.body = player.body;
    this.state = player.state;
    this.params = player.params;
    this.engine = engine; //should be done separately in the collision manager
    this.setListeners();
  }

  private setListeners()
  {
    const feet = this.body.parts.filter((body: Body) => body.label === 'feet');
    if (feet.length !== 1)
      return ;
    Colliders.onCollisionCallback('collisionStart', this.engine, feet[0], this.feetHit.bind(this));
    Colliders.onCollisionCallback('collisionEnd', this.engine, feet[0], this.feetEndContact.bind(this));
  }

  movePlayer (velocityFactor: number)
  {
    this.state.InputVelocity = velocityFactor;
  }

  jumpPlayer()
  {
    if (this.state.isOnGround)
      Body.setVelocity(this.body, {x: 0, y: -this.params.jumpForce});
  }

  actionPlayer(type: number)
  {
    console.log("Action: ", type);
  }

  update()
  {
    const velocity = this.body.velocity;
    if (this.state.InputVelocity === 0 && this.state.isOnGround)
    {
      Body.setVelocity(this.body, {x: 0, y: velocity.y});
      return ;
    }
    let targetVelocity = this.state.InputVelocity * this.params.speedBase;
    if (!this.state.isOnGround)
      targetVelocity *= this.params.airDamping;
    Body.setVelocity(this.body, {x: targetVelocity, y: velocity.y});
    if (!IsZero(velocity.x))
      this.state.facing = velocity.x > 0;
  }

  private feetHit(body: Body)
  {
    //save who is in contact with, as a set
    if (body.label === 'ground')
    {
      this.state.groundContacts++;
      this.state.isOnGround = true;
    }
  }

  private feetEndContact(body: Body)
  {
    if (body.label === 'ground')
    {
      this.state.groundContacts--;
      if (this.state.groundContacts <= 0)
      {
        this.state.isOnGround = false;
        this.state.groundContacts = 0;
      }
    }
  }
}
