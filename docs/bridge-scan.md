# Pont des Arts: textured 3D asset integration

The bridge route supports an independently licensed GLB/glTF environment. It does not claim that the development mesh is a survey or a photographic scan.

## Asset acquisition

- Sketchfab artist Poliko: https://sketchfab.com/Poliko (two Pont des Arts VR tests; download and commercial rights not established). Obtain explicit permission for interactive commercial web deployment and redistribution of the browser-delivered mesh and textures before use.
- IGN LiDAR HD: https://www.data.gouv.fr/datasets/nuages-de-points-lidar-hd (Licence Ouverte 2.0). LiDAR is a starting point for survey geometry, not an already textured bridge asset. Supplement with separately licensed close-range photography and model thin rails, underside and occluded surfaces from measurements.
- Avoid copying tiles or 3D meshes from Google Earth or a competitor. Google Map Tiles API is a separate licensed streaming service, not an exportable asset.

## Asset contract

Export a single GLB with embedded textures and PBR materials. Orient in metres, Y-up; bridge deck walking surface y=0, centreline x=0, longitudinal axis Z; endpoints z=-77.5 and +77.5; inner rail surfaces approximately x=±5.15. Verify orientation and exact offsets against survey geometry; adjust anchors and navigation bounds in the route if the source differs. Include both riverbanks, real bridge deck, rails, arches, and background architecture as appropriate. The negative X side currently represents the premium zone; validate Eiffel Tower direction in the final calibrated scene.

Store the asset in an approved public asset location with CORS enabled if hosted on a separate origin. Set these public build variables on the **preview** deployment only until testing is complete:

- NEXT_PUBLIC_BRIDGE_SCAN_URL=/models/pont-des-arts.glb (or a licensed asset CDN URL)
- NEXT_PUBLIC_BRIDGE_SCAN_CREDIT=creator, source and license text
- NEXT_PUBLIC_BRIDGE_SCAN_SOURCE=https://... (source/attribution page)

The scene then replaces the procedural bridge, river, city, tower and lamps; actual purchase-backed lock objects, decorative elements, product selection, and navigation remain separate. Unconfigured builds explicitly show a development model, not a photorealistic scan.

## Acceptance checks before production

- Inspect both entrances, all spans, deck, rail geometry, the Institut and Louvre sightlines, plus close-up textures. Ensure no duplicate geometry or baked-in fictional locks.
- Calibrate lock anchors to rails and sky balloons to the real model; lock coordinates are currently deterministic from IDs, not surveyed positions.
- Test walking and guided tour collision bounds on the calibrated asset. Test search, private story handling, all four skins and checkout selection on desktop/mobile.
- Media playback and paid unlock authorization must be tested independently; no raw private media URLs should be exposed in the bridge inventory endpoint.
- Optimize textures, triangle budgets and draw calls for phones; measure load time and FPS on actual devices.
- Confirm source license permits the intended browser delivery and that attribution remains visible.
- No production release until the licensed asset is obtained, integrated and visually validated.
