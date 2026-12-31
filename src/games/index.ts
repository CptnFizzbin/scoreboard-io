import { scorecard } from "./definitions/scorecard.ts"
import { wingspan } from "./definitions/wingspan.ts"
import { wizard } from "./definitions/wizard.ts"
import type { AnyGameDefinition } from "./game-definition.types.ts"

export const games: AnyGameDefinition[] = [wizard, wingspan, scorecard]
