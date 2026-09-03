# Local PMTiles Basemap

Place the production Protomaps vector archive here as:

`tiles/indonesia.pmtiles`

The archive itself is intentionally not included in this repository because regional PMTiles files can be large. This deployment uses Planetiler's `OpenMapTilesProfile`, so the frontend style must target OpenMapTiles source layers such as `water`, `landcover`, `transportation`, `boundary`, and `place`.

Serve the project over HTTP with byte-range request support. Same-origin hosting is recommended for reliable, untainted canvas export. If the archive is hosted on another origin, update `PMTILES_ARCHIVE_URL` in `app.js` and configure that server for CORS and byte ranges.