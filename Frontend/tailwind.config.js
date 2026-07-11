export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      "colors": {
              "outline": "#83958c",
              "surface-tint": "#00e1ab",
              "surface-dim": "#051424",
              "primary-container": "#00ffc2",
              "secondary-fixed-dim": "#b4c5ff",
              "inverse-surface": "#d4e4fa",
              "on-secondary-fixed-variant": "#003ea8",
              "on-primary-fixed": "#002116",
              "on-secondary-fixed": "#00174b",
              "background": "#051424",
              "surface-container": "#122131",
              "on-surface": "#d4e4fa",
              "inverse-primary": "#006c50",
              "on-tertiary-container": "#57647e",
              "on-surface-variant": "#b9cbc1",
              "surface-variant": "#273647",
              "on-tertiary-fixed": "#0d1c32",
              "tertiary-fixed-dim": "#b9c7e4",
              "surface-bright": "#2c3a4c",
              "secondary": "#b4c5ff",
              "secondary-fixed": "#dbe1ff",
              "on-secondary": "#002a78",
              "tertiary-container": "#d4e2ff",
              "surface-container-low": "#0d1c2d",
              "tertiary": "#fffeff",
              "tertiary-fixed": "#d6e3ff",
              "surface-container-highest": "#273647",
              "primary": "#fbfffa",
              "error": "#ffb4ab",
              "on-background": "#d4e4fa",
              "on-primary-fixed-variant": "#00513c",
              "primary-fixed": "#36ffc4",
              "inverse-on-surface": "#233143",
              "outline-variant": "#3a4a43",
              "on-primary": "#003828",
              "surface-container-high": "#1c2b3c",
              "surface-container-lowest": "#010f1f",
              "on-error-container": "#ffdad6",
              "primary-fixed-dim": "#00e1ab",
              "on-secondary-container": "#f3f3ff",
              "on-error": "#690005",
              "on-primary-container": "#007255",
              "error-container": "#93000a",
              "secondary-container": "#0262ff",
              "surface": "#051424",
              "on-tertiary": "#233148",
              "on-tertiary-fixed-variant": "#39475f"
      },
      "borderRadius": {
              "DEFAULT": "0.25rem",
              "lg": "0.5rem",
              "xl": "0.75rem",
              "full": "9999px"
      },
      "spacing": {
              "margin-mobile": "16px",
              "gutter": "24px",
              "unit": "4px",
              "margin-desktop": "64px",
              "container-max": "1280px"
      },
      "fontFamily": {
              "headline-md": [
                      "Inter", "sans-serif"
              ],
              "label-md": [
                      "Inter", "sans-serif"
              ],
              "body-lg": [
                      "Inter", "sans-serif"
              ],
              "headline-lg": [
                      "Inter", "sans-serif"
              ],
              "body-md": [
                      "Inter", "sans-serif"
              ],
              "mono-sm": [
                      "JetBrains Mono", "monospace"
              ],
              "headline-xl": [
                      "Inter", "sans-serif"
              ]
      },
      "fontSize": {
              "headline-md": [
                      "24px",
                      {
                              "lineHeight": "1.3",
                              "letterSpacing": "-0.02em",
                              "fontWeight": "700"
                      }
              ],
              "label-md": [
                      "14px",
                      {
                              "lineHeight": "1.2",
                              "letterSpacing": "0.02em",
                              "fontWeight": "600"
                      }
              ],
              "body-lg": [
                      "18px",
                      {
                              "lineHeight": "1.6",
                              "letterSpacing": "-0.01em",
                              "fontWeight": "400"
                      }
              ],
              "headline-lg": [
                      "32px",
                      {
                              "lineHeight": "1.2",
                              "letterSpacing": "-0.03em",
                              "fontWeight": "700"
                      }
              ],
              "body-md": [
                      "16px",
                      {
                              "lineHeight": "1.6",
                              "letterSpacing": "-0.01em",
                              "fontWeight": "400"
                      }
              ],
              "mono-sm": [
                      "13px",
                      {
                              "lineHeight": "1.5",
                              "letterSpacing": "0em",
                              "fontWeight": "500"
                      }
              ],
              "headline-xl": [
                      "48px",
                      {
                              "lineHeight": "1.1",
                              "letterSpacing": "-0.04em",
                              "fontWeight": "800"
                      }
              ]
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries')
  ],
}
