# VCET 3D Campus Explorer - Developer & Maintenance Guide

## 1. Quick Start Guide

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm or pnpm

### Running the Development Server
```bash
# Navigate to the project directory
cd C:\Users\ajith\.gemini\antigravity\scratch\VCET-3D-Campus-Explorer

# Start the Next.js development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production
```bash
npm run build
npm run start
```

---

## 2. Project Architecture

```
VCET-3D-Campus-Explorer/
├── docs/
│   ├── campus-research.md       # Satellite & GIS calibration report
│   ├── campus-layout.md         # Detailed building footprints & coordinates
│   ├── development-guide.md     # Engineering & maintenance documentation
│   └── generate_vcet_blender.py # Headless Blender procedural 3D model generator
├── src/
│   ├── app/
│   │   ├── layout.tsx           # HTML wrapper & metadata
│   │   ├── page.tsx             # Main interactive orchestrator
│   │   └── globals.css          # Tailwind CSS styling
│   ├── components/
│   │   ├── CampusScene/
│   │   │   ├── CampusCanvas.tsx        # React Three Fiber canvas viewport
│   │   │   ├── GroundAndRoads.tsx      # Terrain, asphalt roads, pedestrian paver paths
│   │   │   └── VegetationAndProps.tsx  # Trees, streetlights (with night glow), vehicles
│   │   ├── Building/
│   │   │   ├── BuildingMesh.tsx        # High-detail 3D building architectural models
│   │   │   └── SurroundingContext.tsx  # Contextual ghost volumes for VCW, VET, BVB
│   │   ├── CameraControls/
│   │   │   └── CameraController.tsx    # Smooth camera lerping, fly-to, OrbitControls
│   │   ├── SearchBar/
│   │   │   └── SearchBar.tsx           # Autocomplete campus search engine
│   │   ├── BuildingInfo/
│   │   │   └── BuildingDrawer.tsx      # Slide-over glassmorphic information panel
│   │   ├── Navigation/
│   │   │   ├── NavigationModal.tsx     # Route planning UI with step-by-step turns
│   │   │   └── RouteRenderer.tsx       # 3D glowing pulsating walking path ribbon
│   │   ├── OrientationTour/
│   │   │   └── TourOverlay.tsx         # 10-stop virtual orientation tour controller
│   │   ├── Lighting/
│   │   │   └── CampusLighting.tsx      # Day & Night dynamic sun/moon/fog lighting
│   │   └── UI/
│   │       ├── Navbar.tsx              # Institutional branding & quick actions
│   │       ├── FloatingControls.tsx    # Presets, Day/Night toggle, Tour CTA
│   │       └── AboutModal.tsx          # Accreditation & attribution modal
│   ├── data/
│   │   ├── campus.json          # Institutional constants & camera presets
│   │   ├── buildings.json       # Structured building directory & architectural specs
│   │   ├── facilities.json      # Search index for labs, departments & offices
│   │   ├── paths.geojson        # Calibrated pedestrian routing graph (EPSG:4326)
│   │   └── tour.json            # 10 guided orientation tour stops
│   ├── types/
│   │   └── campus.ts            # TypeScript interfaces & types
│   └── utils/
│       ├── geoUtils.ts          # Local (x,y,z) <-> GPS (lat,lon) conversions
│       └── pathfinding.ts       # A* graph pathfinder & turn-by-turn instruction engine
```

---

## 3. How to Update Campus Information

The application is architected with a decoupled data layer. You do **not** need to touch 3D shader code to add or modify campus information.

### Adding or Updating a Building
Open `src/data/buildings.json` and edit or append an entry:
```json
{
  "id": "vcet-new-block",
  "name": "New Innovation Block",
  "category": "Academic",
  "status": "VERIFIED",
  "position": [40, 0, -20],
  "dimensions": { "outerWidth": 40, "outerLength": 30, "height": 14, "floors": 4 },
  "gps": { "latitude": 11.323500, "longitude": 77.675400 },
  "description": "State of the art incubation and research block.",
  "departments": ["Robotics & Automation"],
  "facilities": ["Robotics Research Center"]
}
```

### Adding New Search Terms
Open `src/data/facilities.json` and add search keywords:
```json
{
  "id": "fac-robotics-lab",
  "name": "Robotics & Automation Lab",
  "category": "Laboratories",
  "buildingId": "vcet-new-block",
  "buildingName": "New Innovation Block",
  "floor": "Ground Floor",
  "keywords": ["robotics", "automation", "sensors", "ros", "drones"]
}
```

### Updating Pedestrian Paths for Navigation
Open `src/data/paths.geojson`:
- Add a new `Point` feature with `localX`, `localZ`, and real `coordinates: [lon, lat]`.
- Add connecting `LineString` features specifying `from`, `to`, and `lengthMeters`.
The A* pathfinding engine automatically parses and incorporates new nodes on load.

---

## 4. Deploying to Vercel & GitHub

1. Initialize a git repository and commit the code:
   ```bash
   git init
   git add .
   git commit -m "feat: complete VCET 3D Campus Explorer digital twin"
   ```
2. Push to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/VCET-3D-Campus-Explorer.git
   git branch -M main
   git push -u origin main
   ```
3. Deploy to Vercel:
   - Go to [vercel.com](https://vercel.com).
   - Click **Add New Project** and import the GitHub repository.
   - Vercel automatically detects Next.js.
   - Click **Deploy**. The site will be live on a public URL immediately.
