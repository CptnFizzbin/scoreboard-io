import type { AnyGameDefinition } from "@/engine/schema/game-definition.types.ts"

import { scorecard } from "./scorecard/scorecard.ts"
import { wingspan } from "./wingspan/wingspan.ts"
import { wizard } from "./wizard/wizard.ts"

export const games: AnyGameDefinition[] = [wizard, wingspan, scorecard]
