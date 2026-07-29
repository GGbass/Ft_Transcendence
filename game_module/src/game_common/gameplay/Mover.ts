import { Body } from "matter-js";
import { IPlayerStats } from "../../game_user/player/Player";
import * as Colliders from "../utility/Collision";
import { EventEmitter} from 'eventemitter3'
import { Engine } from "matter-js";

export class MoverSimple
{
  stats: IPlayerStats;
  body: Body;
  engine: Engine;
  events: EventEmitter;

  constructor(body: Body, stats: IPlayerStats, engine: Engine, events: EventEmitter)
  {
    this.body = body;
    this.stats = stats;
    this.engine = engine;
    this.events = events;
    this.setListeners();
  }

  private setListeners()
  {
    Colliders.onCollisionCallback('collisionStart', this.engine, this.body.parts[1], this.feetHit.bind(this));
    Colliders.onCollisionCallback('collisionEnd', this.engine, this.body.parts[1], this.feetEndContact.bind(this));
  }

  movePlayer (velocityFactor: number)
  {
    this.stats.InputVelocity = velocityFactor;
    console.log("new speed", this.stats.InputVelocity);
  }

  jumpPlayer()
  {
    if (this.stats.isOnGround)
      Body.applyForce(this.body, this.body.position, {x: 0, y: -this.stats.jumpForce});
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
    Body.setVelocity(this.body, {x: this.stats.InputVelocity * this.stats.speedCurrent, y: this.body.velocity.y});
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
