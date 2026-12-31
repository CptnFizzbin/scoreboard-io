import { rotatingRole } from "./rotating-role.ts"

export const firstPlayer = rotatingRole({
  id: "firstPlayer",
  tag: "First Player",
  assignLabel: "Make First Player",
})
