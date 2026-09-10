import { Body, Engine, Events} from "matter-js";


//Calls of collision with given body
  export function onCollisionCallback(
    eventLabel: string,
    engine: Engine,
    body: Body,
    callback: (body: Body) => void)
  {
    Events.on(engine, eventLabel, (event: any) => {
      //debug
      for (const pair of event.pairs)
        {
          let other = pair.bodyA;
          if (other === body)
            other  = pair.bodyB;
          callback(other);
        }});
  }

  //should have a remove function or better yet a registry


