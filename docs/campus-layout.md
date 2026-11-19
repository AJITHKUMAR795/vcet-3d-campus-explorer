# VCET Campus Layout & Spatial Specifications

## 1. Geographical Identification
- **Institution:** Velalar College of Engineering and Technology (VCET)
- **Campus Coordinate Anchor:** `11.323300° N, 77.675100° E`
- **Location:** Thindal, Erode, Tamil Nadu 638012, India
- **Scale:** 1 pixel = 0.708 meters in calibrated satellite orthophoto.

---

## 2. Verified Campus Zones & Structures

### Zone 1: Main Academic & Administrative Center
- **VCET Square Block (`vcet-square-block`)**
  - **Position (local X, Y, Z):** `(0, 0, 0)` meters
  - **Footprint:** `68m` East-West × `74m` North-South
  - **Courtyard:** `28m` × `34m` inner open-air quadrangle
  - **Floors:** 4 (Ground + 3 Floors, Height = 14m)
  - **Wings:**
    - North: Principal Secretariat, Administrative Office, Autonomous Examination Cell.
    - West: CSE & IT Departments, Server Room, Rooftop Solar PV Generation Array.
    - East: ECE, EEE, Medical Electronics & BME.
    - South: AI & DS, AI & ML, Science & Humanities, Central Library.

### Zone 2: Management & Core Engineering
- **VCET L-Block (`vcet-l-block`)**
  - **Position:** `(68, 0, 92)` meters (Southeast of Square Block)
  - **Shape:** Distinct L-shape
  - **Main Wing (E-W):** `58m` × `16m`, Height = 14m (4 floors)
  - **South Extension:** `16m` × `36m`, Height = 14m
  - **Facilities:** MBA Lecture Theaters, MCA Computer Centers, Civil Engineering Labs, Mechanical Classrooms, RO Water Plant.

### Zone 3: Dining & Student Refreshment
- **VCET Canteen & Food Court (`vcet-canteen`)**
  - **Position:** `(45, 0, 118)` meters (South of L-Block)
  - **Footprint:** `46m` × `22m`, Height = 5.5m
  - **Structure:** Lightweight pitched metal roof dining hall with student and faculty wings, juice counter, kitchen.

### Zone 4: Laboratories & Fabrication
- **Mechanical & Civil Workshops (`vcet-workshops`)**
  - **Position:** `(-4, 0, -62)` meters (North of Square Block)
  - **Footprint:** Twin parallel industrial sheds `44m` × `38m`, Height = 7m
  - **Structure:** Barrel/vaulted arched roofing with north-light ventilation. Houses Lathes, Shapers, Foundry, Hydraulic test benches, IC Engines.

### Zone 5: Events & Sports
- **Auditorium & Seminar Complex (`vcet-auditorium`)**
  - **Position:** `(64, 0, 40)` meters
  - **Footprint:** `48m` × `26m`, Height = 9m
  - **Capacity:** 1,200-seat hall, motorized stage, VIP green rooms, acoustics.
- **Outdoor Sports Courts (`vcet-sports-courts`)**
  - **Position:** `(68, 0, 5)` meters
  - **Footprint:** `32m` × `22m` synthetic outdoor basketball and badminton courts with floodlights.
- **Sports Ground & Athletic Field (`vcet-sports-ground`)**
  - **Position:** `(-85, 0, -20)` meters
  - **Dimensions:** `110m` × `75m` with 200m running track, football pitch, cricket grounds.

### Zone 6: Student Residential Zone
- **VCET Girls Hostel (`vcet-girls-hostel`)**
  - **Position:** `(12, 0, -145)` meters (North Campus sector)
  - **Footprint:** `54m` × `58m` quadrangle with `22m` × `26m` inner courtyard
  - **Attached Mess Wing:** `26m` × `16m` on east side
  - **Capacity:** ~420 residents, resident warden, solar water heaters, study rooms.
  - **Road Connection:** Connected via the central north campus spine road passing workshops.

### Zone 7: Campus Ingress & Transit
- **Main Entrance & Security Gate (`vcet-main-gate`)**
  - **Position:** `(40, 0, 165)` meters (South entrance from Maruthi Nagar)
  - **Features:** Ceremonial archway, security post, automated boom barriers.
- **Vehicle Parking (`vcet-parking`)**
  - **Position:** `(-10, 0, 135)` meters
  - **Features:** Cantilever shaded bays for faculty cars, 300+ two-wheelers, college buses.

---

## 3. Neighboring Institutions (Exclusion Policy)
- **Vellalar College for Women:** East of VCET (`X = 175m, Z = -40m`), rendered as simplified context.
- **VET Institute of Arts & Science:** West of Sports Ground (`X = -180m, Z = -35m`), rendered as simplified context.
- **Bharathi Vidya Bhavan School:** North of Girls Hostel (`X = 60m, Z = -225m`), rendered as simplified context.
