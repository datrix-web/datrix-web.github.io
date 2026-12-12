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
