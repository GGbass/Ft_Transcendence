import Matter, { Bodies, Body, Composite, Engine, Query } from "matter-js";
import * as Colliders from "../utility/Collision";
import { EPlayerActionTypes, IPlayerParams, IPlayerState, Player } from "../gameobjects/Player";
import { IsZero } from "../utility/Maths";
import { GameObject, GameObjectType } from "../gameobjects/GameObject";
import { CollisionMasks, CollisionTypes } from "../utility/Constructors";

export class MoverPlayer
{
  player: Player;
  body: Body;
  state: IPlayerState;
  params: IPlayerParams;
  meleeSensor: Body;
  engine: Engine;

  constructor(player: Player, engine: Engine)
  {
    this.player = player
    this.body = player.body;
    this.state = player.state;
    this.params = player.params;
    this.engine = engine; //should be done separately in the collision manager
    this.meleeSensor = Bodies.circle(-100, -100, 20, {isSensor: true, label: "attack", collisionFilter: {category: CollisionTypes.attack, mask: CollisionMasks.attack}}); //test
    Composite.add(this.engine.world, this.meleeSensor);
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
    if (this.state.isOnGround && this.state.action === EPlayerActionTypes.move)
      Body.setVelocity(this.body, {x: 0, y: -this.params.jumpForce});
  }

  actionPlayer(type: EPlayerActionTypes)
  {
    console.log("Action: ", type);
    switch (type)
    {
      case EPlayerActionTypes.melee:
        this.meleeAttack(this.params.meleeDamage);
    }
    this.state.action = EPlayerActionTypes.dead;
  }

  update()
  {
    if (this.state.action !== EPlayerActionTypes.move)
      return ;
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

  private meleeAttack(damage: number)
  {
    const pos = this.body.position;
    Body.setPosition(this.meleeSensor, {x: pos.x + this.state.facing * 45, y: pos.y});
    const collisions = Query.collides(this.meleeSensor, this.engine.world.bodies);
    collisions.forEach((collision: Matter.Collision) => {
      const otherBody = collision.bodyA === this.meleeSensor ? collision.bodyB : collision.bodyA;
      if (otherBody.parent === this.body)
        return ;
      const otherObject = otherBody.parent.plugin.gameObject as GameObject | undefined;
      if (!otherObject)
        return ;
      if (otherObject.type === GameObjectType.player)
        (otherObject as Player).beHit(damage, this.body.position, this.player.id);
    })
    Body.setPosition(this.meleeSensor, {x: -100, y: -100});
  }
}
