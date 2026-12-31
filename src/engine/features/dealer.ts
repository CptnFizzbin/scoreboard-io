import { rotatingRole } from "./rotating-role.ts"

export const dealer = rotatingRole({
  id: "dealer",
  tag: "Dealer",
  assignLabel: "Make Dealer",
})
