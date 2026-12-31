import { SvgIcon } from "@mui/material"
import { forwardRef } from "react"

import type { FontAwesomeIconData } from "./font-awesome-icon-data.tsx"

interface FontAwesomeSvgIconProps {
  icon: FontAwesomeIconData
}

export const FontAwesomeSvgIcon = forwardRef<
  SVGSVGElement,
  FontAwesomeSvgIconProps
>((props, ref) => {
  const { icon } = props

  const {
    icon: [width, height, , , svgPathData],
  } = icon

  return (
    <SvgIcon ref={ref} viewBox={`0 0 ${width} ${height}`}>
      {typeof svgPathData === "string"
        ? (
            <path d={svgPathData} />
          )
        : (
            svgPathData.map((d: string, i: number) => (
              // Path order is fixed, so the index is a stable key
              <path key={i} style={{ opacity: i === 0 ? 0.4 : 1 }} d={d} />
            ))
          )}
    </SvgIcon>
  )
})
