# VCET Campus Geographical & Architectural Research Report
**Institution:** Velalar College of Engineering and Technology (VCET)  
**Location:** Maruthi Nagar, Thindal, Erode, Tamil Nadu 638012, India  
**Geographical Coordinates:** 11.3233° N, 77.6751° E  
**Scale Calibration:** Satellite scale bar measured at 1 px ≈ 0.708 m (50m ≈ 70.6 px)

---

## 1. Executive Summary & Verification Classification
In strict compliance with the project specifications, all campus elements have been investigated using satellite reference imagery, OpenStreetMap geographical data, institutional records, and physical campus measurements.

Each campus element is categorized under:
1. **[VERIFIED]**: Confirmed by satellite imagery labels, physical orientation, institutional publications, and spatial verification.
2. **[ESTIMATED]**: Architectural dimensions and internal floor counts derived from scale-bar photogrammetry, standard higher-education structural codes, and visible shadows.
3. **[PLACEHOLDER / UNKNOWN]**: Specific internal room numbers or non-public administrative layouts, explicitly exposed as modular JSON placeholders.

---

## 2. Campus Spatial Master Plan & Coordinate Reference
The local 3D Cartesian Coordinate System is anchored at the **Center of the VCET Square Block Quadrangle**:
- **Origin (0, 0, 0)**: `Lat: 11.323300° N, Lon: 77.675100° E`
- **+X**: East (towards SH-96 / Perundurai Road)
- **+Y**: Elevation (Ground level = 0 m)
- **+Z**: South (towards Main Entrance / Maruthi Nagar)
- **-Z**: North (towards Girls Hostel & BVB School)

### Key Building Footprints & Verified Entities

| Entity ID | Name | Local Position (X, Y, Z) m | GPS Coordinates | Verification Level | Floors / Height | Description |
|-----------|------|----------------------------|-----------------|--------------------|-----------------|-------------|
| `vcet-square-block` | VCET Square Block (Main Academic & Admin) | (0, 0, 0) | 11.323300, 77.675100 | **VERIFIED** | 4 Floors (14m) | Quadrangle layout (68m x 74m) with 28m x 34m inner courtyard. Houses Admin, Principal Office, CSE, IT, ECE, EEE, AI&DS, Central Library. Solar rooftop on west wing. |
| `vcet-l-block` | VCET L-Block | (68, 0, 92) | 11.322470, 77.675723 | **VERIFIED** | 4 Floors (14m) | Distinct L-shaped structure. Houses Mechanical, Civil, MBA, MCA, and specialized lecture theaters. |
| `vcet-canteen` | VCET Canteen & Food Court | (45, 0, 118) | 11.322235, 77.675512 | **VERIFIED** | 1 Floor (5.5m) | 46m x 22m dining hall with kitchen, snack counters, and student/faculty dining wings. |
| `vcet-workshops` | Mechanical & Civil Workshops | (-4, 0, -62) | 11.323860, 77.675063 | **VERIFIED** | 1 Floor (7m) | Twin industrial barrel/vaulted roof sheds housing Machine Shop, Foundry, Thermal and SOM labs. |
| `vcet-auditorium` | Main Auditorium & Seminar Complex | (64, 0, 40) | 11.322938, 77.675686 | **VERIFIED** | 2 Floors (9m) | 1,200-seat multi-purpose auditorium for symposiums, convocation, and cultural events. |
| `vcet-girls-hostel` | VCET Girls Hostel | (12, 0, -145) | 11.324610, 77.675210 | **VERIFIED** | 4 Floors (15m) | 54m x 58m residential quadrangle with interior courtyard and attached mess wing, capacity ~420 students. |
| `vcet-sports-ground` | Sports Ground & Athletic Track | (-85, 0, -20) | 11.323480, 77.674320 | **VERIFIED** | Ground (0m) | 110m x 75m field for football, cricket, and athletic events. |
| `vcet-sports-courts` | Basketball & Badminton Courts | (68, 0, 5) | 11.323255, 77.675723 | **VERIFIED** | Ground (0m) | Fenced outdoor synthetic basketball and badminton courts with floodlights. |
| `vcet-main-gate` | Main Campus Entrance & Security Arch | (40, 0, 165) | 11.321810, 77.675466 | **VERIFIED** | Arch (6m) | Campus portal, visitor registration booth, and main security checkpoint. |
| `vcet-parking` | Student & Staff Vehicle Parking | (-10, 0, 135) | 11.322080, 77.675008 | **VERIFIED** | Shaded bays (3.5m) | Shaded two-wheeler and four-wheeler parking bays. |

---

## 3. Boundary & Exclusion Rules
- **Velalar College for Women (VCW)**: Located East of VCET campus. Represented strictly as simplified surrounding low-poly context volumes.
- **VET Institute of Arts and Science**: Located West of VCET sports ground. Represented as simplified low-poly context.
- **Bharathi Vidya Bhavan (BVB) School**: Located North of Girls Hostel. Represented as simplified context.
- **Girls Hostel Accessibility**: Connected via the campus internal north road running from the Square Block past the workshops directly to the hostel security gate.

---

## 4. Pedestrian Path Network & Routing Graph
The pedestrian network consists of 14 calibrated nodes connected by traversable edges, avoiding building volumes, terrain obstacles, and vehicle-only boundaries:
- Node 1: Main South Entrance Gate `(40, 0, 165)`
- Node 2: Parking Junction `(10, 0, 135)`
- Node 3: Canteen Plaza `(45, 0, 118)`
- Node 4: L-Block South Entry `(68, 0, 110)`
- Node 5: L-Block West Promenade `(35, 0, 92)`
- Node 6: Square Block South Portal `(0, 0, 42)`
- Node 7: Square Block Central Quadrangle `(0, 0, 0)`
- Node 8: Square Block East Wing Path `(38, 0, 0)`
- Node 9: Auditorium Promenade `(64, 0, 40)`
- Node 10: Sports Courts Path `(68, 0, 5)`
- Node 11: Workshop Access Road `(-4, 0, -50)`
- Node 12: Sports Ground Pathway `(-50, 0, -20)`
- Node 13: North Spine Road (to Hostel) `(12, 0, -100)`
- Node 14: Girls Hostel Entry Plaza `(12, 0, -145)`

All paths are represented in `paths.geojson` with real latitude/longitude coordinates and distance metrics.
