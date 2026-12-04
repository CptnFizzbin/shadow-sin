/**
 * A track of limited uses on an Item (e.g. a vehicle's nitrous boosts, doses in a vial of acid),
 * spent during play and refilled later.
 */
export interface ItemCharges {
  /** How many charges the Item holds when full. */
  max: number
  /** How many of those charges have been spent, from 0 up to `max`. */
  used: number
  /** What one charge is called on screen (e.g. "Boosts"); shown as "Charges" when absent. */
  label?: string
}
