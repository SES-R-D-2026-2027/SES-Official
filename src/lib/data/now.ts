/** Build-time clock for upcoming/past event partitioning on the static export. */
export async function getNow(): Promise<number> {
  return Date.now();
}
