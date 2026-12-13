# ENG:Datrix — definition sourcing policy

Last updated: 2026-12-12. This file records which definition sources may be used in the product,
which are banned, and what a definition has to prove before it can ship. It exists so nobody has
to re-litigate a source that was already rejected.

## Accepted sources

| Source | Licence | What we take |
| --- | --- | --- |
| OpenGK `OpenGK-org/opengk-simk`, `XDF/Beta-20` and `XDF/Delta-27` | Apache-2.0 (repo LICENSE), community-authored XDFs | The XDF records only, filtered by the verification rule below. Attribution in the app card plus a per-calibration NOTICE file. |
| MIT / Apache-2.0 definition packs already in `defs/` (Mazda, B48/B58/N63/S58, MSS52) | MIT / Apache-2.0 | Records as shipped. Save stays locked unless byte order and axes are verified on a real read. |
| Our own definitions built from reads we are allowed to hold | ours | Anything that passes the verification rule below. |

Reference reads are never shipped or redistributed. They are used as test input only, and any VIN
in them is stripped before use.

## Banned sources (do not use, do not revisit)

| Source | Why |
| --- | --- |
| `XDF/Kefico/**` in the same OpenGK repo (68 XDFs: Accent, Atos, Carens, Cerato, Coupe, Elantra XD, Getz, Shuma, Spectra, Alpha/Epsilon/GA/GT engines) | **Banned permanently (decision 2026-12-12).** Their own headers say they were "Adapted from px5ns03d DAMOS/XDF by ChatGPT binary relocation analysis", i.e. derived from a proprietary Bosch DAMOS and re-relocated automatically, and they carry self-declared low-confidence addresses. The repository's Apache-2.0 LICENSE does not clear a DAMOS derivative. Not usable as shipped definitions, not usable as a base to build from. |
| `naamons/HyundaiN-TuningLib`, `PabloSoage/Denso-ECU-Toolkit` | GPL-3.0 data/code: would bind the product. |
| `sostisoft/ecu-definitions` | Per-file licences unstated. |
| `nyetwurk/me7-logger` generated definition corpus | Tool licensed, corpus provenance unclear. |
| `Pytrex/NissanDefinitions`, `mrphyslaw/NissanDefs`, `Snoman002/Engine-Tune-Repository-*` | No licence at all on the repository: we may read facts, we may not ship or adapt the files. |
| ApexECUVault definition content | Content ban. Stock metadata only. |
| Any paid, subscription or "request access" definition source | Nothing with a price is bought or reported. |
| Any source carrying owner VIN, PIN or immobilizer data | Excluded without exception. |

## Verification rule (every shipped record must pass all of it)

Checked on **two independent full reads of the same calibration**:

1. Both axes read as ordered numbers from the image (a single-cell axis is allowed; at least one
   axis must be ordered).
2. The record is not all-FF and not all-zero in either read.
3. For 16-bit records the byte order is decided by evidence (smoother order on both reads), never
   assumed. 16-bit records whose byte order is unconfirmed stay out and lock saving for the pack.
4. The definition attaches only to files whose whole-image fingerprint matches one of the tested
   reference reads, and never to a different calibration.

Records that fail stay out. The app states the count that passed, not the count the source had.

## What a new source has to show before it is added here

* A licence file in the repository (or an explicit licence statement from the author) that permits
  redistribution of the definition records.
* No derivation from a proprietary DAMOS, A2L or OEM tool file, and no "relocated by script"
  addresses without a real read backing them.
* A reference read we are allowed to hold, so the verification rule above can actually run.

## Why we do not build definitions by automated map detection (tested 2026-12-12)

Tried and measured, with the published definitions as ground truth and a held-out calibration
(built on ca663037 + ca663056, tested on ca663045):

| Method | Result |
| --- | --- |
| Axis breakpoints: constant-step runs | 5.5% of axes recovered |
| Axis breakpoints: near-constant step band | 18-28% |
| Axis breakpoints: strictly monotone run, length >= 6 | **83.9-85.3% recovered** (1830 runs per image) |
| Maps from smoothness only, every byte offset | 13.6% recall, 15.8% precision at top-100 per shape |
| Maps from two calibrations, exact offset match | 1.3% recall (layouts shift ~0x20 bytes between calibrations) |
| Maps from two calibrations, +-96 byte shift allowed | 77.6% recall but 1,174,634 candidates (precision 0.006%) |
| Ranking those candidates by smoothness | precision@100 = 0%, @300 = 0%, @1000 = 0% |
| One-shot logistic classifier (14 structural features, pool of local smoothness minima, trained on two calibrations, tested on the held-out third) | **precision@100 = 2.0%, precision@300 = 0.7%** |

Conclusion: axis breakpoints are recoverable, but map blocks are not separable from the smooth
calibration data that surrounds them with the signals tried so far. Building a definition from
scratch by automated detection is **not realistic at the moment**. What remains viable: manual
address work on a small number of high-value maps per calibration, or a definition source that is
licensed for redistribution (see the accepted-sources table above).

The 85 two-dimensional maps in the ca663045 definition set a ceiling of 85 for any detector on
that calibration; we already ship 75 records there.

## SIMK43 byte-order audit on four independent stock reads (13 Dec 2026)

Four OpenGK stock images (Apache-2.0, VIN/HMC zeroed, internal fixtures only):
ca662008 (LD-20), ca663037, ca663050, ca663057 (GK-20). All 524288 bytes, calibration ID at 0x10000.

Method: for every 16-bit map in a definition, read the same offset in all four images twice,
once as little-endian and once as big-endian, and compare the roughness (sum of |adjacent cell
differences|). The order that decodes the field smoothly is the file's order. A map counts as
confirmed only when no image contradicts it.

Result on the ca663037 definition (70 maps, 38 of them 16-bit): every 16-bit map is little-endian
consistent on all four images, none contradicts. Per-image vote over the same maps: 008 36 LE /
1 BE, 037 36 / 3, 050 35 / 1, 057 36 / 1 (the BE votes are the same few maps, dropped below).
Three tables were removed from the shipped subset because their order was not proven on all four:
IP_N_SP_ADD_CAT_AT (big-endian in all four images) and IP_FAC_TCO_ST_COR_WF_NEG_VO / _POS_VO
(8-cell rows, conflicting results). ca662007 (2 16-bit maps) passes the same test.

Rule that follows: a SIMK43 definition ships with save open only when every 16-bit map in it is
byte-order consistent on all four reference reads; a map that cannot be pinned is left out of the
definition rather than shipped with a guess.
