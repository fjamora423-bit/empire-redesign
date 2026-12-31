// Offline sample only. These are local labels, not Empire format IDs or a build report.
(function (root) {
  'use strict';

  const home = 'home-page.txt';
  const changes = 'changelog-page.txt';
  const tools = 'tools-page.txt';
  const facts = 'FACTS.md';
  const label = 'Sample only';
  const unknown = 'The free live check can help with the parts this sample can’t confirm.';
  const listed = 'Empire lists this kind of game.';
  const trading = 'Player trading is never included.';

  function verdict(mark, title, why, page = null, quote = null) {
    return { mark, title, why, source: { page, quote } };
  }

  function ask() {
    return verdict('ask', 'Check this part', 'This sample can’t tell, but the live idea check is free.');
  }

  // Keep original UTF-16 offsets even if lowercasing a word changes its length.
  function words(text) {
    const tokens = [];
    const pattern = /[\p{L}\p{N}\p{M}_]+(?:['’][\p{L}\p{N}\p{M}_]+)*|&|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*|\p{Regional_Indicator}/gu;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      const gap = text.slice(last, start);
      tokens.push({
        start, end, word: match[0].toLowerCase().replace(/’/g, "'"),
        stop: /[.,;:!?/|+、，。！？؛،؟]/.test(gap),
        reset: /[.;:!?。！？؛؟]/.test(gap)
      });
      last = end;
    }
    return tokens;
  }

  // Longest phrase wins, so "builder tycoon" never becomes a second "tycoon".
  const dictionary = new Map();
  const kinds = new Map();
  function register(entry, phrases) {
    for (const phrase of phrases.split('|')) {
      let node = dictionary;
      for (const { word } of words(phrase)) {
        if (!node.has(word)) node.set(word, new Map());
        node = node.get(word);
      }
      node.entry = entry;
    }
  }
  function match(tokens, start) {
    let node = dictionary, best;
    for (let i = start; i < tokens.length && (i === start || !tokens[i].stop); i++) {
      node = node.get(tokens[i].word);
      if (!node) break;
      if (node.entry) best = { entry: node.entry, end: i + 1 };
    }
    return best;
  }
  function kind(id, name, aliases) {
    const entry = { type: 'kind', id, name };
    kinds.set(id, entry);
    register(entry, aliases ? name + '|' + aliases : name);
  }

  kind('grow-steal', 'Grow & steal', 'grow and steal|grow n steal|grow steal');
  kind('grow-tree', 'Grow a tree', 'grow trees|grow a tree game|tree growing|grow your own tree');
  kind('simulator', 'Simulator', 'sim|pet sim|pet simulator|pets simulator|speed sim|speed simulator');
  kind('anime-tower-defense', 'Anime tower defense', 'anime tower defence|anime td|anime towerdefense');
  kind('murder-mystery', 'Murder mystery rounds', 'murder mystery|murder mysteries|murder mystery game');
  kind('tycoon', 'Tycoon', 'tycoons');
  kind('builder-tycoon', 'Builder tycoon', 'building tycoon|builder tycoons');
  kind('obby', 'Obby with skips', 'obby|obbies|obstacle course|obby tower|tower obby|obby with stage skips|parkour obby');
  kind('deathrun', 'Deathrun', 'death run');
  kind('door-run-horror', 'Door run horror', 'door run|doors horror|doors run horror|horror door run|door horror');
  kind('horror', 'Horror', 'horror game|scary game');
  kind('campfire-nights', 'Campfire Nights', 'campfire night|camp fire nights|nights around a campfire');
  kind('survival-base', 'Survival Base', 'base survival|survival base building|base building survival');
  kind('anomaly-shift', 'Anomaly shift', 'anomaly shifts|anomaly spotting|spot anomalies|spot the anomalies');
  kind('night-guard', 'Night guard', 'nightguard|night shift guard|night security guard|night watchman|night guard horror|night guard horror game');
  kind('zombie-wave-survival', 'Zombie wave survival', 'zombie survival|zombie waves|zombie wave|waves of zombies|survive waves of zombies|zombie wave defense');
  kind('battle-royale', 'Battle royale', 'battle royal|battleroyale|battle royales');
  kind('sky-wars', 'Sky wars', 'skywars|sky war');
  kind('flood-escape', 'Flood escape', 'escape the flood|escape a flood|floodescape');
  kind('minigames-party', 'Minigames party', 'minigames|mini games|minigame party|mini games party|party minigames|party mini games');
  kind('infection', 'Infection', 'infection game|infection rounds');
  kind('adventure-rpg', 'Adventure RPG', 'rpg adventure|adventure role playing game|adventure roleplaying game|rpg|role playing game|roleplaying game');
  kind('anime-battlegrounds', 'Anime battlegrounds', 'anime battleground|anime battle grounds|anime battle ground');
  kind('pvp-arena', 'PvP arena with skins', 'pvp arena|arena pvp|player vs player arena');
  kind('roleplay-town', 'Roleplay town', 'roleplay|role play|town roleplay|town role play|role play town|rp town|town rp|city rp|city roleplay');
  kind('dress-up-runway', 'Dress-up runway', 'dress up|dressup|dressup runway|fashion runway|fashion show|runway dress up');
  kind('racing', 'Racing with a garage', 'racing|car racing|car race|car races|racing game|race cars|car racing with a garage|racing with garage|racing with garages|racing sim|racing simulator|car racing game|car racing sim|car racing simulator');
  kind('soccer', 'Soccer match', 'soccer|soccer game|football match|play soccer');
  kind('colony-empire', 'Colony empire', 'colony building empire|colonial empire');
  kind('wave-run', 'Wave run', 'waverun|wave runner');
  kind('land-tycoon', 'Land Tycoon', 'land tycoons');

  // Looser terms can point to a listed type, without promising that match.
  for (const [id, aliases] of [
    ['anime-tower-defense', 'tower defense|tower defence|tower defense game|tower defence game|tower defense anime'],
    ['pvp-arena', 'pvp|pvp game|battle arena'],
    ['soccer', 'football game|football'],
    ['night-guard', 'security guard|night shift'],
    ['campfire-nights', 'camping survival|campfire survival'],
    ['survival-base', 'base building|build a base'],
    ['dress-up-runway', 'runway game|fashion contest'],
    ['obby', 'parkour|parkour game'],
    ['roleplay-town', 'rp|roleplaying town'],
    ['door-run-horror', 'doors game|doors style horror']
  ]) register({ ...kinds.get(id), possible: true }, aliases);

  for (const [aliases, quote] of [
    ['pizza|pizza place|pizzeria', 'A pizza place sells pizzas.'],
    ['zoo', 'A zoo sells animals.'],
    ['car|cars|car factory', 'A car factory sells cars.'],
    ['station', 'A station sells cargo.']
  ]) {
    for (const business of aliases.split('|')) {
      register({ ...kinds.get('tycoon'), business: quote }, business + ' tycoon|tycoon about a ' + business + '|tycoon about ' + business);
    }
    const product = quote.split(' sells ')[1].slice(0, -1);
    const names = product === 'pizzas' ? ['pizzas', 'pizza'] : [product];
    for (const name of names) register({ type: 'business', quote }, 'sell ' + name + '|sells ' + name + '|selling ' + name);
  }

  // A catalogue listing alone does not say which games include a feature.
  const primary = 'Pets, eggs, rebirths and prestige';
  const extras = 'Quests, codes and season passes';
  const commerce = 'Game passes and developer products';
  const daily = 'Leaderboards and daily rewards';
  const always = 'Purchases, saves and cheat checks in every game';
  function feature(title, aliases, quote, page = home) {
    register({ type: 'feature', title, page, quote }, aliases);
  }
  feature('Pets', 'pets|pet|raise pets|collect pets|adopt pets|pet collection|pet companions', primary);
  feature('Eggs', 'eggs|egg|hatch eggs|hatching eggs|egg hatching|hatch pets from eggs|hatch pets|pet eggs|egg shop|buy eggs', primary);
  feature('Rebirths', 'rebirth|rebirths|rebirthing|rebirth system', primary);
  feature('Prestige', 'prestige|prestiges|prestige system', primary);
  feature('Quests', 'quests|quest|quest system|complete quests|do quests|daily quests', extras);
  feature('Codes', 'codes|redeem codes|promo codes|redeemable codes|reward codes|code redemption', extras);
  feature('Season passes', 'season pass|season passes', extras);
  feature('Battle passes', 'battle pass|battle passes|battlepass|battlepasses', 'A battle pass, a rebirth or a kind of game is answered from what that kind of game actually includes.', changes);
  feature('Game passes', 'game passes|game pass|gamepass|gamepasses|passes|robux passes', commerce);
  feature('Developer products', 'developer products|dev products', commerce);
  feature('Leaderboards', 'leaderboard|leaderboards|leader board|leader boards|global leaderboard|global leaderboards', daily);
  feature('Daily rewards', 'daily rewards|daily reward|daily login rewards|login rewards|claim daily rewards|daily bonuses', daily);
  feature('Saving', 'save progress|save your progress|save their progress|save player progress|save data|save player data|save game progress|data saving|progress saving|saving|saves|autosave|autosaves|auto save|auto saving|autosaving|player saves', always);
  feature('Cheat checks', 'anti cheat|anti cheats|anticheat|anti exploit|anti exploits|antiexploit|anti exploit checks|cheat checks|cheat detection|anti cheat system', always);
  feature('Robux purchases', 'robux purchases|in game robux purchases', always);
  feature('Boss fights', 'boss fights|bosses|fight bosses|boss battles', 'Name a mechanic that kind of game can build, such as bosses or a spin wheel, and it is included.', changes);
  feature('Spin wheel', 'spin wheel|spin wheels|prize wheel', 'Name a mechanic that kind of game can build, such as bosses or a spin wheel, and it is included.', changes);
  feature('Collectibles', 'collectibles|collectables', '"Add collectibles." One system this game can take.', tools);
  register({ type: 'look' }, 'underwater|under water|under the sea|undersea|underwater theme|underwater look|underwater style');
  // Keep these phrases together without transferring a single game's outcome.
  register({ type: 'other' }, 'buy speed and jump upgrades|speed and jump upgrades|race a timer|collect coins|collecting coins|climb colorful floors');

  // Only reproduce observations for the complete examples, never a partial match.
  const samples = new Map();
  function example(id, prompt, rows) {
    samples.set(words(prompt).map(t => t.word).join(' '), { id, rows });
  }
  example('obby', 'an obby tower where players climb colorful floors, collect coins, buy speed and jump upgrades, and race a timer', [
    ['obby tower', 'built', 'Obby tower', 'Candy Climb had 33 stages and 33 checkpoints.', '33 stages and 33 checkpoints around one tower'],
    ['climb colorful floors', 'adapted', 'Icy blue floors', 'Candy Climb had icy blue floors instead of many colors.', 'the tower came out icy blue, not colorful'],
    ['collect coins', 'adapted', 'Candy for each stage', 'Players earned Candy for reaching stages instead of picking up coins.', 'you earn Candy for each stage you reach, there are no coins to pick up'],
    ['buy speed and jump upgrades', 'skipped', 'Upgrades left out', 'The upgrades screen in Candy Climb said “Coming soon”.', 'the Upgrades screen says "Coming soon"'],
    ['race a timer', 'built', 'Timed run', 'Candy Climb included a timer, medals and a leaderboard.', 'a timed run with gold, silver and bronze medals and a leaderboard']
  ]);
  const paw = '"A pet simulator with a spawn plaza, egg shop, zones to unlock and daily rewards." Everything named was built.';
  example('simulator', 'A pet simulator with a spawn plaza, egg shop, zones to unlock and daily rewards.', [
    ['pet simulator', 'built', 'Pet simulator', 'Empire built Paw Rush as a pet simulator.', paw],
    ['spawn plaza', 'built', 'Spawn plaza', 'Paw Rush included a plaza where players start.', paw],
    ['egg shop', 'built', 'Egg shop', 'Paw Rush included an egg shop.', paw],
    ['zones to unlock', 'built', 'Zones to unlock', 'Paw Rush included zones players could unlock.', paw],
    ['daily rewards', 'built', 'Daily rewards', 'Paw Rush included daily rewards.', paw]
  ]);
  const redline = 'Racing, upgrade shop and leaderboard: Built.';
  example('racing', 'Un juego de carreras de autos en una ciudad de noche, con tienda de mejoras y tabla de lideres', [
    ['juego de carreras de autos', 'built', 'Car racing', 'Empire built Redline Speedway as a racing game.', redline],
    ['ciudad de noche', 'adapted', 'Daytime island track', 'Redline Speedway got a daytime island track instead of a city at night.', 'City at night: Adapted, it came out as a daytime island track.'],
    ['tienda de mejoras', 'built', 'Upgrade shop', 'Redline Speedway included an upgrade shop.', redline],
    ['tabla de lideres', 'built', 'Leaderboard', 'Redline Speedway included a leaderboard.', redline]
  ]);

  const joins = /^(?:and|or|nor|&|plus|with|where|including|featuring|but|also|then|that)$/;
  const negative = /^(?:no|not|never|without|exclude|excluding|except|disable|disallow|ban|avoid|skip|omit|remove|cannot|can't|don't|doesn't|won't|shouldn't|mustn't|dont|doesnt|cant|non|zero|prevent|preventing|block|blocking|neither|nor|nobody|nothing|anti)$/;
  const afterNegative = /^(?:disabled|disallowed|banned|forbidden|excluded|off|isn't|aren't|removed)$/;
  const tradeWord = /^(?:trad(?:e|es|ed|ing|able|eable)|swaps?|swapped|swapping|exchang(?:e|es|ed|ing)|barter(?:s|ing|ed)?)$/;
  const salesWord = /^(?:buy|buying|sell|selling)$/;
  const salePartner = /\b(?:to|from|between) (?:other |their |your |my )?(?:players?|friends?|people|each other|one another)\b/;
  const people = /\b(?:friends?|players?|users?|others?|each other|one another|people|p2p|peer to peer)\b/;
  const markup = /<\s*(?:[!/?]|[a-z])/i;
  const lead = /^(?:a|an|the|please|can|you|your|i|want|would|like|to|make|build|create|give|me|my|roblox|game|players?|they|will|let|lets|allow|allows|have|has|get|include|add|some|be|able|that|is|in|on|set|it|just|instead|do|are|which)$/;

  function tradeRequest(phrase) {
    const player = people.test(phrase);
    if (/\b(?:npcs?|stock|stocks|forex|shopkeeper|merchant|vendor|computer|bots?|trading post|trade school|trade routes?)\b|\b(?:in|at|with) (?:a |the )?(?:shop|store)\b/.test(phrase)) return false;
    const sale = phrase.search(/\b(?:buy|buying|sell|selling)\b/);
    if (sale >= 0 && salePartner.test(phrase.slice(sale))) return true;
    if (/\b(?:trade|trades|traded|trading|tradable|tradeable|barter|bartering)\b/.test(phrase)) return true;
    return player && /\b(?:swap|swaps|swapped|swapping|exchange|exchanges|exchanged|exchanging|bartered|barters)\b/.test(phrase);
  }

  // Split at joins except inside a known phrase or a trade's recipient.
  // Each unit and clause is visited a bounded number of times.
  function clauses(tokens) {
    const groups = [];
    let group = [], denied = false, hasTrade = false, naming = false;
    function flush() {
      if (group.length) groups.push({ units: group, denied });
      group = [];
      hasTrade = false;
      naming = false;
    }
    for (let i = 0; i < tokens.length;) {
      const t = tokens[i], w = t.word;
      if (t.stop && !(naming && group.length === 1 && /^(?:name|title)$/.test(tokens[i - 1].word))) {
        flush();
        if (t.reset || /^(?:make|build|include|add|give|let|i)$/.test(w)) denied = false;
        else if (denied && !/^(?:or|nor)$/.test(w)) denied = 'unclear';
      }
      if (/^(?:named|called|title|name)$/.test(w)) {
        flush();
        naming = true;
      }
      const item = naming ? null : match(tokens, i);
      if (denied && item?.entry.type === 'kind' &&
          (t.stop || denied === 'unclear' || /^(?:in|for|my|free)$/.test(tokens[i - 1]?.word))) {
        flush();
        denied = false;
      }
      const recipient = w === 'with' && hasTrade &&
        /^(?:my|their|your|other|one|each|friends?|users?|players?|others?|people|npcs?|bots?|a|an|the)$/.test(tokens[i + 1]?.word);
      const pair = w === 'and' && ((hasTrade && /^(?:pets?|eggs?|coins?|items?|skins?|weapons?|swords?|gems?)$/.test(tokens[i + 1]?.word)) ||
        (/^(?:buy|buying)$/.test(tokens[i - 1]?.word) && /^(?:sell|selling)$/.test(tokens[i + 1]?.word)));
      if (!item && joins.test(w) && !recipient && !pair) {
        const exception = w === 'but' && /^(?:anything|everything|all)$/.test(tokens[i - 1]?.word);
        flush();
        if (!/^(?:and|&|or|nor)$/.test(w)) denied = exception;
        i++;
        continue;
      }
      if (naming) {
        group.push({ start: i, end: i + 1, type: 'name' });
        i++;
        continue;
      }
      if (!item && negative.test(w)) {
        // "Pets cannot be traded" is one exclusion. "Obby without pets" is two parts.
        if (group.length && !denied &&
            (/^(?:no|without|exclude|excluding|except|disable|ban|avoid|skip|omit|remove|zero|non)$/.test(w) ||
             group.some(u => u.type === 'kind'))) flush();
        denied = true;
      }
      if (afterNegative.test(w) || (w === 'free' && hasTrade)) denied = true;
      if (tradeWord.test(w)) hasTrade = true;
      group.push({ start: i, end: item ? item.end : i + 1, ...(item ? item.entry : { type: 'word' }) });
      i = group[group.length - 1].end;
    }
    flush();
    return groups;
  }

  function fragments(tokens) {
    const spans = [];
    const wordOf = unit => tokens[unit.start].word;
    function push(group, type) {
      if (!group.length) return;
      let first = 0;
      while (first < group.length && group[first].type === 'word' && lead.test(wordOf(group[first]))) {
        if (type === 'trade' && wordOf(group[first]) === 'player') break;
        first++;
      }
      if (first === group.length) return;
      let last = group.length - 1;
      while (last > first && /^(?:a|an|the)$/.test(wordOf(group[last]))) last--;
      const start = group[first].start, end = group[last].end;
      if (group[first].type === 'name') type = 'name';
      spans.push({ start, end, type });
    }
    function details(group) {
      if (!group.length) return;
      if (group.some(u => u.type !== 'name' && (tradeWord.test(wordOf(u)) || salesWord.test(wordOf(u))))) {
        const phrase = tokens.slice(group[0].start, group[group.length - 1].end).map(t => t.word).join(' ');
        if (tradeRequest(phrase)) return push(group, 'trade');
      }
      // Only a complete match can use a feature rule. "Saving players" might
      // mean rescuing them, and selling to another player is a trade.
      let start = 0;
      while (start < group.length && group[start].type === 'word' && lead.test(wordOf(group[start]))) start++;
      if (start === group.length - 1 && group[start].type === 'business') {
        spans.push(group[start]);
      } else if (group.slice(start).every(u => u.type === 'feature')) {
        for (let j = start; j < group.length; j++) spans.push(group[j]);
      } else {
        push(group, 'other');
      }
    }
    for (const { units, denied } of clauses(tokens)) {
      if (denied) {
        push(units, denied === 'unclear' ? 'other' : 'negative');
        continue;
      }
      let start = 0;
      for (let j = 0; j < units.length; j++) {
        const unit = units[j];
        if (unit.type !== 'kind' && unit.type !== 'look') continue;
        if (unit.type === 'look') {
          const before = units[j - 1], after = units[j + 1];
          if ((before && /^(?:swim|swimming|breathe|breathing|fight|fighting|dive|diving|walk|run)$/.test(wordOf(before))) ||
              (after && /^(?:swim|swimming|breathing|combat|physics|fighting|trading|driving)$/.test(wordOf(after)))) continue;
        }
        details(units.slice(start, j));
        spans.push(unit);
        start = j + 1;
      }
      details(units.slice(start));
    }
    return spans;
  }

  function evaluate(span, count, business) {
    switch (span.type) {
      case 'kind':
        if (count > 1) return verdict('ask', 'Choose a game', 'Empire asks which kind of game you mean.', changes, 'Two kinds of game in one sentence ask which one.');
        if (span.possible) return verdict('ask', span.name, 'This listed game might be close, but the live check needs to confirm it.', home, span.name);
        if (span.business) return verdict('built', span.name, span.business, changes, span.business);
        return verdict('built', span.name, listed, home, span.name);
      case 'trade':
        return verdict('skipped', 'Player trading', 'Empire leaves player trading out of every game.', home, trading);
      case 'business':
        if (business && (!business.business || business.business === span.quote)) {
          return verdict('built', 'Tycoon business', span.quote, changes, span.quote);
        }
        return ask();
      case 'negative':
        return verdict('ask', 'Leave this out', 'You asked to leave this out, so the sample won’t count it as a missing feature.', changes, 'saying you do not want it does not add it.');
      case 'look':
        return verdict('adapted', 'Tropical look', 'Empire uses a tropical look for underwater ideas.', changes, 'An underwater idea no longer picks a random theme. It uses the closest look we can build, tropical, and the preview says so.');
      case 'feature':
        if (span.quote === always && count === 1) {
          return verdict('built', span.title, 'Empire includes this in every game.', home, always);
        }
        return verdict('ask', span.title, 'Empire lists this feature, but the live check can tell you if it fits your game.', span.page, span.quote);
      default: return ask();
    }
  }

  function check(input) {
    const text = typeof input === 'string' ? input : '';
    const out = { kind: null, parts: [], counts: { built: 0, adapted: 0, skipped: 0, ask: 0 }, note: null };
    function add(start, end, answer) {
      out.parts.push({ start, end, text: text.slice(start, end), ...answer });
      out.counts[answer.mark]++;
    }
    function finish(message) {
      out.note = label + '. ' + message;
      return out;
    }
    if (!text.trim()) return finish('Write a game idea to try it.');
    if (markup.test(text)) {
      add(0, text.length, ask());
      return finish('Try the idea in plain words.');
    }
    const tokens = words(text);
    const sample = tokens.length <= 32 && samples.get(tokens.map(t => t.word).join(' '));
    if (sample) {
      out.kind = { id: sample.id, name: kinds.get(sample.id).name, mark: 'built' };
      let cursor = 0;
      for (const [phrase, mark, title, why, quote] of sample.rows) {
        const parts = phrase.split(' ');
        while (tokens[cursor].word !== parts[0]) cursor++;
        const start = tokens[cursor].start;
        cursor += parts.length;
        add(start, tokens[cursor - 1].end, verdict(mark, title, why, facts, quote));
      }
      return finish('These results came from one real build of this idea.');
    }

    const spans = fragments(tokens);
    const matches = spans.filter(s => s.type === 'kind');
    const ids = new Set(matches.map(s => s.id));
    const possible = matches.length > 0 && matches.every(s => s.possible);
    const business = matches.length === 1 && matches[0].id === 'tycoon' ? matches[0] : null;
    if (ids.size === 1) {
      const [id] = ids;
      out.kind = { id, name: kinds.get(id).name, mark: possible ? 'ask' : 'built' };
    }
    for (const span of spans) {
      const count = span.type === 'feature' && possible ? 0 : ids.size;
      let end = tokens[span.end - 1].end;
      if (span.type === 'name' && /["'”’]/.test(text.charAt(end))) end++;
      add(tokens[span.start].start, end, evaluate(span, count, business));
    }
    if (!out.parts.length) add(0, text.length, ask());
    if (ids.size > 1) {
      return finish(/\bjust\s+build\s+it\b/i.test(text)
        ? 'You named several kinds of game. “Just build it” skips the question, but this sample can’t choose.'
        : 'You named several kinds of game. Empire asks which one you want.');
    }
    if (tokens.length === 1 && /[\p{L}\p{N}]/u.test(tokens[0].word)) {
      return finish('For a one-word idea, Empire offers a few directions to choose from.');
    }
    if (!out.kind) return finish('This sample found no matching game type. The free live check can look for the closest kind.');
    return finish(out.counts.ask ? unknown : 'The free live check reads your idea before you build.');
  }

  // A version is the route for an edit. An ask mark on that route means the
  // actual game must be checked first. Nothing here inspects or edits a file.
  function unsure() {
    return { result: 'ask', ...verdict('ask', 'Check this change', 'This sample can’t tell if this change works on your game.') };
  }

  function editOne(request) {
    const response = (result, mark, title, why, quote, page = tools) =>
      ({ result, ...verdict(mark, title, why, page, quote) });
    const version = (title, why, quote, page) => response('version', 'built', title, why, quote, page);
    const conditional = (title, why, quote, page) => response('version', 'ask', title, why, quote, page);
    const refused = (title, why, quote, page) => response('nothing', 'skipped', title, why, quote, page);
    const s = request.replace(/^(?:(?:please|then|also|can you|could you|and) )+/, '');
    if (!s || /\b(?:no|never|not|without|don't|dont|can't|disable|exclude|avoid|stop|ban)\b/.test(s)) return unsure();
    if (/^(?:start over|start again from scratch)$/.test(s)) {
      return response('new-game', 'adapted', 'Start a new game', 'Starting over creates a new game.', 'Start over is a new game.', changes);
    }
    if (/^(?:(?:change|switch|replace|set) (?:the |its |my )?(?:game )?(?:theme|genre|type)\b|(?:turn|convert|change|transform) (?:it|this|(?:the |my |this )?game) (?:in)?to (?:a |an )?.+ game$|(?:give it|use|choose) a new theme$)/.test(s) ||
        /^(?:turn|convert|change|transform|make) (?:it|this|(?:the |my |this )?game) (?:(?:in)?to )?(?:a |an )?/.test(s) && isKindChange(s)) {
      return response('new-game', 'adapted', 'Start a new game', 'Changing the theme or kind of game starts a new game.', 'A new theme or game type is a new game: use build_game for that.');
    }
    if (tradeRequest(s) && !/^(?:remove|take out|rename|call|hide|show|delete|turn off)\b/.test(s)) {
      return refused('No player trading', 'Empire never adds player trading, so nothing starts.', '"Add trading." Trading is not added. Your AI says so, and nothing starts.');
    }
    if (/\bicon(?:s)?\b/.test(s) && /\b(?:colou?r|recolou?r|blue|red|green|pink|gold|golden|yellow|white|black|orange|purple|brown|gray|grey|teal|cyan|magenta)\b/.test(s)) {
      return refused('Icon color stays', 'Empire doesn’t change the icon color.', 'An icon colour is not changed.', changes);
    }
    if (/^(?:rename|call|name|change the name of|change) (?:(?:a|an|the|my|first|second) )?(?:zone|item)s?\b/.test(s) &&
        !/\b(?:price|cost|costs|robux)\b/.test(s)) {
      return refused('Name stays', 'Empire doesn’t rename zones or items.', 'A zone or an item is not renamed.');
    }
    if (/^(?:rename|call|name|change the name of|change) (?:the |my )?(?:(?:game|game title|title|currency|coins?|cash|gems|store|shop)|(?:[\p{L}\p{N}]+ ){0,4}(?:button|screen)) (?:to |as )?[\p{L}\p{N}]+(?: [\p{L}\p{N}]+){0,7}$/u.test(s) &&
        !/\b(?:price|cost|costs|robux|icon|theme|color|colour|size)\b/.test(s) &&
        (/^(?:call|name) /.test(s) || / to /.test(s)) &&
        !/^change (?:the |my )?game to /.test(s)) {
      return version('New name', 'Empire can rename the game, a currency, a button or a screen in a new version.', 'Rename the game title, a currency, a button or a screen, as a new version.');
    }
    if (/^(?:hide|show) (?:the )?(?:(?:rebirth|gifts?|store|shop|settings)(?: and (?:rebirth|gifts?|store|shop|settings))?|(?:[a-z0-9]+ ){1,5}(?:button|screen)s?)$/.test(s)) {
      return conditional('Button or screen', 'Empire can show or hide a button or screen if your game has it.', 'its currencies, Robux prices, UI buttons and screens');
    }
    if (/^(?:(?:make|set|change|turn|switch) (?:it |the (?:map|game|time|time of day) |to )?(?:to )?)?(?:day|daytime|night|nighttime|night time|day time)$/.test(s)) {
      return version('Time of day', 'Empire can change the time of day in a new version.', "for simple requests, message in plain English ('make it harder', 'double the coins', 'make it night')");
    }
    if (/^(?:flatter (?:land|ground|terrain)|flatten (?:the )?(?:land|ground|terrain|map)|make (?:the )?(?:land|ground|terrain|map) flat(?:ter)?)$/.test(s)) {
      return response('ask', 'ask', 'Depends on the map', 'Some maps shape their own land, so Empire couldn’t flatten the ground in its example.', 'This kind of map shapes its own land.', home);
    }
    if (/^(?:(?:add|place|put|build) (?:a |the )?(?:bank|police station|fire station|hospital|school|casino|cafe)(?: (?:in|to|on) (?:the )?(?:north|south|east|west)(?: part| side)?)?|replace (?:the )?fire station with a bank)$/.test(s)) {
      return conditional('Change the map', 'Empire can add the building if there’s room in that part of the map.', "'add a bank in the north', 'replace the fire station with a bank'");
    }
    if (/^(?:add a river|(?:add|put) a lake near (?:the )?spawn|more trees in the north|clear the trees in the middle)$/.test(s)) {
      return s.startsWith('clear')
        ? conditional('Clear trees', 'Empire removed trees in its example, but your map may be different.', '180 trees, plants, rocks outdone', home)
        : conditional('Change the map', 'Empire lists this change, but your map needs to have room for it.', "'add a river', 'more trees in the north', 'put a lake near the spawn'");
    }
    if (/^(?:make it harder|double the coins)$/.test(s)) {
      return version('Change the game', 'Empire lists this change as an example of a new version.', "for simple requests, message in plain English ('make it harder', 'double the coins', 'make it night')");
    }
    if (/^(?:(?:make |let )?(?:new )?players? starts? with \d+ [a-z]+|set (?:the )?starting (?:amount|coins|cash|gems) to \d+(?: [a-z]+)?|start with \d+ (?:coins|gems|cash))$/.test(s)) {
      return conditional('Starting amount', 'Empire can set a starting amount for a currency your game uses.', "Set a currency's name and how much a new player starts with, as a new version.");
    }
    if (/^(?:(?:make |set |change )?(?:the )?(?:(?:price|cost) of )?(?:(?:zone|door|item) \d+|rebirth|vip|2x cash) (?:costs? |price |to |price to |cost to )?\d+(?: coins| gems| robux)?|(?:make|set) (?:the )?(?:[a-z0-9]+ ){1,4}(?:to |cost )?\d+ robux)$/.test(s)) {
      return conditional('Change a price', 'Empire can change this price only if your game already has it.', 'Set one Robux item\'s price, or one in-game cost this game already has, as a new version.');
    }
    const system = /^(add|include|enable|remove|take out|turn off|delete) (?:a |an |the )?(.+)$/.exec(s);
    if (system) {
      const tokens = words(system[2]), found = match(tokens, 0);
      if (found && found.end === tokens.length && found.entry.type === 'feature') {
        if (/^(?:remove|take out|turn off|delete)$/.test(system[1])) {
          return conditional('Remove a feature', 'Empire can remove it unless the game needs it to work.', 'Remove one system from a finished game, as a new version. A system that is part of how the game works stays.');
        }
        return conditional('Add a feature', 'Empire can add this only if your game supports it.', 'If several systems match, or this game cannot take that system, nothing is queued.');
      }
    }
    return unsure();
  }

  function isKindChange(s) {
    const tokens = words(s);
    return tokens.some((_, i) => {
      const found = match(tokens, i);
      return found && found.entry.type === 'kind' && found.end === tokens.length;
    });
  }

  function edit(input) {
    const text = typeof input === 'string' ? input : '';
    if (markup.test(text)) return unsure();
    const requests = text.toLowerCase().replace(/’/g, "'").replace(/(\d),(?=\d{3}\b)/g, '$1')
      .replace(/[^\S\r\n]+/g, ' ')
      .split(/[.,;!\r\n?&]+|\b(?:and then|then|plus)\b|\band\b(?= (?:please |also )?(?:make|add|set|change|hide|show|call|rename|remove|turn|switch|start|give|replace|flatten|clear|flatter|daytime|night|players|zone|enable|disable|delete|put|include|double|more|use|convert)\b)/)
      .map(s => s.trim()).filter(Boolean);
    // A shared verb in "add pets and trading" still describes two changes.
    const answers = [];
    const one = words => Object.assign(editOne(words), { words });
    let verb = '';
    for (const request of requests) {
      const instruction = request.replace(/^(?:and |then |also |please )+/, '');
      const command = /^(add|include|enable|remove|delete|hide|show) (.+)$/.exec(instruction);
      if (command) verb = command[1];
      const nouns = (command ? command[2] : instruction).split(/ and /);
      if (command || (verb && nouns.every(isEditObject))) {
        for (const noun of nouns) answers.push(one(verb + ' ' + noun));
      } else if (nouns.length > 1 && !/^(?:rename|name|call) /.test(instruction) &&
                 editOne(nouns[0]).result !== 'ask') {
        for (const noun of nouns) answers.push(one(noun));
        verb = '';
      } else {
        answers.push(one(request));
        verb = '';
      }
    }
    const index = Math.max(0, answers.findIndex(a => a.result !== 'ask'));
    const first = answers.splice(index, 1)[0] || unsure();
    if (answers.length) first.others = answers;
    return first;
  }

  function isEditObject(noun) {
    const name = noun.replace(/^(?:a|an|the) /, '');
    if (/^(?:trading|pet trading|player trading|gifts?|store|shop|settings|rebirth)$/.test(name)) return true;
    const tokens = words(name), found = match(tokens, 0);
    return !!found && found.entry.type === 'feature' && found.end === tokens.length;
  }

  const api = { label, check, edit };
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else root.EmpireCheck = api;
})(typeof globalThis === 'object' ? globalThis : this);
