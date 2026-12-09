import Typography from "@mui/material/Typography"
import type { FC } from "react"

export const Footer: FC = () => {
  return (
    <footer>
      <Typography

        component="div"
        sx={{ fontSize: "8pt", opacity: 0.5 }}
      >
        ShadowSIN is an independent fan project and is not affiliated with,
        endorsed by, or connected to Catalyst Game Labs. Shadowrun and all
        related content are trademarks and/or copyrights of Catalyst Game Labs.
        All rights reserved.
      </Typography>
    </footer>
  )
}
