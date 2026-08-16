

export function IsZero(x: number, eps = 1e-9)
{
  return Math.abs(x) < eps;
}
