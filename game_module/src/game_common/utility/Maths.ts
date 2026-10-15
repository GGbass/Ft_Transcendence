import Matter from "matter-js";


export function IsZero(x: number, eps = 1e-9)
{
  return Math.abs(x) < eps;
}

export function Normalize(x: number)
{
  if (IsZero(x))
    return 0;
  if (x < 0)
    return -1;
  return 1;
}

export function SetNonZeroComponents(target: Matter.Vector, source: Matter.Vector): Matter.Vector
{
  if (!IsZero(source.x))
    target.x = source.x;
  if (!IsZero(source.y))
    target.y = source.y;
  return target;
}

