/* TurboMap's layer list, cut down for the portfolio by tools/build_turbomap_app.py */
window.TURBO_REGISTRY={
 "center": [
  -33.6065,
  151.244
 ],
 "zoom": 15,
 "bbox": [
  [
   -33.652,
   151.2
  ],
  [
   -33.566,
   151.302
  ]
 ],
 "openGroups": [
  "Trip planning",
  "Reference",
  "Water"
 ],
 "layers": [
  {
   "id": "relief",
   "group": "base",
   "name": "Shaded LiDAR heights",
   "kind": "tile",
   "on": true,
   "url": "layers/tiles/relief/{z}/{x}/{y}.webp",
   "minNativeZoom": 12,
   "maxNativeZoom": 16,
   "attribution": "Heights © State of New South Wales (Spatial Services), <a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a> · © <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap contributors</a>",
   "bounds": [
    [
     -33.652,
     151.2
    ],
    [
     -33.566,
     151.302
    ]
   ]
  },
  {
   "id": "falls_detected",
   "group": "Trip planning",
   "name": "Possible waterfalls (LiDAR)",
   "kind": "data",
   "list": true,
   "color": "#5aa7d6",
   "glyph": "falls",
   "on": true
  },
  {
   "id": "slope",
   "group": "Reference",
   "name": "Slope (find flat camp spots)",
   "kind": "tile",
   "overlay": true,
   "offline": true,
   "url": "layers/tiles/slope/{z}/{x}/{y}.png",
   "opacity": 0.7,
   "minNativeZoom": 12,
   "maxNativeZoom": 16,
   "bounds": [
    [
     -33.652,
     151.2
    ],
    [
     -33.566,
     151.302
    ]
   ],
   "attribution": "",
   "legend": [
    [
     "#2ea043",
     "Flat (≤8°)"
    ],
    [
     "#d6c940",
     "Gentle"
    ],
    [
     "#e88c28",
     "Rough"
    ],
    [
     "#c8281e",
     "Steep (>30°)"
    ],
    [
     "#46140f",
     "Cliff (>45°)"
    ]
   ],
   "on": true
  },
  {
   "id": "mga",
   "group": "Reference",
   "name": "Grid (MGA zone 56)",
   "kind": "grid",
   "on": false
  },
  {
   "id": "waterfalls",
   "group": "Water",
   "name": "Waterfalls",
   "kind": "data",
   "on": true,
   "list": true,
   "color": "#3f8fa3",
   "glyph": "falls"
  },
  {
   "id": "swimming",
   "group": "Water",
   "name": "Swimming spots and beaches",
   "kind": "data",
   "list": true,
   "tides": true,
   "color": "#2f7d74",
   "glyph": "swim",
   "on": false
  },
  {
   "id": "water",
   "group": "Water",
   "name": "Water sources (purify)",
   "kind": "data",
   "color": "#4a78a8",
   "glyph": "drop",
   "kinds": {
    "tap": {
     "color": "#4a78a8",
     "glyph": "tap",
     "label": "Tap or bubbler"
    },
    "spring": {
     "color": "#3d6f8f",
     "glyph": "drop",
     "label": "Spring"
    },
    "tank": {
     "color": "#5f7f9a",
     "glyph": "tank",
     "label": "Water tank"
    },
    "waterfall": {
     "color": "#3f8fa3",
     "glyph": "falls",
     "label": "Waterfall"
    }
   },
   "on": false
  },
  {
   "id": "streams",
   "group": "Water",
   "name": "Fresh creeks (non-tidal)",
   "kind": "data",
   "line": true,
   "lineColor": "#5aa7d6",
   "on": false
  },
  {
   "id": "trails",
   "group": "Trails",
   "name": "Walking tracks",
   "kind": "data",
   "on": true,
   "line": true
  },
  {
   "id": "launch_ramp",
   "group": "Places",
   "name": "Boat ramps",
   "kind": "data",
   "on": false,
   "list": true,
   "tides": true,
   "source": "launches",
   "filter": "ramp",
   "color": "#a5552a",
   "glyph": "ramp",
   "shape": "sq"
  },
  {
   "id": "launch_putin",
   "group": "Places",
   "name": "Canoe and kayak put-ins",
   "kind": "data",
   "on": false,
   "list": true,
   "tides": true,
   "source": "launches",
   "filter": "putin",
   "color": "#1f6a6a",
   "glyph": "kayak",
   "shape": "sq"
  },
  {
   "id": "launch_wharf",
   "group": "Places",
   "name": "Public wharves and jetties",
   "kind": "data",
   "on": false,
   "list": true,
   "tides": true,
   "source": "launches",
   "filter": "wharf",
   "color": "#5b4632",
   "glyph": "jetty",
   "shape": "sq"
  },
  {
   "id": "launch_pontoon",
   "group": "Places",
   "name": "Pontoons (low freeboard)",
   "kind": "data",
   "on": false,
   "list": true,
   "tides": true,
   "source": "launches",
   "filter": "pontoon",
   "color": "#56703c",
   "glyph": "pontoon",
   "shape": "sq"
  },
  {
   "id": "ferry",
   "group": "Places",
   "name": "Ferry wharves (not launch spots)",
   "kind": "data",
   "tides": true,
   "source": "launches",
   "filter": "ferry",
   "color": "#5d6470",
   "glyph": "ferry",
   "shape": "sq",
   "on": false
  },
  {
   "id": "viewpoints",
   "group": "Places",
   "name": "Lookouts",
   "kind": "data",
   "list": true,
   "color": "#c08a1e",
   "glyph": "binoc",
   "on": false
  },
  {
   "id": "camp_free",
   "group": "Places",
   "name": "Campsites: free",
   "kind": "data",
   "list": true,
   "source": "campsites",
   "filter": {
    "_fee": [
     "free",
     "unknown",
     null
    ]
   },
   "color": "#4f5f38",
   "glyph": "tent",
   "shape": "sq",
   "on": false
  },
  {
   "id": "camp_paid",
   "group": "Places",
   "name": "Campsites: paid",
   "kind": "data",
   "list": true,
   "source": "campsites",
   "filter": {
    "_fee": [
     "paid"
    ]
   },
   "color": "#8a4f1c",
   "glyph": "tent",
   "shape": "sq",
   "on": false
  }
 ]
};
