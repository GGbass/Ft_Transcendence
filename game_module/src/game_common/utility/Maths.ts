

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
