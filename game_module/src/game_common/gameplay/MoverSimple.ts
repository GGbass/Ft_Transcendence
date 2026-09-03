import { Body } from "matter-js";
import * as Colliders from "../utility/Collision";
import { EPlayerActionTypes, IPlayerParams, IPlayerState, Player } from "../gameobjects/Player";
import { IsZero } from "../utility/Maths";
import { MatterData } from "@/game_server/utils/WorldConstructor";
import { PlayerAttacks } from "../gameobjects/PlayerActions";
import { GameObjectFactory } from "./Factory";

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
        if (!this.payActionCost(this.costs.attack))
          return false;
        this.setState(EPlayerActionTypes.melee);
        return true;
      case EPlayerActionTypes.ranged:
      case EPlayerActionTypes.block:
        if (!this.payActionCost(this.costs.second))
          return false;
        this.setState(type);
        return true;
      case EPlayerActionTypes.special:
        if (!this.payActionCost(this.costs.special))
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
    const velocity = this.body.velocity;
    if (this.state.isOnGround && this.state.InputVelocity === 0)
    {
      Body.setVelocity(this.body, {x: 0, y: velocity.y});
      return ;
    }
    let targetVelocity = this.state.InputVelocity * this.params.speedBase;
    if (!this.state.isOnGround)
      targetVelocity *= this.params.airDamping;
    Body.setVelocity(this.body, {x: targetVelocity, y: velocity.y});
    if (!IsZero(velocity.x))
      this.state.facing = velocity.x > 0 ? 1: -1;
  }

  private refresh()
  {
    this.state.action = EPlayerActionTypes.move;
    this.state.actionStep = 0;
    this.state.actionEnd = 1000000;
    this.state.isInvulnerable = false;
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
    }
  }

  private feetEndContact(body: Body)
  {
    if (body.label === 'ground')
    {
      this.state.groundContacts--;
      if (this.state.groundContacts < 1)
      {
        this.state.isOnGround = false;
        this.state.groundContacts = 0;
      }
    }
  }

  private setState(type: EPlayerActionTypes)
  {
    this.state.action = type;
    this.state.actionStep = 0;
    this.state.actionEnd = this.player.config.durations[type];
    Body.setVelocity(this.body, {x: 0, y: this.body.velocity.y});
  }
  // private meleeAttack(damage: number)
  // {
  //   const pos = this.body.position;
  //   Body.setPosition(this.meleeSensor, {x: pos.x + this.state.facing * 45, y: pos.y});
  //   const collisions = Query.collides(this.meleeSensor, this.engine.world.bodies);
  //   collisions.forEach((collision: Matter.Collision) => {
  //     const otherBody = collision.bodyA === this.meleeSensor ? collision.bodyB : collision.bodyA;
  //     if (otherBody.parent === this.body)
  //       return ;
  //     const otherObject = otherBody.parent.plugin.gameObject as GameObject | undefined;
  //     if (!otherObject)
  //       return ;
  //     if (otherObject.type === GameObjectType.player)
  //       (otherObject as Player).beHit(damage, this.body.position, this.player.id);
  //   })
  //   Body.setPosition(this.meleeSensor, {x: -100, y: -100});
  // }
}
