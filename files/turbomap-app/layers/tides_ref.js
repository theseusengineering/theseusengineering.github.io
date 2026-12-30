// TurboMap tide constants. Generated 2026-12-15 by research script gen_ref.py; see audits/research-tides-closures.md.
// Not for navigation. Sources are listed per port.
window.TURBO_TIDES = {
 "version": "2026-12-15",
 "reference": {
  "id": "patonga",
  "name": "Patonga (Broken Bay)",
  "lat": -33.551,
  "lon": 151.275,
  "datum": "LAT (BOM chart datum for Patonga, NSW_TP020)",
  "z0_m": 0.942,
  "constituents": [
   {
    "name": "M2",
    "speed_deg_per_hr": 28.9841042,
    "amp_m": 0.5089,
    "phase_deg": 309.46
   },
   {
    "name": "K1",
    "speed_deg_per_hr": 15.0410686,
    "amp_m": 0.1475,
    "phase_deg": 328.38
   },
   {
    "name": "S2",
    "speed_deg_per_hr": 30.0,
    "amp_m": 0.1246,
    "phase_deg": 323.3
   },
   {
    "name": "N2",
    "speed_deg_per_hr": 28.4397295,
    "amp_m": 0.1135,
    "phase_deg": 301.5
   },
   {
    "name": "O1",
    "speed_deg_per_hr": 13.9430356,
    "amp_m": 0.094,
    "phase_deg": 301.13
   },
   {
    "name": "SA",
    "speed_deg_per_hr": 0.0410667,
    "amp_m": 0.0438,
    "phase_deg": 129.16
   },
   {
    "name": "P1",
    "speed_deg_per_hr": 14.9589314,
    "amp_m": 0.0435,
    "phase_deg": 324.79
   },
   {
    "name": "K2",
    "speed_deg_per_hr": 30.0821373,
    "amp_m": 0.0375,
    "phase_deg": 312.08
   },
   {
    "name": "Q1",
    "speed_deg_per_hr": 13.3986609,
    "amp_m": 0.0221,
    "phase_deg": 280.51
   },
   {
    "name": "NU2",
    "speed_deg_per_hr": 28.5125832,
    "amp_m": 0.0206,
    "phase_deg": 300.31
   },
   {
    "name": "2N2",
    "speed_deg_per_hr": 27.8953548,
    "amp_m": 0.0205,
    "phase_deg": 283.3
   },
   {
    "name": "SSA",
    "speed_deg_per_hr": 0.0821373,
    "amp_m": 0.0204,
    "phase_deg": 128.2
   },
   {
    "name": "MU2",
    "speed_deg_per_hr": 27.9682085,
    "amp_m": 0.0204,
    "phase_deg": 296.97
   },
   {
    "name": "L2",
    "speed_deg_per_hr": 29.5284789,
    "amp_m": 0.0147,
    "phase_deg": 308.27
   },
   {
    "name": "J1",
    "speed_deg_per_hr": 15.5854433,
    "amp_m": 0.0091,
    "phase_deg": 348.82
   },
   {
    "name": "T2",
    "speed_deg_per_hr": 29.9589333,
    "amp_m": 0.0076,
    "phase_deg": 347.2
   },
   {
    "name": "LDA2",
    "speed_deg_per_hr": 29.4556253,
    "amp_m": 0.0064,
    "phase_deg": 295.48
   },
   {
    "name": "EPS2",
    "speed_deg_per_hr": 27.4238338,
    "amp_m": 0.0057,
    "phase_deg": 281.48
   },
   {
    "name": "OO1",
    "speed_deg_per_hr": 16.1391017,
    "amp_m": 0.0057,
    "phase_deg": 18.3
   },
   {
    "name": "2Q1",
    "speed_deg_per_hr": 12.8542862,
    "amp_m": 0.0035,
    "phase_deg": 244.55
   },
   {
    "name": "M4",
    "speed_deg_per_hr": 57.9682085,
    "amp_m": 0.003,
    "phase_deg": 282.04
   },
   {
    "name": "MSF",
    "speed_deg_per_hr": 1.0158958,
    "amp_m": 0.003,
    "phase_deg": 98.01
   },
   {
    "name": "R2",
    "speed_deg_per_hr": 30.0410667,
    "amp_m": 0.0027,
    "phase_deg": 267.3
   },
   {
    "name": "M3",
    "speed_deg_per_hr": 43.4761564,
    "amp_m": 0.0024,
    "phase_deg": 257.04
   },
   {
    "name": "MM",
    "speed_deg_per_hr": 0.5443747,
    "amp_m": 0.0023,
    "phase_deg": 333.81
   },
   {
    "name": "MF",
    "speed_deg_per_hr": 1.098033,
    "amp_m": 0.002,
    "phase_deg": 159.06
   },
   {
    "name": "MS4",
    "speed_deg_per_hr": 58.9841042,
    "amp_m": 0.0015,
    "phase_deg": 327.7
   },
   {
    "name": "M6",
    "speed_deg_per_hr": 86.9523127,
    "amp_m": 0.0015,
    "phase_deg": 298.87
   }
  ],
  "source": "TICON-3 (Hart-Davis, Dettmering & Seitz 2022, PANGAEA, doi:10.1594/PANGAEA.951610, CC BY 4.0), least-squares harmonic analysis of GESLA-3 records; Patonga gauge -33.551,151.275 (source gesla.cmems), 1992-06-03 to 2020-01-08, 949,144 obs. Z0 = mean level above BOM Patonga chart datum, fitted to BOM 2027 tables (consistent with MHL3065: Patonga MSL 0.06 m AHD, LAT -0.88 m AHD => 0.94 m above LAT)."
 },
 "phase_convention": "phase_deg = Greenwich phase lag G in degrees relative to UTC (not local epoch g). h(t) = z0_m + sum f*amp_m*cos(V0+u + speed*t - G), with t in UTC and V0+u the Greenwich equilibrium argument plus nodal correction (Schureman). Heights in metres above port.datum.",
 "ports": [
  {
   "id": "patonga",
   "name": "Patonga (Broken Bay)",
   "lat": -33.551,
   "lon": 151.275,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Patonga, NSW_TP020)",
   "z0_m": 0.942,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5089,
     "phase_deg": 309.46
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1475,
     "phase_deg": 328.38
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1246,
     "phase_deg": 323.3
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1135,
     "phase_deg": 301.5
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.094,
     "phase_deg": 301.13
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0438,
     "phase_deg": 129.16
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0435,
     "phase_deg": 324.79
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0375,
     "phase_deg": 312.08
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0221,
     "phase_deg": 280.51
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0206,
     "phase_deg": 300.31
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0205,
     "phase_deg": 283.3
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0204,
     "phase_deg": 128.2
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0204,
     "phase_deg": 296.97
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0147,
     "phase_deg": 308.27
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0091,
     "phase_deg": 348.82
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0076,
     "phase_deg": 347.2
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0064,
     "phase_deg": 295.48
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0057,
     "phase_deg": 281.48
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0057,
     "phase_deg": 18.3
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0035,
     "phase_deg": 244.55
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.003,
     "phase_deg": 282.04
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.003,
     "phase_deg": 98.01
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0027,
     "phase_deg": 267.3
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0024,
     "phase_deg": 257.04
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.0023,
     "phase_deg": 333.81
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.002,
     "phase_deg": 159.06
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0015,
     "phase_deg": 327.7
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0015,
     "phase_deg": 298.87
    }
   ],
   "hw_dt_min": 0,
   "lw_dt_min": 0,
   "height_ratio": 1,
   "height_offset_m": 0,
   "covers": "Broken Bay: Patonga, Lion Island, Juno Point, Little Wobby, Hawkesbury mouth, Barrenjoey (west side)",
   "source": "TICON-3 (Hart-Davis, Dettmering & Seitz 2022, PANGAEA, doi:10.1594/PANGAEA.951610, CC BY 4.0), least-squares harmonic analysis of GESLA-3 records; Patonga gauge -33.551,151.275 (source gesla.cmems), 1992-06-03 to 2020-01-08, 949,144 obs. Z0 = mean level above BOM Patonga chart datum, fitted to BOM 2027 tables (consistent with MHL3065: Patonga MSL 0.06 m AHD, LAT -0.88 m AHD => 0.94 m above LAT)."
  },
  {
   "id": "fort_denison",
   "name": "Sydney (Fort Denison)",
   "lat": -33.8547,
   "lon": 151.2258,
   "kind": "harmonic",
   "datum": "BOM chart datum for Sydney (Fort Denison), NSW_TP007",
   "z0_m": 1.043,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5121,
     "phase_deg": 308.08
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.149,
     "phase_deg": 329.43
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1263,
     "phase_deg": 322.18
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1139,
     "phase_deg": 299.53
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0968,
     "phase_deg": 300.58
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0442,
     "phase_deg": 326.39
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0406,
     "phase_deg": 122.19
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0378,
     "phase_deg": 310.84
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0235,
     "phase_deg": 139.65
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0231,
     "phase_deg": 278.81
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0211,
     "phase_deg": 291.72
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0207,
     "phase_deg": 299.62
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0206,
     "phase_deg": 281.06
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0141,
     "phase_deg": 309.46
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0089,
     "phase_deg": 347.23
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0077,
     "phase_deg": 343.56
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0061,
     "phase_deg": 17.84
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0059,
     "phase_deg": 278.39
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0057,
     "phase_deg": 293.47
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0038,
     "phase_deg": 254.4
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0037,
     "phase_deg": 244.51
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0027,
     "phase_deg": 276.92
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0024,
     "phase_deg": 255.56
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0021,
     "phase_deg": 262.21
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0017,
     "phase_deg": 297.09
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0015,
     "phase_deg": 152.39
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0013,
     "phase_deg": 169.3
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0012,
     "phase_deg": 238.17
    }
   ],
   "hw_dt_min": -4.0,
   "lw_dt_min": -4.0,
   "height_ratio": 0.99,
   "height_offset_m": 0.1091,
   "selectable": false,
   "covers": "Sydney Harbour standard port (validation only; outside the map area)",
   "source": "TICON-3 (Hart-Davis, Dettmering & Seitz 2022, PANGAEA, doi:10.1594/PANGAEA.951610, CC BY 4.0), least-squares harmonic analysis of GESLA-3 records; Fort Denison gauge -33.855,151.226 (gesla.nhs), 1914-2019. Z0 fitted to BOM 2027 tables. Offsets vs Patonga from paired BOM 2027 events."
  },
  {
   "id": "sand_point",
   "name": "Sand Point (Pittwater)",
   "lat": -33.6,
   "lon": 151.3167,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Sand Point (Pittwater), NSW_TP032)",
   "z0_m": 0.853,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5681,
     "phase_deg": 308.19
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1558,
     "phase_deg": 325.05
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1248,
     "phase_deg": 319.49
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1102,
     "phase_deg": 291.46
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0923,
     "phase_deg": 301.06
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0416,
     "phase_deg": 323.78
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0351,
     "phase_deg": 306.76
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0248,
     "phase_deg": 356.02
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0208,
     "phase_deg": 269.47
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0183,
     "phase_deg": 278.48
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0174,
     "phase_deg": 342.72
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0147,
     "phase_deg": 229.91
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0096,
     "phase_deg": 345.43
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0085,
     "phase_deg": 345.79
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0074,
     "phase_deg": 234.5
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0071,
     "phase_deg": 294.08
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0069,
     "phase_deg": 187.05
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0063,
     "phase_deg": 280.07
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.006,
     "phase_deg": 14.91
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0037,
     "phase_deg": 241.16
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0031,
     "phase_deg": 265.89
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0017,
     "phase_deg": 171.22
    }
   ],
   "hw_dt_min": -6.0,
   "lw_dt_min": -5.0,
   "height_ratio": 1.0999,
   "height_offset_m": -0.1659,
   "covers": "Pittwater: Palm Beach, Careel Bay, Clareville, Church Point, Bayview, Newport, Scotland Is, Mackerel/Currawong/The Basin",
   "fit_check_vs_bom": {
    "holdout_dec2026": {
     "n": 120,
     "dt_mean": -0.3,
     "dt_rms": 4.4,
     "dt_max": 10.1,
     "dh_mean": 0.002,
     "dh_rms": 0.035,
     "dh_max": 0.078
    },
    "train_2027_subsample": {
     "n": 202,
     "dt_mean": -0.3,
     "dt_rms": 4.7,
     "dt_max": 13.9,
     "dh_mean": 0.0,
     "dh_rms": 0.036,
     "dh_max": 0.088
    }
   },
   "source": "Derived by least-squares fit (heights + zero slope at each turning point) to Bureau of Meteorology published high/low tide predictions for Sand Point (Pittwater) (BOM AAC NSW_TP032, ANTT port 60340, BOM note \"HYDRO 1968\"), Dec 2026-Dec 2027, https://www.bom.gov.au/australia/tides/ . Minor constituents (J1, OO1, 2Q1, T2, EPS2, LDA2, R2) inferred from Patonga TICON-3 ratios. Offsets vs Patonga: medians of paired BOM 2027 events (informational; engine uses the constituents)."
  },
  {
   "id": "cottage_point",
   "name": "Cottage Point (Ku-ring-gai Motor Yacht Club), Cowan Creek",
   "lat": -33.6167,
   "lon": 151.2,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Ku-Ring-Gai Y.C., NSW_TP033)",
   "z0_m": 0.93,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5385,
     "phase_deg": 311.24
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1522,
     "phase_deg": 329.09
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1447,
     "phase_deg": 303.03
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1309,
     "phase_deg": 321.43
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.1002,
     "phase_deg": 301.05
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0474,
     "phase_deg": 325.04
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0431,
     "phase_deg": 295.37
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0402,
     "phase_deg": 308.57
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0245,
     "phase_deg": 288.33
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0188,
     "phase_deg": 291.69
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.012,
     "phase_deg": 253.61
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0093,
     "phase_deg": 349.47
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0092,
     "phase_deg": 231.84
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0081,
     "phase_deg": 348.86
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0067,
     "phase_deg": 297.15
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.006,
     "phase_deg": 283.14
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0059,
     "phase_deg": 18.95
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0057,
     "phase_deg": 126.16
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0048,
     "phase_deg": 336.01
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0036,
     "phase_deg": 245.21
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0029,
     "phase_deg": 268.97
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0012,
     "phase_deg": 54.69
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0011,
     "phase_deg": 348.02
    }
   ],
   "hw_dt_min": 0.0,
   "lw_dt_min": 2.0,
   "height_ratio": 1.0635,
   "height_offset_m": -0.0631,
   "covers": "Cowan Creek: Cottage Point, Coal and Candle Ck/Akuna Bay, Smiths Ck; Bobbin Head ~6 km upstream (proxy, unverified)",
   "fit_check_vs_bom": {
    "holdout_dec2026": {
     "n": 120,
     "dt_mean": -0.2,
     "dt_rms": 3.9,
     "dt_max": 10.0,
     "dh_mean": -0.004,
     "dh_rms": 0.026,
     "dh_max": 0.054
    },
    "train_2027_subsample": {
     "n": 202,
     "dt_mean": -0.1,
     "dt_rms": 4.2,
     "dt_max": 12.2,
     "dh_mean": 0.0,
     "dh_rms": 0.025,
     "dh_max": 0.075
    }
   },
   "source": "Derived by least-squares fit (heights + zero slope at each turning point) to Bureau of Meteorology published high/low tide predictions for Ku-Ring-Gai Y.C. (BOM AAC NSW_TP033, ANTT port 60328, BOM note \"HYDRO 2001\"), Dec 2026-Dec 2027, https://www.bom.gov.au/australia/tides/ . Minor constituents (J1, OO1, 2Q1, T2, EPS2, LDA2, R2) inferred from Patonga TICON-3 ratios. Offsets vs Patonga: medians of paired BOM 2027 events (informational; engine uses the constituents)."
  },
  {
   "id": "dangar_island",
   "name": "Dangar Island (Hawkesbury River)",
   "lat": -33.5333,
   "lon": 151.2333,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Dangar Island, NSW_TP034)",
   "z0_m": 0.845,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5078,
     "phase_deg": 315.93
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.123,
     "phase_deg": 310.21
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1176,
     "phase_deg": 335.54
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1133,
     "phase_deg": 325.32
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0908,
     "phase_deg": 302.63
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0377,
     "phase_deg": 298.74
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0354,
     "phase_deg": 332.76
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0348,
     "phase_deg": 314.26
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0229,
     "phase_deg": 280.53
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0202,
     "phase_deg": 306.97
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.011,
     "phase_deg": 289.93
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0076,
     "phase_deg": 353.54
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0074,
     "phase_deg": 42.94
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0072,
     "phase_deg": 355.93
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0063,
     "phase_deg": 301.82
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0057,
     "phase_deg": 287.82
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0045,
     "phase_deg": 25.41
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0028,
     "phase_deg": 251.66
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0027,
     "phase_deg": 273.64
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0023,
     "phase_deg": 201.61
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0018,
     "phase_deg": 293.81
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0013,
     "phase_deg": 118.38
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0012,
     "phase_deg": 250.06
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0012,
     "phase_deg": 196.62
    }
   ],
   "hw_dt_min": 14.0,
   "lw_dt_min": 14.0,
   "height_ratio": 0.9736,
   "height_offset_m": -0.0666,
   "covers": "Lower Hawkesbury: Dangar Island, Brooklyn, Mooney Mooney, Little Wobby; mouth of Berowra Ck (proxy)",
   "fit_check_vs_bom": {
    "holdout_dec2026": {
     "n": 120,
     "dt_mean": -0.8,
     "dt_rms": 4.5,
     "dt_max": 15.3,
     "dh_mean": -0.001,
     "dh_rms": 0.016,
     "dh_max": 0.041
    },
    "train_2027_subsample": {
     "n": 202,
     "dt_mean": -0.3,
     "dt_rms": 5.2,
     "dt_max": 26.9,
     "dh_mean": 0.0,
     "dh_rms": 0.016,
     "dh_max": 0.046
    }
   },
   "source": "Derived by least-squares fit (heights + zero slope at each turning point) to Bureau of Meteorology published high/low tide predictions for Dangar Island (BOM AAC NSW_TP034, ANTT port 60327, BOM note \"HYDRO 2001\"), Dec 2026-Dec 2027, https://www.bom.gov.au/australia/tides/ . Minor constituents (J1, OO1, 2Q1, T2, EPS2, LDA2, R2) inferred from Patonga TICON-3 ratios. Offsets vs Patonga: medians of paired BOM 2027 events (informational; engine uses the constituents)."
  },
  {
   "id": "ettalong",
   "name": "Ettalong (Brisbane Water entrance)",
   "lat": -33.5167,
   "lon": 151.3333,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Ettalong, NSW_TP035)",
   "z0_m": 0.562,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.3665,
     "phase_deg": 323.76
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1176,
     "phase_deg": 347.34
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0821,
     "phase_deg": 323.74
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.0772,
     "phase_deg": 337.23
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.0739,
     "phase_deg": 314.76
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0564,
     "phase_deg": 129.26
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0325,
     "phase_deg": 343.66
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0307,
     "phase_deg": 165.1
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0251,
     "phase_deg": 329.37
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0175,
     "phase_deg": 239.26
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.016,
     "phase_deg": 298.51
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0138,
     "phase_deg": 319.05
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0126,
     "phase_deg": 290.36
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0105,
     "phase_deg": 316.55
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0102,
     "phase_deg": 328.33
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0101,
     "phase_deg": 268.77
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.009,
     "phase_deg": 248.47
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0072,
     "phase_deg": 7.79
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0063,
     "phase_deg": 87.06
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0055,
     "phase_deg": 1.6
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0046,
     "phase_deg": 309.89
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0045,
     "phase_deg": 37.27
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0041,
     "phase_deg": 295.88
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0028,
     "phase_deg": 263.52
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.002,
     "phase_deg": 281.71
    }
   ],
   "hw_dt_min": 20.0,
   "lw_dt_min": 38.0,
   "height_ratio": 0.7172,
   "height_offset_m": -0.1062,
   "covers": "Brisbane Water entrance channel: Ettalong, Booker Bay, Wagstaffe, Pretty Beach, Hardys Bay",
   "fit_check_vs_bom": {
    "holdout_dec2026": {
     "n": 120,
     "dt_mean": 0.4,
     "dt_rms": 7.1,
     "dt_max": 18.3,
     "dh_mean": 0.001,
     "dh_rms": 0.019,
     "dh_max": 0.057
    },
    "train_2027_subsample": {
     "n": 202,
     "dt_mean": -0.9,
     "dt_rms": 6.4,
     "dt_max": 17.1,
     "dh_mean": 0.0,
     "dh_rms": 0.02,
     "dh_max": 0.06
    }
   },
   "source": "Derived by least-squares fit (heights + zero slope at each turning point) to Bureau of Meteorology published high/low tide predictions for Ettalong (BOM AAC NSW_TP035, ANTT port 60325, BOM note \"PWD NSW 1998 - 1999\"), Dec 2026-Dec 2027, https://www.bom.gov.au/australia/tides/ . Minor constituents (J1, OO1, 2Q1, T2, EPS2, LDA2, R2) inferred from Patonga TICON-3 ratios. Offsets vs Patonga: medians of paired BOM 2027 events (informational; engine uses the constituents)."
  },
  {
   "id": "gosford",
   "name": "Gosford (Brisbane Water)",
   "lat": -33.4333,
   "lon": 151.35,
   "kind": "harmonic",
   "datum": "LAT (BOM chart datum for Gosford, NSW_TP036)",
   "z0_m": 0.374,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.28,
     "phase_deg": 13.56
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1023,
     "phase_deg": 21.3
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0691,
     "phase_deg": 355.53
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.0505,
     "phase_deg": 33.58
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.0483,
     "phase_deg": 5.03
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0244,
     "phase_deg": 27.75
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0181,
     "phase_deg": 351.44
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0173,
     "phase_deg": 27.34
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0132,
     "phase_deg": 349.84
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0128,
     "phase_deg": 314.3
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0112,
     "phase_deg": 359.92
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0096,
     "phase_deg": 342.89
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0082,
     "phase_deg": 90.9
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0075,
     "phase_deg": 15.55
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0069,
     "phase_deg": 303.38
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0063,
     "phase_deg": 41.75
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0057,
     "phase_deg": 69.22
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0047,
     "phase_deg": 213.45
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0042,
     "phase_deg": 51.31
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.004,
     "phase_deg": 71.23
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0035,
     "phase_deg": 359.6
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0031,
     "phase_deg": 345.59
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0024,
     "phase_deg": 297.48
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0015,
     "phase_deg": 331.41
    }
   ],
   "hw_dt_min": 123.0,
   "lw_dt_min": 145.0,
   "height_ratio": 0.5433,
   "height_offset_m": -0.1286,
   "covers": "Brisbane Water broadwater: Gosford, East Gosford, Saratoga, Davistown/Kincumber (proxy: Cockle Channel range ~20% smaller, MHL 2004)",
   "fit_check_vs_bom": {
    "holdout_dec2026": {
     "n": 120,
     "dt_mean": -0.4,
     "dt_rms": 7.5,
     "dt_max": 24.4,
     "dh_mean": -0.001,
     "dh_rms": 0.026,
     "dh_max": 0.091
    },
    "train_2027_subsample": {
     "n": 202,
     "dt_mean": -0.9,
     "dt_rms": 7.8,
     "dt_max": 21.6,
     "dh_mean": 0.0,
     "dh_rms": 0.023,
     "dh_max": 0.077
    }
   },
   "source": "Derived by least-squares fit (heights + zero slope at each turning point) to Bureau of Meteorology published high/low tide predictions for Gosford (BOM AAC NSW_TP036, ANTT port 60320, BOM note \"PWD NSW 1989 - 1990\"), Dec 2026-Dec 2027, https://www.bom.gov.au/australia/tides/ . Minor constituents (J1, OO1, 2Q1, T2, EPS2, LDA2, R2) inferred from Patonga TICON-3 ratios. Offsets vs Patonga: medians of paired BOM 2027 events (informational; engine uses the constituents)."
  },
  {
   "id": "spencer",
   "name": "Spencer (Hawkesbury River)",
   "lat": -33.45714,
   "lon": 151.14684,
   "kind": "harmonic",
   "datum": "AHD + 0.827 m (tied to BOM Patonga chart datum via MHL Patonga; approx. LAT, not an official chart datum)",
   "z0_m": 0.97,
   "z0_ahd_m": 0.143,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5606,
     "phase_deg": 337.54
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1446,
     "phase_deg": 345.08
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1299,
     "phase_deg": 355.31
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1233,
     "phase_deg": 329.41
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0936,
     "phase_deg": 317.02
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0425,
     "phase_deg": 78.37
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0424,
     "phase_deg": 341.64
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0402,
     "phase_deg": 347.38
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0298,
     "phase_deg": 151.95
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.024,
     "phase_deg": 308.04
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0225,
     "phase_deg": 324.5
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0202,
     "phase_deg": 299.97
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0172,
     "phase_deg": 355.04
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0165,
     "phase_deg": 313.74
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0142,
     "phase_deg": 358.11
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0134,
     "phase_deg": 228.21
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0122,
     "phase_deg": 306.73
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0085,
     "phase_deg": 22.03
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0068,
     "phase_deg": 94.48
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0062,
     "phase_deg": 36.99
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0055,
     "phase_deg": 15.31
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.0049,
     "phase_deg": 358.94
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0037,
     "phase_deg": 17.45
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0037,
     "phase_deg": 245.03
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0033,
     "phase_deg": 264.49
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0031,
     "phase_deg": 254.93
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0018,
     "phase_deg": 216.88
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0013,
     "phase_deg": 157.1
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0013,
     "phase_deg": 160.04
    },
    {
     "name": "S4",
     "speed_deg_per_hr": 60.0,
     "amp_m": 0.0012,
     "phase_deg": 170.44
    }
   ],
   "covers": "Spencer, Mt White/Mooney Ck mouth reach; Berowra Ck upper reaches not covered",
   "analysis": {
    "readings": 36465,
    "start": "2025-11-30T14:00:00Z",
    "end": "2026-12-15T10:00:00Z",
    "residual_sd_m": 0.03
   },
   "source": "Derived by least-squares harmonic analysis of Manly Hydraulics Laboratory (NSW DCCEEW) observed 15-min water levels, station 212431 Spencer, 2025-11-30 to 2026-12-15 (36465 readings), MHL public API https://api.manly.hydraulics.works (sensor 98907042). Non-tidal signal removed with a 25 h moving average of residuals before the final fit. Offsets vs Patonga computed from the two harmonic models, Jan-Mar 2027 (informational).",
   "hw_dt_min": 61,
   "lw_dt_min": 63,
   "height_ratio": 1.095,
   "height_offset_m": -0.034
  },
  {
   "id": "gunderman",
   "name": "Gunderman (Hawkesbury River)",
   "lat": -33.44085,
   "lon": 151.05757,
   "kind": "harmonic",
   "datum": "AHD + 0.827 m (tied to BOM Patonga chart datum via MHL Patonga; approx. LAT, not an official chart datum)",
   "z0_m": 1.022,
   "z0_ahd_m": 0.194,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5908,
     "phase_deg": 352.33
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1427,
     "phase_deg": 352.95
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1348,
     "phase_deg": 9.15
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1279,
     "phase_deg": 342.52
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.092,
     "phase_deg": 324.79
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0447,
     "phase_deg": 355.64
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0394,
     "phase_deg": 356.64
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0314,
     "phase_deg": 67.0
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0289,
     "phase_deg": 122.43
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0249,
     "phase_deg": 325.0
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0207,
     "phase_deg": 345.15
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0195,
     "phase_deg": 308.43
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0181,
     "phase_deg": 336.75
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0154,
     "phase_deg": 327.22
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.014,
     "phase_deg": 358.03
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.013,
     "phase_deg": 40.09
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0123,
     "phase_deg": 234.54
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0119,
     "phase_deg": 66.2
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.009,
     "phase_deg": 18.9
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.008,
     "phase_deg": 31.93
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0061,
     "phase_deg": 44.6
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0052,
     "phase_deg": 24.08
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0047,
     "phase_deg": 258.98
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0044,
     "phase_deg": 69.51
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0039,
     "phase_deg": 51.41
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0031,
     "phase_deg": 257.51
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.0029,
     "phase_deg": 128.46
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0023,
     "phase_deg": 228.78
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0021,
     "phase_deg": 132.17
    },
    {
     "name": "S4",
     "speed_deg_per_hr": 60.0,
     "amp_m": 0.0013,
     "phase_deg": 197.98
    }
   ],
   "covers": "Gunderman, Laughtondale reach",
   "analysis": {
    "readings": 36464,
    "start": "2025-11-30T14:00:00Z",
    "end": "2026-12-15T10:00:00Z",
    "residual_sd_m": 0.033
   },
   "source": "Derived by least-squares harmonic analysis of Manly Hydraulics Laboratory (NSW DCCEEW) observed 15-min water levels, station 212429 Gunderman, 2025-11-30 to 2026-12-15 (36464 readings), MHL public API https://api.manly.hydraulics.works (sensor 98901042). Non-tidal signal removed with a 25 h moving average of residuals before the final fit. Offsets vs Patonga computed from the two harmonic models, Jan-Mar 2027 (informational).",
   "hw_dt_min": 92,
   "lw_dt_min": 90,
   "height_ratio": 1.148,
   "height_offset_m": -0.041
  },
  {
   "id": "wisemans_ferry",
   "name": "Wisemans Ferry (Hawkesbury River)",
   "lat": -33.38189,
   "lon": 150.98926,
   "kind": "harmonic",
   "datum": "AHD + 0.827 m (tied to BOM Patonga chart datum via MHL Patonga; approx. LAT, not an official chart datum)",
   "z0_m": 1.143,
   "z0_ahd_m": 0.315,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.5766,
     "phase_deg": 4.2
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1624,
     "phase_deg": 3.61
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.1226,
     "phase_deg": 14.12
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.1213,
     "phase_deg": 354.48
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0923,
     "phase_deg": 126.56
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0868,
     "phase_deg": 330.36
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0859,
     "phase_deg": 118.21
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0466,
     "phase_deg": 7.57
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0332,
     "phase_deg": 54.02
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0239,
     "phase_deg": 337.74
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0224,
     "phase_deg": 359.74
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.0217,
     "phase_deg": 345.13
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0204,
     "phase_deg": 350.47
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0167,
     "phase_deg": 323.76
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0165,
     "phase_deg": 224.3
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0152,
     "phase_deg": 339.82
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0152,
     "phase_deg": 75.57
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0129,
     "phase_deg": 26.2
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.012,
     "phase_deg": 128.43
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0113,
     "phase_deg": 272.66
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0067,
     "phase_deg": 324.17
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0062,
     "phase_deg": 40.24
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0061,
     "phase_deg": 96.09
    },
    {
     "name": "S4",
     "speed_deg_per_hr": 60.0,
     "amp_m": 0.006,
     "phase_deg": 228.66
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0059,
     "phase_deg": 32.79
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0034,
     "phase_deg": 329.04
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0032,
     "phase_deg": 248.23
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0023,
     "phase_deg": 234.98
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0019,
     "phase_deg": 289.44
    }
   ],
   "covers": "Wisemans Ferry, Webbs Ck, Dharug NP river frontage",
   "analysis": {
    "readings": 36298,
    "start": "2025-11-30T14:00:00Z",
    "end": "2026-12-15T10:00:00Z",
    "residual_sd_m": 0.058
   },
   "source": "Derived by least-squares harmonic analysis of Manly Hydraulics Laboratory (NSW DCCEEW) observed 15-min water levels, station 212460 Wisemans Ferry Wharf, 2025-11-30 to 2026-12-15 (36298 readings), MHL public API https://api.manly.hydraulics.works (sensor 98911042). Non-tidal signal removed with a 25 h moving average of residuals before the final fit. Offsets vs Patonga computed from the two harmonic models, Jan-Mar 2027 (informational).",
   "hw_dt_min": 114,
   "lw_dt_min": 119,
   "height_ratio": 1.119,
   "height_offset_m": 0.061
  },
  {
   "id": "sackville",
   "name": "Sackville (Hawkesbury River)",
   "lat": -33.49333,
   "lon": 150.88164,
   "kind": "harmonic",
   "datum": "AHD + 0.827 m (tied to BOM Patonga chart datum via MHL Patonga; approx. LAT, not an official chart datum)",
   "z0_m": 1.216,
   "z0_ahd_m": 0.389,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.4058,
     "phase_deg": 52.1
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1052,
     "phase_deg": 40.47
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.0778,
     "phase_deg": 73.56
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.0771,
     "phase_deg": 44.64
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0739,
     "phase_deg": 15.0
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0593,
     "phase_deg": 56.13
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0545,
     "phase_deg": 27.77
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.0388,
     "phase_deg": 11.34
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0334,
     "phase_deg": 41.34
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.028,
     "phase_deg": 48.63
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.0274,
     "phase_deg": 62.53
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0249,
     "phase_deg": 202.5
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0203,
     "phase_deg": 43.93
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.018,
     "phase_deg": 22.47
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0167,
     "phase_deg": 45.36
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0165,
     "phase_deg": 274.15
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0151,
     "phase_deg": 134.82
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0147,
     "phase_deg": 2.01
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.0147,
     "phase_deg": 35.08
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.012,
     "phase_deg": 164.06
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.012,
     "phase_deg": 62.52
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0112,
     "phase_deg": 27.48
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.0056,
     "phase_deg": 111.74
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0046,
     "phase_deg": 94.42
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0045,
     "phase_deg": 30.62
    },
    {
     "name": "EPS2",
     "speed_deg_per_hr": 27.4238338,
     "amp_m": 0.0042,
     "phase_deg": 155.02
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0041,
     "phase_deg": 315.27
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0038,
     "phase_deg": 76.34
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0028,
     "phase_deg": 302.52
    }
   ],
   "covers": "Sackville, Lower Portland (proxy), Ebenezer (proxy)",
   "analysis": {
    "readings": 36347,
    "start": "2025-11-30T14:00:00Z",
    "end": "2026-12-15T10:15:00Z",
    "residual_sd_m": 0.043
   },
   "source": "Derived by least-squares harmonic analysis of Manly Hydraulics Laboratory (NSW DCCEEW) observed 15-min water levels, station 212406 Sackville, 2025-11-30 to 2026-12-15 (36347 readings), MHL public API https://api.manly.hydraulics.works (sensor 98905042). Non-tidal signal removed with a 25 h moving average of residuals before the final fit. Offsets vs Patonga computed from the two harmonic models, Jan-Mar 2027 (informational).",
   "hw_dt_min": 207,
   "lw_dt_min": 235,
   "height_ratio": 0.806,
   "height_offset_m": 0.515
  },
  {
   "id": "koolewong",
   "name": "Koolewong / Woy Woy (Brisbane Water)",
   "lat": -33.47616,
   "lon": 151.32423,
   "kind": "harmonic",
   "datum": "AHD + 0.827 m (tied to BOM Patonga chart datum via MHL Patonga; approx. LAT, not an official chart datum)",
   "z0_m": 0.994,
   "z0_ahd_m": 0.167,
   "constituents": [
    {
     "name": "M2",
     "speed_deg_per_hr": 28.9841042,
     "amp_m": 0.2537,
     "phase_deg": 14.7
    },
    {
     "name": "K1",
     "speed_deg_per_hr": 15.0410686,
     "amp_m": 0.1012,
     "phase_deg": 22.02
    },
    {
     "name": "O1",
     "speed_deg_per_hr": 13.9430356,
     "amp_m": 0.0735,
     "phase_deg": 356.47
    },
    {
     "name": "N2",
     "speed_deg_per_hr": 28.4397295,
     "amp_m": 0.0491,
     "phase_deg": 9.63
    },
    {
     "name": "S2",
     "speed_deg_per_hr": 30.0,
     "amp_m": 0.0487,
     "phase_deg": 36.69
    },
    {
     "name": "SSA",
     "speed_deg_per_hr": 0.0821373,
     "amp_m": 0.0326,
     "phase_deg": 130.53
    },
    {
     "name": "P1",
     "speed_deg_per_hr": 14.9589314,
     "amp_m": 0.0274,
     "phase_deg": 29.47
    },
    {
     "name": "MM",
     "speed_deg_per_hr": 0.5443747,
     "amp_m": 0.0209,
     "phase_deg": 18.68
    },
    {
     "name": "SA",
     "speed_deg_per_hr": 0.0410667,
     "amp_m": 0.0202,
     "phase_deg": 95.99
    },
    {
     "name": "MSF",
     "speed_deg_per_hr": 1.0158958,
     "amp_m": 0.0178,
     "phase_deg": 33.06
    },
    {
     "name": "M4",
     "speed_deg_per_hr": 57.9682085,
     "amp_m": 0.0172,
     "phase_deg": 330.96
    },
    {
     "name": "K2",
     "speed_deg_per_hr": 30.0821373,
     "amp_m": 0.016,
     "phase_deg": 30.11
    },
    {
     "name": "Q1",
     "speed_deg_per_hr": 13.3986609,
     "amp_m": 0.0151,
     "phase_deg": 347.03
    },
    {
     "name": "MF",
     "speed_deg_per_hr": 1.098033,
     "amp_m": 0.0139,
     "phase_deg": 241.89
    },
    {
     "name": "L2",
     "speed_deg_per_hr": 29.5284789,
     "amp_m": 0.0129,
     "phase_deg": 358.09
    },
    {
     "name": "NU2",
     "speed_deg_per_hr": 28.5125832,
     "amp_m": 0.0122,
     "phase_deg": 2.75
    },
    {
     "name": "2N2",
     "speed_deg_per_hr": 27.8953548,
     "amp_m": 0.0114,
     "phase_deg": 339.49
    },
    {
     "name": "MU2",
     "speed_deg_per_hr": 27.9682085,
     "amp_m": 0.0088,
     "phase_deg": 123.58
    },
    {
     "name": "LDA2",
     "speed_deg_per_hr": 29.4556253,
     "amp_m": 0.008,
     "phase_deg": 359.89
    },
    {
     "name": "M6",
     "speed_deg_per_hr": 86.9523127,
     "amp_m": 0.0072,
     "phase_deg": 46.64
    },
    {
     "name": "MS4",
     "speed_deg_per_hr": 58.9841042,
     "amp_m": 0.007,
     "phase_deg": 348.93
    },
    {
     "name": "MN4",
     "speed_deg_per_hr": 57.4238338,
     "amp_m": 0.0064,
     "phase_deg": 319.13
    },
    {
     "name": "J1",
     "speed_deg_per_hr": 15.5854433,
     "amp_m": 0.006,
     "phase_deg": 87.81
    },
    {
     "name": "M3",
     "speed_deg_per_hr": 43.4761564,
     "amp_m": 0.0046,
     "phase_deg": 329.41
    },
    {
     "name": "OO1",
     "speed_deg_per_hr": 16.1391017,
     "amp_m": 0.0041,
     "phase_deg": 85.43
    },
    {
     "name": "T2",
     "speed_deg_per_hr": 29.9589333,
     "amp_m": 0.0026,
     "phase_deg": 50.95
    },
    {
     "name": "2Q1",
     "speed_deg_per_hr": 12.8542862,
     "amp_m": 0.0023,
     "phase_deg": 297.13
    },
    {
     "name": "R2",
     "speed_deg_per_hr": 30.0410667,
     "amp_m": 0.0022,
     "phase_deg": 300.07
    }
   ],
   "covers": "Woy Woy, Koolewong, Woy Woy Inlet, Tascott, Point Clare",
   "analysis": {
    "readings": 36456,
    "start": "2025-11-30T14:00:00Z",
    "end": "2026-12-15T10:15:00Z",
    "residual_sd_m": 0.022
   },
   "source": "Derived by least-squares harmonic analysis of Manly Hydraulics Laboratory (NSW DCCEEW) observed 15-min water levels, station 2124301 Koolewong 2 (b), 2025-11-30 to 2026-12-15 (36456 readings), MHL public API https://api.manly.hydraulics.works (sensor 128160042). Non-tidal signal removed with a 25 h moving average of residuals before the final fit. Offsets vs Patonga computed from the two harmonic models, Jan-Mar 2027 (informational).",
   "hw_dt_min": 125,
   "lw_dt_min": 148,
   "height_ratio": 0.514,
   "height_offset_m": 0.511
  }
 ],
 "method": "Harmonic prediction at every port (31 standard constituents max), with Schureman nodal factors f,u recomputed daily and Doodson equilibrium arguments. Reference port Patonga uses TICON-3 constants; BOM secondary ports use constants fitted to BOM published high/low tables; Hawkesbury upstream and Woy Woy use constants analysed from 12 months of MHL observations. Ports without their own constituents (none at present) would be predicted from the reference with hw_dt_min, lw_dt_min, height_ratio, height_offset_m.",
 "notes": "Astronomical tide only: wind, pressure, swell and river floods can shift levels by 0.1-0.3 m (more upstream after rain) and times by 10-20 min. Not for navigation."
};
