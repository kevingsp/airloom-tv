import type { Channel, GuideWindow, Program } from './types';

const MINUTE_MS = 60_000;
const HALF_HOUR_MS = 30 * MINUTE_MS;

export function createGuideWindow(nowMs: number): GuideWindow {
  const floored = Math.floor(nowMs / HALF_HOUR_MS) * HALF_HOUR_MS;
  // Start 30 minutes prior to the current half-hour so the "now" line has natural breathing room.
  const startMs = floored - HALF_HOUR_MS;
  const endMs = startMs + 10 * HALF_HOUR_MS; // 5-hour horizon
  return {
    startMs,
    endMs,
    slotDurationMs: HALF_HOUR_MS,
  };
}

interface ProgramTemplate {
  title: string;
  description: string;
  durationMin: number;
  category: string;
}

interface DemoChannelSpec {
  id: string;
  number: string;
  name: string;
  shortCode: string;
  group: string;
  streamUrl?: string;
  isDemoFootage: boolean;
  /** Offset in minutes relative to guideWindow.startMs for staggered realistic broadcast starts. */
  startOffsetMin: number;
  lineup: ProgramTemplate[];
}

const DEMO_CHANNEL_SPECS: DemoChannelSpec[] = [
  {
    id: 'demo-meridian',
    number: '101',
    name: 'Meridian News',
    shortCode: 'MRD',
    group: 'News',
    streamUrl: '/demo/meridian/stream.m3u8',
    isDemoFootage: true,
    startOffsetMin: 0,
    lineup: [
      {
        title: 'World Desk Briefing',
        description:
          'Correspondents across London, Tokyo, and Nairobi unpack the day’s leading diplomatic and economic dispatches.',
        durationMin: 60,
        category: 'Live News',
      },
      {
        title: 'The Ledger',
        description:
          'Calm, data-led reporting on global supply chains, energy grids, and central bank decisions.',
        durationMin: 30,
        category: 'Business',
      },
      {
        title: 'Maritime Weather & Shipping',
        description:
          'Meteorologists track North Atlantic storm systems and Pacific trade winds affecting major sea lanes.',
        durationMin: 30,
        category: 'Weather',
      },
      {
        title: 'Longform Dispatch',
        description:
          'An unhurried weekly report examining how mid-sized coastal cities are redesigning public transit.',
        durationMin: 60,
        category: 'Documentary',
      },
      {
        title: 'Meridian Evening Edition',
        description:
          'A full-hour summary of international headlines, live interviews, and regional field reports.',
        durationMin: 60,
        category: 'Live News',
      },
      {
        title: 'Press Review',
        description:
          'Editors from independent newspapers compare front pages and long-read investigations from around the world.',
        durationMin: 60,
        category: 'Analysis',
      },
    ],
  },
  {
    id: 'demo-kino',
    number: '102',
    name: 'Kino Noir',
    shortCode: 'KNO',
    group: 'Cinema',
    isDemoFootage: false,
    startOffsetMin: -15,
    lineup: [
      {
        title: 'Harbor of Glass (1974)',
        description:
          'A newly restored 4K print of the atmospheric Lisbon thriller about a harbor pilot who uncovers a coded manifest.',
        durationMin: 90,
        category: 'Feature Film',
      },
      {
        title: 'In the Cutting Room',
        description:
          'Film editors revisit pivotal three-minute sequences to show how pacing and sound design shape tension.',
        durationMin: 45,
        category: 'Cinema Essay',
      },
      {
        title: 'The Last Streetcar in Brno',
        description:
          'Two strangers cross paths on an overnight winter route through quiet streets in this festival-winning short.',
        durationMin: 45,
        category: 'Short Film',
      },
      {
        title: 'Autumn Signals (1989)',
        description:
          'A radio archivist in northern Hokkaido pieces together a forgotten broadcast from decades earlier.',
        durationMin: 90,
        category: 'Feature Film',
      },
      {
        title: 'Director’s Notebook',
        description:
          'A quiet studio conversation on lighting night exteriors with practical lamps and handheld 35mm lenses.',
        durationMin: 45,
        category: 'Interview',
      },
    ],
  },
  {
    id: 'demo-fieldwork',
    number: '103',
    name: 'Fieldwork',
    shortCode: 'FLD',
    group: 'Nature',
    streamUrl: '/demo/fieldwork/stream.m3u8',
    isDemoFootage: true,
    startOffsetMin: 0,
    lineup: [
      {
        title: 'Tidal Flats at Low Light',
        description:
          'Migratory shorebirds and salt-marsh ecosystems observed over a single tidal cycle along the Wadden Sea.',
        durationMin: 60,
        category: 'Natural History',
      },
      {
        title: 'Alpine Timberline',
        description:
          'Botanists document how ancient larch forests adapt to shorter winters and shifting snowpack above 2,000 meters.',
        durationMin: 60,
        category: 'Documentary',
      },
      {
        title: 'Soundscapes: Redwoods in Fog',
        description:
          'Field recordists capture coastal rain, distant surf, and canopy wind using spatial microphones with minimal narration.',
        durationMin: 30,
        category: 'Slow TV',
      },
      {
        title: 'River Cartographers',
        description:
          'Hydrologists map seasonal channels along the braided rivers of New Zealand’s South Island.',
        durationMin: 60,
        category: 'Science',
      },
      {
        title: 'Dusk Over the Archipelago',
        description:
          'An aerial and shore-level study of Baltic granite islands as autumn light fades across the water.',
        durationMin: 90,
        category: 'Documentary',
      },
    ],
  },
  {
    id: 'demo-atelier',
    number: '104',
    name: 'Atelier',
    shortCode: 'ATL',
    group: 'Design & Craft',
    isDemoFootage: false,
    startOffsetMin: 15,
    lineup: [
      {
        title: 'Timber & Joinery',
        description:
          'Inside a family workshop in Nagano building mortise-and-tenon furniture without a single metal fastener.',
        durationMin: 45,
        category: 'Craft',
      },
      {
        title: 'Quiet Architecture',
        description:
          'Architects walk through concrete, stone, and cedar homes designed around natural daylight and cross-ventilation.',
        durationMin: 60,
        category: 'Architecture',
      },
      {
        title: 'Ferment & Hearth',
        description:
          'Bakers and ceramicists explore wood-fired ovens, heirloom grain milling, and stoneware built to last decades.',
        durationMin: 45,
        category: 'Culinary',
      },
      {
        title: 'Industrial Objects',
        description:
          'A close look at the drafting tables and prototypes behind iconic mid-century radios, lamps, and espresso machines.',
        durationMin: 60,
        category: 'Design',
      },
      {
        title: 'Bookbinders of Milan',
        description:
          'Small press printers restore letterpress type and sew linen-bound monographs by hand.',
        durationMin: 75,
        category: 'Craft',
      },
    ],
  },
  {
    id: 'demo-velocity',
    number: '105',
    name: 'Velocity Sport',
    shortCode: 'VEL',
    group: 'Sport',
    isDemoFootage: false,
    startOffsetMin: 0,
    lineup: [
      {
        title: 'Endurance GT: Stint Analysis',
        description:
          'Live telemetry breakdown covering tire degradation, pit strategy, and wet-weather pace from the six-hour circuit.',
        durationMin: 60,
        category: 'Motorsport',
      },
      {
        title: 'High Pass Classic: Stage Recap',
        description:
          'Extended highlights from the decisive mountain ascent with onboard cameras and team radio.',
        durationMin: 45,
        category: 'Cycling',
      },
      {
        title: 'Offshore Regatta Tracker',
        description:
          'Tactical weather routing and live boat-speed comparisons across the Southern Ocean fleet.',
        durationMin: 45,
        category: 'Sailing',
      },
      {
        title: 'Trackside Studio',
        description:
          'Former race engineers explain aerodynamic balance and brake cooling ahead of Sunday’s qualifying session.',
        durationMin: 60,
        category: 'Studio',
      },
      {
        title: 'Classic Rally Archives',
        description:
          'Restored stage footage from gravel stages in Finland and Wales with original ambient engine sound.',
        durationMin: 90,
        category: 'Archive',
      },
    ],
  },
  {
    id: 'demo-nightwave',
    number: '106',
    name: 'Nightwave',
    shortCode: 'NTW',
    group: 'Music & Ambient',
    isDemoFootage: false,
    startOffsetMin: -30,
    lineup: [
      {
        title: 'Analog Tape Sessions',
        description:
          'Live quartet recordings captured straight to quarter-inch tape in a warm timber listening room.',
        durationMin: 60,
        category: 'Live Music',
      },
      {
        title: 'Nordic Rail: Cab View',
        description:
          'An uninterrupted locomotive window view winding along misty fjords and mountain tunnels.',
        durationMin: 90,
        category: 'Slow TV',
      },
      {
        title: 'Late Frequency',
        description:
          'Curated vinyl sets spanning ambient jazz, dub minimalism, and modern classical piano.',
        durationMin: 60,
        category: 'Listening Room',
      },
      {
        title: 'Observatory Dome',
        description:
          'Time-lapse night skies from high-altitude desert telescopes paired with a restrained modular score.',
        durationMin: 90,
        category: 'Ambient',
      },
      {
        title: 'Dawn Acoustics',
        description:
          'Solo cello and acoustic guitar performances recorded at first light inside resonant stone halls.',
        durationMin: 60,
        category: 'Live Music',
      },
    ],
  },
];

export function buildDemoChannels(guideWindow: GuideWindow): Channel[] {
  return DEMO_CHANNEL_SPECS.map((spec) => {
    let cursorMs = guideWindow.startMs + spec.startOffsetMin * MINUTE_MS;
    const programs: Program[] = [];

    spec.lineup.forEach((tpl, index) => {
      const startMs = cursorMs;
      const endMs = startMs + tpl.durationMin * MINUTE_MS;
      cursorMs = endMs;

      // Only include programs that intersect the guide window.
      if (endMs > guideWindow.startMs && startMs < guideWindow.endMs) {
        programs.push({
          id: `${spec.id}-prog-${index}`,
          channelId: spec.id,
          title: tpl.title,
          description: tpl.description,
          startMs,
          endMs,
          category: tpl.category,
          isDemoSchedule: true,
        });
      }
    });

    return {
      id: spec.id,
      number: spec.number,
      name: spec.name,
      shortCode: spec.shortCode,
      group: spec.group,
      streamUrl: spec.streamUrl,
      source: 'demo',
      isDemoFootage: spec.isDemoFootage,
      isDemoSchedule: true,
      programs,
    };
  });
}

export function ensureChannelPrograms(channel: Channel, guideWindow: GuideWindow): Channel {
  if (channel.programs.length > 0) return channel;

  const fallbackProgram: Program = {
    id: `${channel.id}-live-unavailable`,
    channelId: channel.id,
    title: 'Schedule unavailable',
    description:
      'No program guide data was included for this channel. Select it to open the live stream directly.',
    startMs: guideWindow.startMs,
    endMs: guideWindow.endMs,
    isDemoSchedule: false,
    isScheduleUnavailable: true,
  };

  return {
    ...channel,
    programs: [fallbackProgram],
  };
}
