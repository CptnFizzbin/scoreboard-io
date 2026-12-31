import type { AnyGameDefinition } from "@/engine/schema/game-definition.types.ts"

import { scorecard } from "./definitions/scorecard.ts"
import { wingspan } from "./definitions/wingspan.ts"
import { wizard } from "./definitions/wizard.ts"

export const games: AnyGameDefinition[] = [wizard, wingspan, scorecard]
