/* The four real files this page can draw, the sentence behind each one, and what really came out.
   A sentence is a list of [words, part number, what it became]. '' means it was left out. */
(function () {
  'use strict';
  window.GAMES = {
    candy: {
      name: 'Candy Climb', home: 'gate', far: 'far', lang: 'en',
      line: [['An '], ['obby tower', 0], [' where players '], ['climb ', 1], ['colorful', 1, 'icy'], [' floors', 1], [', '], ['collect ', 2], ['coins', 2, 'candy'], [', '], ['buy speed and jump upgrades', 3, ''], [', and '], ['race a timer', 4], ['.']],
      story: 'Empire built this game from this sentence in under 2 and a half minutes. Crossed-out words didn’t make it in. Drag to look around.',
      tell: [
        ['There are 33 stages up one tower, and every one saves your place.', 'whole'],
        ['The sentence asked for colorful floors. They came out as snow and ice.', 'ice'],
        ['You earn Candy for every stage you finish. There are no coins lying around to grab.', 'pay', 'ev-candy-candy'],
        ['This got left out. The Upgrades window in the game says “Coming soon”.', null, 'ev-candy-upgrades'],
        ['Every run is timed. Beat 4:35 for gold, and the best runs go on a leaderboard.', 'top', 'ev-candy-timer']
      ],
      shots: {
        far: { at: [0, 262, 0], yaw: -.62, pitch: .05, dist: 640, fov: .92 },
        gate: { at: [-6.2, 106.9, 15], yaw: .656, pitch: -.33, dist: 120, fov: 1.2217 },
        whole: { at: [0, 300, 0], yaw: .95, pitch: .03, dist: 560, fov: .92 },
        lit: { at: [0, 270, 0], yaw: -2.08, pitch: -.12, dist: 470, fov: .92 },
        check: { at: [30, 132, -40], yaw: 2.5, pitch: .16, dist: 78, fov: 1.05 },
        ice: { at: [40, 128, 30], yaw: 1.05, pitch: -.16, dist: 66, fov: 1.1 },
        pay: { at: [17, 64, 62], yaw: 1.2, pitch: .3, dist: 40, fov: 1.0 },
        top: { at: [4, 486, 0], yaw: 1.1, pitch: .2, dist: 120, fov: 1.05 }
      }
    },
    paw: {
      name: 'Paw Rush', home: 'wide', far: 'far', still: 'paw-map', lang: 'en',
      line: [['A '], ['pet simulator', 0], [' with a '], ['spawn plaza', 1], [', '], ['egg shop', 2], [', '], ['zones to unlock', 3], [' and '], ['daily rewards', 4], ['.']],
      story: 'This one took 4 minutes 46 seconds, and everything in the sentence made it in. Nobody has play-tested it yet.',
      tell: [
        ['It’s a tropical island with coins, gems, eggs, pets and rebirths.', 'wide'],
        ['Players start here, in the middle of the island.', 'plaza'],
        ['Every egg shows how likely each pet is.', 'eggs', 'ev-paw-eggs'],
        ['There are 5 zones. The first is open, and players pay coins for the rest.', 'zones', 'ev-paw-zones'],
        ['It has a calendar of prizes that changes every day.', null, 'ev-paw-daily']
      ],
      shots: { far: { at: [30, 20, 0], yaw: 1.7, pitch: .62, dist: 640, fov: .95 }, wide: { at: [24, 30, 6], yaw: 2.4, pitch: .4, dist: 290, fov: 1.0 }, plaza: { at: [46, 26, 20], yaw: 2.2, pitch: .42, dist: 140, fov: 1.0 }, eggs: { at: [213, 18, -40], yaw: 1.0, pitch: .3, dist: 44, fov: 1.0 }, zones: { at: [-190, 26, 0], yaw: 1.15, pitch: .46, dist: 260, fov: 1.0 } }
    },
    redline: {
      name: 'Redline Speedway', home: 'track', far: 'far', still: 'redline-track', lang: 'es',
      line: [['Un juego de '], ['carreras de autos', 0], [' en '], ['una ciudad de noche', 1, 'una isla de día'], [', con '], ['tienda de mejoras', 2], [' y '], ['tabla de líderes', 3], ['.']],
      story: 'You can type in Spanish too. This one took 2 minutes 51 seconds. It asked for a city at night and got an island by day. Nobody has play-tested it yet.',
      tell: [
        ['It’s car racing with laps, on one closed track.', 'track'],
        ['The sentence asked for a city at night. The track came out on an island, in daylight.', 'island', 'ev-redline-day'],
        ['There’s a tuning shop for turbo, brakes, engine and tires, paid with in-game cash.', 'pit', 'ev-redline-tuning'],
        ['There’s a best-lap leaderboard.', 'start', 'ev-redline-board']
      ],
      shots: { far: { at: [0, 10, 0], yaw: 1.9, pitch: .6, dist: 760, fov: .95 }, track: { at: [-30, 6, -30], yaw: 2.5, pitch: .4, dist: 290, fov: 1.0 }, island: { at: [0, 10, 0], yaw: 2.2, pitch: .3, dist: 640, fov: .95 }, pit: { at: [-46, 14, -150], yaw: .5, pitch: .27, dist: 130, fov: 1.0 }, start: { at: [-54, 6, -160], yaw: 1.57, pitch: .34, dist: 80, fov: 1.0 } }
    },
    thornbury: {
      name: 'Thornbury', home: 'wide', far: 'far', still: 'map-village', lang: 'en',
      line: [['A '], ['snowy mountain village', 0], [' with a '], ['frozen', 1, ''], [' lake', 1], ['.']],
      story: 'This is a map on its own, made in 87 seconds. The lake came out as open water, not frozen. It’s one folder you drag into a game you already have.',
      tell: [
        ['There’s a clock tower, a market, farms and a harbor, with mountains behind them.', 'town'],
        ['The lake is right in the village. In the file it’s open water, so “frozen” didn’t make it.', 'lake']
      ],
      shots: { far: { at: [0, 10, 0], yaw: .1, pitch: .7, dist: 640, fov: .95 }, wide: { at: [-10, 14, 0], yaw: .75, pitch: .36, dist: 310, fov: 1.0 }, town: { at: [-60, 22, 20], yaw: -.9, pitch: .32, dist: 170, fov: 1.0 }, lake: { at: [36, 0, -150], yaw: .35, pitch: .5, dist: 130, fov: 1.0 } }
    }
  };
})();
