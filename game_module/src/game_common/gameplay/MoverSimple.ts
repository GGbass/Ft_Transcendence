import Matter, { Body } from "matter-js";
import * as Colliders from "../utility/Collision";
import { EPlayerActionTypes, IPlayerParams, IPlayerState, Player } from "../gameobjects/Player";
import { IsZero } from "../utility/Maths";
import { MatterData } from "@/game_server/utils/WorldConstructor";
import { PlayerAttacks } from "../gameobjects/PlayerActions";
import { GameObjectFactory } from "./Factory";
import { MovingPlatform } from "../gameobjects/Platform";
import { GameObjectType } from "../gameobjects/GameObject";

interface IActionCosts
{
  attack: number,
  second: number,
  special: number,
  dash: number
}

export class MoverPlayer
{
  player: Player;
  body: Body;
  contact?: MovingPlatform;
  state: IPlayerState;
  params: IPlayerParams;
  matter: MatterData;
  costs: IActionCosts;
  attack: PlayerAttacks;

  constructor(player: Player, matter: MatterData, factory: GameObjectFactory)
  {
    this.player = player
    this.body = player.body;
    this.state = player.state;
    this.params = player.params;
    this.matter = matter; //should be done separately in the collision manager
    const moves = player.config.moves;
    this.costs = {
      attack: moves[0].cost,
      second: moves[2].cost,
      special: moves[1].cost,
      dash: moves[3].cost
    }
    this.attack = new PlayerAttacks(player, matter, factory);
    this.setListeners();
  }

  private setListeners()
  {
    const feet = this.body.parts.filter((body: Body) => body.label === 'feet');
    if (feet.length !== 1)
      return ;
    Colliders.onCollisionCallback('collisionStart', this.matter.engine, feet[0], this.feetHit.bind(this));
    Colliders.onCollisionCallback('collisionEnd', this.matter.engine, feet[0], this.feetEndContact.bind(this));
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

  actionPlayer(type: EPlayerActionTypes): boolean
  {
    //something about endurance here
    if (type === EPlayerActionTypes.secondary)
      type = this.player.config.moves[2].type; // probably can be done more elegantly
    switch (type)
    {
      case EPlayerActionTypes.melee:
        if (this.state.action === EPlayerActionTypes.melee
          || !this.payActionCost(this.costs.attack))
          return false;
        this.setState(EPlayerActionTypes.melee);
        return true;
      case EPlayerActionTypes.ranged:
      case EPlayerActionTypes.block:
        if (this.state.action === EPlayerActionTypes.block
          || this.state.action === EPlayerActionTypes.ranged
          || !this.payActionCost(this.costs.second))
          return false;
        this.setState(type);
        return true;
      case EPlayerActionTypes.special:
        if (this.state.charges !== 0 || !this.payActionCost(this.costs.special))
          return false;
        this.state.isInvulnerable = true; //maybe too op, needs playtests
        this.setState(EPlayerActionTypes.special);
        return true;
      case EPlayerActionTypes.dodge:
        if (!this.payActionCost(this.costs.dash))
          return false;
        this.dodge();
        return true;
      case EPlayerActionTypes.dead:
      case EPlayerActionTypes.hit:
        this.state.isInvulnerable = true;
        this.setState(type);
        return true;
      default:
        return false;
    }
  }

  update()
  {
    // console.log("player state", this.state.action, this.state.actionEnd, this.matter.tick);
    if (this.state.action === EPlayerActionTypes.dead)
    {
      if (this.state.actionStep > this.state.actionEnd)
        this.state.actionStep = this.state.actionEnd;
      return ;
    }
    if (this.state.actionStep >= this.state.actionEnd)
      this.refresh();
    switch(this.state.action)
    {
      case EPlayerActionTypes.move:
        this.move();
        break ;
      case EPlayerActionTypes.melee:
      case EPlayerActionTypes.special:
      case EPlayerActionTypes.ranged:
        this.attack.strike(this.state.action, this.state.actionStep);
        break ;
    }
  }

  destroy()
  {
    this.attack.destroy();

  }

  private payActionCost(cost: number): boolean
  {
    if (this.state.energy < cost)
      return false;
    this.state.energy -= cost;
    this.state.cooldown = this.params.cooldown;
    return true;
  }

  private move()
  {
    if (this.state.isOnGround)
      this.state.lastHit = 0;
    let velocity = this.body.velocity;
    //sees if the player is standing on a platform
    let velocityAdded = {x: 0, y: 0};
    if (this.contact)
      velocityAdded = this.contact.state.velocity;
    if (IsZero(velocity.y))
      velocity.y = velocityAdded.y;
    if (this.state.isOnGround && this.state.InputVelocity === 0)
    {
      Body.setVelocity(this.body, {x: velocityAdded.x, y: velocity.y});
      return ;
    }
    let targetVelocity = this.state.InputVelocity * this.params.speedBase;
    if (!this.state.isOnGround)
      targetVelocity *= this.params.airDamping;
    else
      targetVelocity += velocityAdded.x;
    Body.setVelocity(this.body, {x: targetVelocity, y: velocity.y});
    if (this.state.InputVelocity !== 0)
      this.state.facing = this.state.InputVelocity;
  }

  private refresh()
  {
    if (this.state.action === EPlayerActionTypes.special)
      this.state.charges = this.params.charges;
    this.state.action = EPlayerActionTypes.move;
    this.state.actionStep = 0;
    this.state.actionEnd = 1000000;
    this.state.isInvulnerable = false;
    this.player.isSoundPlayed = false;
  }
  private dodge()
  {
    this.setState(EPlayerActionTypes.dodge);
    let target = this.state.facing * this.params.speedBase * 2;
    Body.setVelocity(this.body, {x: target, y: this.body.velocity.y});
    this.state.isInvulnerable = true;
  }

  private feetHit(body: Body)
  {
    //save who is in contact with, as a set
    if (body.label === 'ground')
    {
      this.state.groundContacts++;
      this.state.isOnGround = true;
      if (body.plugin.gameObject && body.plugin.gameObject.type === GameObjectType.movingObstacle)
        this.registerPlatform(body);
    }
  }

  private feetEndContact(body: Body)
  {
    if (body.label === 'ground')
    {
      this.state.groundContacts--;
      if (body.plugin.gameObject && body.plugin.gameObject.type === GameObjectType.movingObstacle)
        this.unregisterPlatform(body);
      if (this.state.groundContacts < 1)
      {
        this.state.isOnGround = false;
        this.state.groundContacts = 0;
      }
    }
  }

  private registerPlatform(body: Body)
  {
    const platform = body.plugin.gameObject as MovingPlatform;
    if (body.plugin.gameObject.type === GameObjectType.movingObstacle)
      this.contact = platform;
  }

  private unregisterPlatform(body: Body)
  {
    if (body.plugin.gameObject.type === GameObjectType.movingObstacle)
      this.contact = undefined;
  }

  private setState(type: EPlayerActionTypes)
  {
    this.state.action = type;
    this.state.actionStep = 0;
    this.state.actionEnd = this.player.config.durations[type];
    Body.setVelocity(this.body, {x: 0, y: this.body.velocity.y});
  }

}
