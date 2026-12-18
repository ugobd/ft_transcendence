export const jsonColumn =
{
  prepare: (value: unknown) =>
    value === null || value === undefined ? null : JSON.stringify(value),
  consume: (value: unknown) =>
    typeof value === 'string' ? JSON.parse(value) : value,
}