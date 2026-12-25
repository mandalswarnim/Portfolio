# UAV dashboard

`/uav` is a light-theme version of a thesis project on predictive maintenance.

| Route              | Shows                                   |
| ------------------ | --------------------------------------- |
| `/uav`             | Overview                                |
| `/uav/armory`      | Fleet list and 3D carousel              |
| `/uav/mission`     | Radar and live telemetry                |
| `/uav/diagnostics` | 3D twin, attention heatmap, maintenance |
| `/uav/lab`         | Model comparison                        |

- `app/uav/layout.tsx` adds the tab row and loads the data.
- `lib/uav/store.ts` is the Zustand store. `lib/uav/api.ts` reads the saved model output in `public/uav/data/`.
- **There is no model server, on purpose.** Telemetry is simulated in the browser. The mission charts stay empty until the visitor presses Deploy.
- Load three.js components with `dynamic(..., { ssr: false })` from client pages, so they stay out of other pages' bundles.
- `lib/uav/palette.ts` passes the shared colours to canvas, three.js and chart code. `components/uav/styles.ts` holds the shared panel classes.
- The figures quoted around the site come from `public/uav/data/results.json`: Transformer, 14.12 RMSE on C-MAPSS and 97.4% UAV fault accuracy.
