ENG:Datrix includes modified subsets of OpenGK SIMK definitions (Apache License, Version 2.0)
for the calibrations below. Source: https://github.com/opengk-org/opengk-simk
Upstream revision: 1f3ea9119d777e8b5cf805fd8ad798e6ef2e5ccf (2026-08-29).
Upstream documentation credits: OpenGK contributors (chase206, dmg210, dante, kylem, kostas,
Chase Hammargren, Kostas Anestopoulos).
Licence text: LICENCES/APACHE-2.0-opengk-simk.txt (Apache-2.0).

- ca660066: XDF/Beta-20 upstream definition, 551 of 772 map records kept, 221 dropped (byte order not confirmed on the 2 reference reads of the same family).
- ca660079: XDF/Beta-20 upstream definition, 91 of 123 map records kept, 32 dropped (byte order not confirmed on the 2 reference reads of the same family).
- ca663032: XDF/Beta-20 upstream definition, 175 of 237 map records kept, 62 dropped (byte order not confirmed on the 7 reference reads of the same family).
- ca663050: XDF/Beta-20 upstream definition, 181 of 242 map records kept, 61 dropped (byte order not confirmed on the 7 reference reads of the same family).
- ca663057: XDF/Beta-20 upstream definition, 181 of 242 map records kept, 61 dropped (byte order not confirmed on the 7 reference reads of the same family).
- ca663058: XDF/Beta-20 upstream definition, 181 of 242 map records kept, 61 dropped (byte order not confirmed on the 7 reference reads of the same family).
- ca663065: XDF/Beta-20 upstream definition, 180 of 242 map records kept, 62 dropped (byte order not confirmed on the 7 reference reads of the same family).
- ca652048: XDF/Delta-27 upstream definition, 572 of 725 map records kept, 153 dropped (byte order not confirmed on the 4 reference reads of the same family).
- ca654019: XDF/Delta-27 upstream definition, 36 of 42 map records kept, 6 dropped (byte order not confirmed on the 4 reference reads of the same family).
- ca654021: XDF/Delta-27 upstream definition, 37 of 42 map records kept, 5 dropped (byte order not confirmed on the 4 reference reads of the same family).
- ca655022: XDF/Delta-27 upstream definition, 38 of 43 map records kept, 5 dropped (byte order not confirmed on the 4 reference reads of the same family).

Method for every kept record: the same offset is read little-endian and big-endian in every
reference stock read of the same family, and the order that decodes the field smoothly wins.
A record is dropped when any reference read prefers big-endian, or when the address falls
outside a read. No record is shipped with a guessed byte order.

Corrections by Datrix: two 2-mbit definitions (ca660079, ca652048) declare a 512 kB REGION while
the image is 256 kB; the region size is corrected to 0x3FFFF so the definition applies to the
real image. Linked axis descriptors are resolved from their upstream definitions.

ca663058 and ca663065 ship read-only: no read of those two calibrations exists here, so the
definition is offered for reading and comparison only and saving stays locked.

No firmware images are included or redistributed in this package.
