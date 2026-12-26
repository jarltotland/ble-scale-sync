import type { SessionFixture } from '../../helpers/replay/session.js';
import { FAKE_ADDRESS } from '../../helpers/replay/session.js';
import type { SnoopLine } from '../../helpers/replay/trace.js';
import { fromSnoop } from '../../helpers/replay/trace.js';

/**
 * Renpho Elis Solar 2 (R-A020) on the ES-26BB adapter, frames from the
 * `DEBUG=true` log of a live weigh-in on 2026-12-26 (Raspberry Pi 3B+, BlueZ,
 * v1.46.1 with this fix). Byte for byte as the scale sent them, spacing as the
 * log timed them, except, for privacy:
 *  - weight [6..9]: set to made-up values (final 80.00 kg, a progress frame
 *    79.90 kg);
 *  - impedance [10..11] of the final: set to a made-up 500 ohm;
 *  - the checksum [12] recomputed (sum of the bytes before it, & 0xff).
 * The status frame (0x11) is unchanged. The R-A020 sets [3..4] to the payload
 * length (00 07 / 00 05), where the characterization frames in es-26bb.ts use
 * zeros. The excerpt that survived starts at the first progress frame: the
 * 0x10 answer to the start command and the stored 0x15 records the scale sent
 * before it are not in it (they carried the owner's weigh-ins).
 * The address in the advert is the fake one; the real MAC is also replaced
 * in the manufacturer data.
 */
const PROGRESS = '55 aa 14 00 07 00 00 00 1f 40 00 00 79';

export const R_A020_LIVE: readonly SnoopLine[] = [
  ['07:45:31.338', 'rx', PROGRESS],
  ['07:45:31.487', 'rx', '55 aa 14 00 07 00 00 00 1f 36 00 00 6f'],
  ['07:45:31.562', 'rx', '55 aa 11 00 05 01 00 01 03 00 1a'],
  ['07:45:31.712', 'rx', PROGRESS],
  ['07:45:31.899', 'rx', PROGRESS],
  ['07:45:32.087', 'rx', PROGRESS],
  ['07:45:32.314', 'rx', PROGRESS],
  ['07:45:32.501', 'rx', PROGRESS],
  ['07:45:32.688', 'rx', PROGRESS],
  ['07:45:32.951', 'rx', PROGRESS],
  ['07:45:33.101', 'rx', PROGRESS],
  ['07:45:33.326', 'rx', PROGRESS],
  ['07:45:33.513', 'rx', PROGRESS],
  ['07:45:37.863', 'rx', '55 aa 14 00 07 01 00 00 1f 40 01 f4 6f'],
];

/**
 * How the R-A020 advertises: no service UUIDs, the name in the scan response,
 * manufacturer data under the key 0x1a10 (00 04 00 03, the address, 01 02),
 * here with the fake address.
 */
export const R_A020_ADVERT = {
  localName: 'R-A020',
  address: FAKE_ADDRESS,
  serviceUuids: [],
  manufacturerData: { id: 0x1a10, data: Buffer.from('00040003020000000001' + '0102', 'hex') },
};

export const session: SessionFixture = {
  adapter: 'Renpho ES-26BB',
  traces: {
    'r-a020-live-final': {
      provenance: 'derived',
      source:
        'DEBUG log of an R-A020 weigh-in, 2026-12-26; weight, impedance and checksums rewritten (see above)',
      advert: R_A020_ADVERT,
      steps: fromSnoop(R_A020_LIVE),
    },
  },
};
