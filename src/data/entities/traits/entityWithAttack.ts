/** An Entity that deals damage when it attacks, such as a Weapon. */
export type EntityWithAttack = {
  dmg: string
  dmgType?: "physical" | "stun" | "custom"
  ap?: number
}
