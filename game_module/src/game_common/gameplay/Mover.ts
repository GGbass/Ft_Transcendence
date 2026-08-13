import { Body } from "matter-js";
import { IPlayerStats } from "../../game_user/player/PlayerClient";
import * as Colliders from "../utility/Collision";
import { Engine } from "matter-js";

export class MoverSimple
{
  stats: IPlayerStats;
  body: Body;
  engine: Engine;

  constructor(body: Body, stats: IPlayerStats, engine: Engine)
  {
    this.body = body;
    this.stats = stats;
    this.engine = engine;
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
    this.stats.InputVelocity = velocityFactor;
  }

  jumpPlayer()
  {
    if (this.stats.isOnGround)
      Body.setVelocity(this.body, {x: 0, y: -this.stats.jumpForce});
  }

  actionPlayer(type: number)
  {
    console.log("Action: ", type);
  }

  update()
  {
    // if (this.body.velocity.y < 0)
    //   this.body.isSensor = true;
    // else
    //   this.body.isSensor = false;
    if (this.stats.InputVelocity === 0 && this.stats.isOnGround)
    {
      Body.setVelocity(this.body, {x: 0, y: this.body.velocity.y});
      return ;
    }
    let targetVelocity = this.stats.InputVelocity * this.stats.speedCurrent;
    if (!this.stats.isOnGround)
      targetVelocity *= this.stats.airDamping;
    Body.setVelocity(this.body, {x: targetVelocity, y: this.body.velocity.y});
  }

  private feetHit(body: Body)
  {
    //save who is in contact with, as a set
    // Body.setVelocity(this.body, {x: this.stats.InputVelocity * this.stats.speedCurrent, y: this.body.velocity.y});
    if (body.label === 'ground')
    {
      this.stats.groundContacts++;
      this.stats.isOnGround = true;
    }
  }

  private feetEndContact(body: Body)
  {
    if (body.label === 'ground')
    {
      this.stats.groundContacts--;
      if (this.stats.groundContacts <= 0)
      {
        this.stats.isOnGround = false;
        this.stats.groundContacts = 0;
      }
    }
  }
}
