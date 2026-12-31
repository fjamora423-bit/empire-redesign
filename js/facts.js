/* Plans, setup, comparison and what the real builds already have. The sentences are in games.js.
   Real builds: three games and one map Empire made in tests on Dec 6 and 7, 2026, downloaded and never edited by hand. */
(function () {
  'use strict';
  window.EMPIRE = {
    // A few lines of the script behind each system, copied out of Candy Climb. Only the space in front of them is trimmed. doc: it's all notes in the script.
    code: {
      "Saving": { file: "Data", lines: 803, doc: 1, text: "- locks each player's data to ONE server at a time, so hopping servers\n  or rejoining fast never loses coins (a stuck lock is taken over after a\n  timeout, an abandoned one expires)\n- retries when Roblox's DataStores are busy, waiting longer each time\n- saves every minute, when a player leaves and when the server shuts down" },
      "Leaderboards": { file: "GlobalLeaderboardsService", lines: 1405, doc: 1, text: "It counts its own DataStore calls so it never goes over Roblox's limits.\nWhen a DataStore call fails it keeps showing the last good board and\ntries again a bit later." },
      "Daily rewards": { file: "DailyRewardsService", lines: 539, doc: 0, text: "local reward = rewards[state.day]\nbusy[player] = true\n-- Save the claim BEFORE giving the reward, so a second click (or a\n-- second request fired at the same time) can never pay twice." },
      "Codes": { file: "RedeemCodesService", lines: 479, doc: 0, text: "local SECONDS_BETWEEN_TRIES = 1 -- nobody types codes faster than this\nlocal WRONG_WINDOW = 60 -- wrong codes are counted over this many seconds\nlocal MAX_LOCK_SECONDS = 3600 -- the longest a lockout can get\nlocal MAX_CODE_BOOST = 10 -- all code boosts together never go above 10x" },
      "Trails": { file: "CosmeticsService", lines: 919, doc: 1, text: "Players equip cosmetics from the design's wardrobe / locker / trails\nscreens. The server checks they own it, saves it, and puts it on their\ncharacter, so EVERYONE sees it (things the server adds to a character\nshow on every screen):" },
      "VIP": { file: "VIPService", lines: 435, doc: 0, text: "offerCooldown[player] = now + OFFER_EVERY\nctx.ui.notify(player, \"VIP only! Get the VIP pass to go in.\", \"warning\")\nif passId then\n  ctx.prompt.pass(player, passId)\nend" },
      "Teleports": { file: "TeleportsService", lines: 1412, doc: 0, text: "if not saved then\n  if dest.price and not free then\n    ctx.currency.add(player, dest.currency, dest.price, \"Refund\") -- give it back\n  end\n  return false, \"loading\", nil\nend" },
      "Anti-cheat": { file: "AntiExploitService", lines: 614, doc: 1, text: "Lenient, server-side checks. It never bans anyone, and by default it only\nlogs and alerts admins, so an honest player on a laggy phone is safe.\n\nWhat it CAN catch:\n  - speed hacks: moving sideways much faster than their WalkSpeed allows\n  - teleports: jumping a long way in one step (not falling: falls are fine)" }
    },
    // What the real builds already have, for the sample check on a new idea of the same kind.
    // Each line: the words it answers, what that game really has, where to look in it, and a picture from it.
    seen: {
      obby: { name: 'Candy Climb', world: 'candy', home: 'whole', has: [
        [/check ?points?/, 'has 33 of them, and every one saves your place.', 'check'],
        [/\bskips?\b/, 'sells stage skips for Robux. You set the price.', null, 'file-menus'],
        [/leader ?boards?/, 'has one for the fastest runs.', 'top'],
        [/\btimers?\b|\btimed\b|speed ?runs?|race the clock|best times?/, 'times every run, with gold, silver and bronze.', 'top', 'ev-candy-timer'],
        [/daily (?:challenges?|rewards?)/, 'has a daily challenge and daily rewards.', null, 'file-menus'],
        [/\bcodes?\b/, 'has a screen for typing them in.'],
        [/\btrails?\b/, 'sells trails for Candy.', null, 'file-menus'],
        [/\bic(?:e|y)\b|\bsnowy?\b|\bwinter\b|\bfrozen\b/, 'came out in snow and ice.', 'ice'],
        [/(?:for|per|each|every).{0,12}stages?/, 'pays Candy for every stage. The amount is one number you can change.', 'pay', 'ev-candy-candy']
      ] },
      simulator: { name: 'Paw Rush', world: 'paw', home: 'wide', has: [
        [/\beggs?\b|\bhatch/, 'has an egg shop that shows the odds.', 'plaza', 'ev-paw-eggs'],
        [/\bzones?\b|\bworlds?\b|\bislands? to unlock/, 'has 5 zones. Players pay coins to open them.', 'zones', 'ev-paw-zones'],
        [/rebirths?/, 'has rebirths.'],
        [/daily rewards?/, 'has a calendar of daily prizes.', null, 'ev-paw-daily'],
        [/spin(?: the)? ?wheel|\bspins?\b/, 'has one, next to the daily rewards.'],
        [/spawn plaza|\bplaza\b/, 'starts players in one.', 'plaza'],
        [/\bcodes?\b/, 'has a screen for them, with two codes to start.'],
        [/\bupgrades?\b/, 'sells upgrades for coins, like walk speed and a coin boost.'],
        [/leader ?boards?/, 'has one for the whole game.'],
        [/achievements?/, 'has achievements that pay coins.'],
        [/offline (?:earnings|cash|coins|income)/, 'pays players while they’re away.'],
        [/\bpets?\b/, 'lets players hatch, keep and equip them.', 'plaza', 'ev-paw-eggs']
      ] },
      racing: { name: 'Redline Speedway', world: 'redline', home: 'track', has: [
        [/\bupgrades?\b|\btuning\b|\btune\b|garage/, 'has a tuning shop for turbo, brakes, engine and tires.', 'pit', 'ev-redline-tuning'],
        [/leader ?boards?/, 'has one for the best laps.', 'start', 'ev-redline-board'],
        [/\blaps?\b/, 'counts laps and times them.', 'track'],
        [/\bdrift/, 'keeps a drift score.'],
        [/\bnitro\b|\bboosts?\b/, 'has a nitro bar.'],
        [/\bcodes?\b/, 'has a screen for them, with two codes to start.'],
        [/daily rewards?/, 'has them too.'],
        [/mini ?map/, 'has one.']
      ] }
    },

    starters: [
      ['an underwater pet sim', 'An underwater pet simulator with eggs, a spin wheel and trading'],
      ['an obby', 'An obby with checkpoints, trails, codes and a leaderboard'],
      ['a racing game', 'A racing game with laps, drifting, a tuning shop and a leaderboard']
    ],

    systems: ['Saving', 'Leaderboards', 'Daily rewards', 'Codes', 'Anti-cheat', 'Obby stages', 'Challenges', 'Playtime gifts', 'Game passes', 'Robux products', 'VIP', 'Trails and cosmetics', 'Inventory', 'Movement gear', 'Teleports', 'Invites', 'Smart offers', 'Settings', 'Music', 'Keybinds', 'Screen effects', 'HUD links', 'Premium perks', 'Safe shutdown', 'Product helper'],

    // Real lines from Candy Climb's settings file. Comments shortened.
    settings: [
      ['-- Each new stage pays. Every 10th stage pays 5x.', 'stageAmount = 5,'],
      ['-- Finish reward: amount (0 = none)', 'finishAmount = 500,'],
      ['-- Gold, silver and bronze times, in seconds', 'goldSeconds = 275, silverSeconds = 405, bronzeSeconds = 585,'],
      ['-- Tell returning players their stage (true or false)', 'welcomeBack = true,'],
      ['-- A gem pack, sold for Robux. id is yours to fill in.', '["Pile of Gems"] = { id = 0, price = 49, gives = { gems = 100 } },']
    ],

    // Real lines from READ_ME, a note Empire leaves inside every game. Cut short.
    readme: '1. PLAY. Press Play: everything works here, the shop too.\n\n2. PUBLISH. File > Publish to Roblox (give it a name and an icon).\n\n3. SAVING. Published games save by themselves.\n\n4. SET UP YOUR SHOP. create.roblox.com > Creations > this game > Monetization',

    plans: [
      { id: 'solo', name: 'Solo', price: 47, make: '15 games, 60 maps and 60 menu sets a month', pace: '1 build at a time', fit: 'You build now and then' },
      { id: 'studio', name: 'Studio', price: 99, make: 'No monthly limit on games, maps or menus', pace: '1 at a time, up to 20 an hour', fit: 'You build every week' },
      { id: 'team', name: 'Team', price: 297, make: 'No monthly limit, for up to 5 people', pace: '3 at once, front of the line. Comes with Game Manager, a Mac app', fit: 'You build with other people' }
    ],

    versus: [
      ['', 'Your AI and Roblox Studio’s connector', 'Your AI and Empire'],
      ['Price', 'Free', 'From $47 a month'],
      ['Edits a game you made yourself', ['built', 'Yes, whatever place you have open'], ['skipped', 'No. It adds maps, menus and stages']],
      ['A whole game from one sentence', ['adapted', 'Your AI writes it piece by piece'], ['built', 'One file, usually in 5 to 10 minutes']],
      ['Saving and Robux purchases', ['adapted', 'You bring your own, or your AI writes them'], ['built', 'Already written and tested, then wired in']],
      ['Testing', ['built', 'Your AI can run a playtest when you ask'], ['built', 'Every build is run and checked for errors before you get it']],
      ['Going back', ['adapted', 'Undo, and the copies you saved'], ['built', 'Every edit is a version you can return to']],
      ['3D models', ['adapted', 'What you find or make'], ['built', 'A licensed library, included']]
    ],

    ways: [
      { id: 'site', name: 'Empire site', steps: [['Sign in with Roblox or Google', 'It’s the same account you’ll use everywhere.'], ['Pick Maps, UI or Games', 'New on December 30. No AI app needed.'], ['Type your idea and download the file', 'Open it in Roblox Studio and press Play.']], note: 'Building on the site needs a plan.' },
      { id: 'claude', name: 'Claude', steps: [['Open Settings, then Connectors', 'In the app or at claude.ai.'], ['Add a custom connector', 'Name it EMP MCP and paste this address.', 'https://empmcp.com/mcp'], ['Approve once, then say what to build', 'Start a chat and describe the game.']], note: 'Connecting is free. Building needs a plan.' },
      { id: 'chatgpt', name: 'ChatGPT', steps: [['Open Settings, then Connectors', 'At chatgpt.com.'], ['Create a new connector', 'Use this as the MCP server URL and keep sign-in on OAuth.', 'https://empmcp.com/mcp'], ['Approve once, then pick EMP MCP in a chat', 'Describe the game you want.']], note: 'Connecting is free. Building needs a plan.' },
      { id: 'code', name: 'Claude Code', steps: [['Run this once', 'In your terminal, inside your project.', 'claude mcp add --transport http emp https://empmcp.com/mcp'], ['Type /mcp and choose emp', 'Approve it in the browser.'], ['Describe the game you want', 'To patch a place you have open, connect Roblox Studio’s own MCP server too.']], note: 'Connecting is free. Building needs a plan.' },
      { id: 'cursor', name: 'Cursor', steps: [['Open Settings, then MCP', 'Choose Add new server.'], ['Paste this into mcp.json', 'Then approve it in the browser.', '{"mcpServers":{"emp":{"url":"https://empmcp.com/mcp"}}}'], ['Tell the agent what to build', 'To patch a place you have open, connect Roblox Studio’s own MCP server too.']], note: 'Connecting is free. Building needs a plan.' },
      { id: 'other', name: 'Another app', steps: [['Add a remote MCP server', 'Any app that takes HTTP servers works.', 'https://empmcp.com/mcp'], ['Sign in once', 'Your app opens Empire in the browser.'], ['Tell it what to build', 'The agent gets 55 Empire tools.']], note: 'Connecting is free. Building needs a plan.' }
    ],

    games: [
      { name: 'HER', what: 'Horror in an old house. Idea to published in 24 hours.', by: 'Empire built it. The map was polished by hand.', clip: 'her-hero', poster: 'her-key-art', url: 'https://www.roblox.com/games/12370177620' },
      { name: '+1 Brawler Evolution', what: 'Run stages, level up, rebirth to get faster.', by: '103,779 players on December 25, from its Roblox Creator Hub.', clip: 'speed-sim', poster: 'speed-sim-run', url: 'https://www.roblox.com/games/106655506421306' },
      { name: 'Build a Business Empire', what: 'Fill a tower floor by floor and run it from an in-game phone.', clip: 'business-empire', poster: 'business-empire-tower', url: 'https://www.roblox.com/games/117430360472755' },
      { name: 'Pack Opening Tycoon', what: 'Open football packs and put your players on the pitch.', clip: 'pack-opening', poster: 'pack-opening-pitch', url: 'https://www.roblox.com/games/88778590307774' },
      { name: 'Emergency Frankfurt', what: 'Drive a whole city and dodge the speed cameras.', clip: 'frankfurt', poster: 'frankfurt-street', url: 'https://www.roblox.com/games/97974372505385' },
      { name: 'Shotgun Arena', what: 'First-person free-for-all in the snow.', clip: 'shotgun-arena', poster: 'shotgun-arena-fight', url: 'https://www.roblox.com/games/109171825978778' }
    ]
  };
})();
