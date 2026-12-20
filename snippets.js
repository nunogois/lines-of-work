// Display-only JavaScript. Each example row holds the arguments followed by the expected result.
// Keep these as readable functions so the editor and the executable checks share one source.
const projectSnippets = {
  'Café Menu Page': [
    [function soup(day) {
      // Yesterday's special. Again.
      if (day === "Fri") {
        return "Chowder";
      }
      return "Tomato";
    }, ['Fri','Chowder'], ['Mon','Tomato']],
    [function menuPrice(cents) {
      // Tap water survived the price hike.
      if (!cents) return "Free";
      return "$" + (cents / 100).toFixed(2);
    }, [0,'Free'], [350,'$3.50']],
  ],
  'Cat Shelter Gallery': [
    [function portrait(cat) {
      // Bert declined the photo shoot.
      return cat.photo || "paw.png";
    }, [{name:'Bert'},'paw.png'], [{photo:'pip.jpg'},'pip.jpg']],
    [function caption(cat) {
      // He prefers "vintage".
      const tag = cat.age >= 10 ? "Senior" : "Cat";
      return tag + ": " + cat.name;
    }, [{name:'Bert',age:17},'Senior: Bert'], [{name:'Pip',age:2},'Cat: Pip']],
  ],
  'Pizza Order Form': [
    [function slices(size) {
      // Sharing is a client-side decision.
      return size === "large" ? 12 : 8;
    }, ['large',12], ['small',8]],
    [function extras(toppings) {
      // Pineapple is a policy issue.
      const count = toppings.length;
      return Math.max(0, count - 2);
    }, [['ham','pineapple'],0], [['ham','olive','onion'],1]],
  ],
  'Salon Booking Form': [
    [function fits(start, mins, close) {
      // A trim is never five minutes.
      return start + mins <= close;
    }, [900,60,960,true], [945,30,960,false]],
    [function stylist(name) {
      return name?.trim() || "First available";
    }, ['  Jo ','Jo'], ['', 'First available']],
  ],
  'Pub Quiz Widget': [
    [function mark(guess, key) {
      // Shouting earns no extra points.
      return guess.trim().toLowerCase()
        === key.toLowerCase();
    }, [' OSLO ','Oslo',true], ['Paris','Oslo',false]],
    [function points(right, joker) {
      return right * (joker ? 2 : 1);
    }, [4,true,8], [0,true,0]],
  ],
  'Lost & Found Board': [
    [function matches(item, query) {
      return item.toLowerCase()
        .includes(query.toLowerCase());
    }, ['Blue keys','KEY',true], ['Hat','keys',false]],
    [function label(name) {
      // "My dignity" is still missing.
      return name.trim() || "Mystery item";
    }, ['  ','Mystery item'], [' Shoe ','Shoe']],
  ],
  'Pixel Pet': [
    [function feed(hunger, bites) {
      // The bowl is not a bottomless pit.
      return Math.max(0, hunger - bites);
    }, [4,2,2], [1,9,0]],
    [function mood(hunger, asleep) {
      if (asleep) return "Zzz";
      return hunger > 5 ? "Hangry" : "Happy";
    }, [8,true,'Zzz'], [9,false,'Hangry']],
  ],
  'Study Timer': [
    [function remaining(end, now) {
      return Math.max(0, end - now);
    }, [90,30,60], [30,90,0]],
    [function breakTime(round) {
      // Round zero was breakfast.
      return round > 0 && round % 4 === 0
        ? 15 : 5;
    }, [4,15], [1,5]],
  ],
  'Weather Widget': [
    [function celsius(f) {
      return Math.round((f - 32) * 5 / 9);
    }, [32,0], [68,20]],
    [function pack(rain, wind) {
      // Umbrellas have a flight speed.
      if (rain < 0.4) return "Shades";
      return wind > 30 ? "Coat" : "Umbrella";
    }, [0.8,46,'Coat'], [0.5,4,'Umbrella']],
  ],
  'Meme Generator': [
    [function headline(text) {
      return text.trim().toUpperCase();
    }, [' me at 3am ','ME AT 3AM'], ['ok','OK']],
    [function fontSize(chars) {
      // Less essay, more cat.
      const px = 900 / Math.max(1, chars);
      return Math.min(72, Math.floor(px));
    }, [4,72], [30,30]],
  ],
  'Recipe Roulette': [
    [function pick(recipes, roll) {
      // Another night of cereal.
      if (!recipes.length) return "Cereal";
      return recipes[Math.floor(roll * recipes.length)];
    }, [[],0,'Cereal'], [['Soup','Pie'],0.7,'Pie']],
    [function portions(grams, guests) {
      return guests > 0 ? grams / guests : 0;
    }, [600,3,200], [90,0,0]],
  ],
  'Retro Guestbook': [
    [function signedBy(name) {
      // Anonymous is our most loyal fan.
      return name.trim() || "Anonymous";
    }, ['  ','Anonymous'], [' Neo ','Neo']],
    [function counter(visits) {
      return String(visits).padStart(6, "0");
    }, [42,'000042'], [1234567,'1234567']],
  ],
  'Playlist Shuffler': [
    [function nextTrack(tracks, last) {
      // Random, but please sound random.
      return tracks.find(id => id !== last)
        ?? tracks[0] ?? null;
    }, [[7,8],7,8], [[7],7,7]],
    [function randomIndex(size, roll) {
      return size ? Math.floor(size * roll) : -1;
    }, [10,0.42,4], [0,0.2,-1]],
  ],
  'Pocket Arcade': [
    [function highScore(best, score) {
      // Little brothers get no exceptions.
      return Math.max(best, score);
    }, [900,7,900], [900,901,901]],
    [function extraLives(coins) {
      return Math.floor(coins / 100);
    }, [99,0], [205,2]],
  ],
  'Homework Bot': [
    [function overdue(sent, due) {
      // The dog has no upload privileges.
      return sent > due;
    }, [10,10,false], [11,10,true]],
    [function hint(tries) {
      if (!tries) return "Give it a go";
      return tries < 3 ? "Check units" : "Ask for help";
    }, [0,'Give it a go'], [4,'Ask for help']],
  ],
  'Campus Social Network': [
    [function mutual(a, b) {
      return new Set(a.filter(id => b.includes(id))).size;
    }, [[2,3],[3,4],1], [[1,1],[1],1]],
    [function canPost(user) {
      // Even the dean has to join.
      return user.member && !user.muted;
    }, [{member:true,muted:true},false], [{member:true},true]],
  ],
  'Coffee Loyalty App': [
    [function freeCups(stamps) {
      // Buy ten, develop a habit.
      return Math.floor(stamps / 10);
    }, [9,0], [20,2]],
    [function nextReward(stamps) {
      return 10 - stamps % 10;
    }, [8,2], [10,10]],
  ],
  'Shift Planner': [
    [function overlaps(a, b) {
      return a.start < b.end && b.start < a.end;
    }, [{start:1,end:3},{start:3,end:6},false], [{start:1,end:5},{start:3,end:6},true]],
    [function shiftHours(start, end) {
      // Midnight is not a resignation.
      return (end - start + 24) % 24;
    }, [22,6,8], [9,17,8]],
  ],
  'Table Booker': [
    [function seats(party, tables) {
      // Nobody sits on the piano.
      const fits = tables.filter(n => n >= party);
      return fits.length ? Math.min(...fits) : null;
    }, [3,[6,2,4],4], [9,[2,4],null]],
    [function holdUntil(now, minutes) {
      return now + minutes * 60000;
    }, [0,15,900000], [120,0,120]],
  ],
  'Invoice Generator': [
    [function subtotal(items) {
      // All amounts in cents. We learned.
      return items.reduce((sum, item) =>
        sum + item.qty * item.cents, 0);
    }, [[{qty:3,cents:125}],375], [[],0]],
    [function invoiceId(n) {
      return "INV-" + String(n).padStart(4, "0");
    }, [7,'INV-0007'], [12345,'INV-12345']],
  ],
  'Shopfront': [
    [function available(stock, held) {
      return Math.max(0, stock - held);
    }, [5,4,1], [1,3,0]],
    [function stockLabel(left) {
      // "Only 862 left!" tested poorly.
      if (!left) return "Sold out";
      return left < 4 ? "Low stock" : "In stock";
    }, [862,'In stock'], [0,'Sold out']],
  ],
  'Bike Rental': [
    [function billable(mins) {
      return Math.ceil(mins / 15);
    }, [15,1], [16,2]],
    [function canRent(bike) {
      // Two wheels is a hard requirement.
      return bike.wheels === 2 && !bike.flat;
    }, [{wheels:1},false], [{wheels:2},true]],
  ],
  'Library Kiosk': [
    [function dueDay(today, loan) {
      return today + loan;
    }, [10,14,24], [365,7,372]],
    [function fine(daysLate) {
      // Fines stop at $5. Guilt doesn't.
      return Math.min(500, Math.max(0, daysLate) * 10);
    }, [-1,0], [80,500]],
  ],
  'Grocery Express': [
    [function bags(items) {
      return Math.ceil(items / 8);
    }, [9,2], [0,0]],
    [function packLast(item) {
      // Eggs go above the bowling balls.
      return item.fragile || item.frozen;
    }, [{fragile:true},true], [{frozen:false},false]],
  ],
  'Parking Meter': [
    [function blocks(minutes) {
      // Round up. Always. Love, Finance.
      return Math.ceil(minutes / 30);
    }, [30,1], [31,2]],
    [function expired(now, until) {
      return now >= until;
    }, [10,10,true], [9,10,false]],
  ],
  'Pet Hotel': [
    [function roomType(pet) {
      // The cat booked the entire floor.
      return pet === "cat" ? "Suite" : "Kennel";
    }, ['cat','Suite'], ['dog','Kennel']],
    [function meals(nights, pets) {
      return nights * pets * 2;
    }, [3,2,12], [1,1,2]],
  ],
  'Restaurant POS': [
    [function splitBill(cents, seats) {
      // Someone gets the spare penny.
      return Math.floor(cents / seats);
    }, [100,3,33], [400,2,200]],
    [function spareCents(cents, seats) {
      return cents % seats;
    }, [100,3,1], [400,2,0]],
  ],
  'Event Ticketing': [
    [function admit(ticket) {
      // Screenshots are not twins.
      return ticket.valid && !ticket.used;
    }, [{valid:true,used:true},false], [{valid:true},true]],
    [function seat(row, number) {
      return row.toUpperCase() + number;
    }, ['a',4,'A4'], ['B',12,'B12']],
  ],
  'Courier Tracker': [
    [function latest(scans) {
      return Math.max(...scans, 0);
    }, [[4,7,1],7], [[],0]],
    [function eta(minutes) {
      // "Outside" covers three postcodes.
      return minutes <= 0 ? "Arriving" : minutes + " min";
    }, [0,'Arriving'], [8,'8 min']],
  ],
  'Local Marketplace': [
    [function askPrice(cents) {
      return cents === 0 ? "Free" : "$" + (cents / 100).toFixed(2);
    }, [0,'Free'], [425,'$4.25']],
    [function autoReply(sold) {
      // Yes, it is still available.
      return sold ? "Sold" : "Still available";
    }, [false,'Still available'], [true,'Sold']],
  ],
  'Transit Pass': [
    [function transfer(elapsed) {
      return elapsed >= 0 && elapsed < 90;
    }, [89,true], [90,false]],
    [function fare(spent, price) {
      // A daily cap for scenic detours.
      return Math.min(price, Math.max(0, 800 - spent));
    }, [750,200,50], [800,200,0]],
  ],
  'City Services': [
    [function routeIssue(type) {
      // Potholes are not public pools.
      return type === "pothole" ? "Roads" : "Help desk";
    }, ['pothole','Roads'], ['noise','Help desk']],
    [function ticketNumber(id) {
      return "CITY-" + id;
    }, [12,'CITY-12'], [42,'CITY-42']],
  ],
  'Team Chat': [
    [function typing(name) {
      // Typing for 8 minutes. Sent "ok".
      return name + " is typing…";
    }, ["Jo","Jo is typing…"], ["Bo","Bo is typing…"]],
    [function badge(count) {
      return count > 99 ? "99+" : String(count);
    }, [13,"13"], [101,"99+"]],
  ],
  'Kanban Cloud': [
    [function canClose(open) {
      // Moving it to Done is the fun bit.
      return open === 0;
    }, [2,false], [0,true]],
    [function overLimit(cards, limit) {
      return cards > limit;
    }, [4,3,true], [3,3,false]],
  ],
  'Passwordless Login': [
    [function linkExpired(ageSeconds) {
      // One less sticky note.
      return ageSeconds >= 600;
    }, [599,false], [600,true]],
    [function mailHint(email) {
      return "…@" + email.split("@")[1];
    }, ["a@b.io","…@b.io"], ["jo@c.io","…@c.io"]],
  ],
  'Cloud Drive': [
    [function copyName(name) {
      // Backup of backup, final FINAL.
      return "Copy of " + name;
    }, ["CV","Copy of CV"], ["Copy of CV","Copy of Copy of CV"]],
    [function fits(bytes, free) {
      return bytes <= free;
    }, [10,10,true], [11,10,false]],
  ],
  'Billing Dashboard': [
    [function trialLeft(days) {
      // Free trials are very punctual.
      return Math.max(0, 14 - days);
    }, [10,4], [15,0]],
    [function seatCost(users, rate) {
      return users * rate;
    }, [2,500,1000], [0,500,0]],
  ],
  'A/B Test Lab': [
    [function variant(bucket) {
      // Both buttons are green again.
      return bucket < 50 ? "A" : "B";
    }, [49,"A"], [50,"B"]],
    [function rate(wins, views) {
      return views ? wins / views : 0;
    }, [1,4,0.25], [0,0,0]],
  ],
  'Support Bot': [
    [function handoff(attempts) {
      // Third "human" is the charm.
      return attempts >= 3;
    }, [2,false], [3,true]],
    [function position(ahead) {
      return ahead + 1;
    }, [0,1], [41,42]],
  ],
  'Recruiting Portal': [
    [function matches(years, needed) {
      // Five years of next year's tech.
      return years >= needed;
    }, [4,5,false], [5,5,true]],
    [function slots(hours) {
      return Math.floor(hours * 2);
    }, [1.5,3], [0,0]],
  ],
  'Log Explorer': [
    [function isError(status) {
      // Friday deploys get their own tab.
      return status >= 500;
    }, [503,true], [200,false]],
    [function maskAt(line) {
      return line.replaceAll("@", " [at] ");
    }, ["a@b","a [at] b"], ["ok","ok"]],
  ],
  'Spreadsheet Engine': [
    [function cell(row, col) {
      // Another birthday turned into rent.
      return col + row;
    }, [1,"A","A1"], [8,"AZ","AZ8"]],
    [function divide(a, b) {
      return b ? a / b : "#DIV/0!";
    }, [8,2,4], [5,0,"#DIV/0!"]],
  ],
  'Data Warehouse': [
    [function partition(date) {
      // Still no idea where aisle 4 is.
      return date.slice(0, 7);
    }, ["2026-03-01","2026-03"], ["2025-12-31","2025-12"]],
    [function batches(rows) {
      return Math.ceil(rows / 500);
    }, [501,2], [0,0]],
  ],
  'Ad Exchange': [
    [function eligible(views) {
      // Bought the shoes. Still seeing them.
      return views < 3;
    }, [2,true], [3,false]],
    [function wins(bid, floor) {
      return bid >= floor;
    }, [8,9,false], [9,9,true]],
  ],
  'Video Conference': [
    [function micLabel(muted) {
      // Yes, we can hear the blender.
      return muted ? "Unmute" : "Mute";
    }, [true,"Unmute"], [false,"Mute"]],
    [function gridWidth(people) {
      return Math.ceil(Math.sqrt(people));
    }, [4,2], [5,3]],
  ],
  'Enterprise Suite': [
    [function signedOff(votes) {
      // Needs approval to request approval.
      return votes >= 4;
    }, [3,false], [4,true]],
    [function initials(first, last) {
      return first[0] + last[0];
    }, ["Ada","Lovelace","AL"], ["Jo","Doe","JD"]],
  ],
  'SaaS for SaaS': [
    [function monthly(annual) {
      // We invoice the invoicing app.
      return annual / 12;
    }, [120,10], [0,0]],
    [function renewal(month) {
      return month % 12 + 1;
    }, [11,12], [12,1]],
  ],
  'Dungeon Crawler': [
    [function isTrap(chest) {
      // Mimics also count as furniture.
      return chest === "mimic";
    }, ["oak",false], ["mimic",true]],
    [function loot(gold, party) {
      return Math.floor(gold / party);
    }, [11,3,3], [1,2,0]],
  ],
  'Kart Racing': [
    [function finalLap(lap) {
      // Friendship ends on lap three.
      return lap === 3;
    }, [2,false], [3,true]],
    [function pickup(rank) {
      return rank > 4 ? "Rocket" : "Peel";
    }, [8,"Rocket"], [1,"Peel"]],
  ],
  'Cozy Farm': [
    [function barns(cows) {
      // Do not round cows.
      return Math.ceil(cows / 6);
    }, [6,1], [7,2]],
    [function harvest(days) {
      return days >= 4;
    }, [3,false], [4,true]],
  ],
  'Orbital Sandbox': [
    [function orbitDay(day, period) {
      // Pluto still gets a turn.
      return day % period;
    }, [366,365,1], [88,88,0]],
    [function gravity(mass, radius) {
      return mass / (radius ** 2);
    }, [8,2,2], [9,3,1]],
  ],
  'Tactics Arena': [
    [function steps(dx, dy) {
      // Diagonal is a premium feature.
      return Math.abs(dx) + Math.abs(dy);
    }, [-2,1,3], [0,0,0]],
    [function canMove(cost, ap) {
      return cost <= ap;
    }, [3,3,true], [2,1,false]],
  ],
  'Rhythm Studio': [
    [function grade(offsetMs) {
      // Blame the Bluetooth.
      if (Math.abs(offsetMs) <= 30) return "Perfect";
      return "Miss";
    }, [-25,"Perfect"], [45,"Miss"]],
    [function beatMs(bpm) {
      return 60000 / bpm;
    }, [120,500], [60,1000]],
  ],
  'City Builder': [
    [function capacity(lanes) {
      // One more lane should fix it.
      return lanes * 40;
    }, [2,80], [0,0]],
    [function rent(tiles, rate) {
      return tiles * rate;
    }, [3,20,60], [1,0,0]],
  ],
  'Physics Engine': [
    [function bounce(speed, spring) {
      // The floor filed a complaint.
      return -speed * spring;
    }, [-8,0.5,4], [6,1,-6]],
    [function fall(v, dt) {
      return v - 9.8 * dt;
    }, [0,1,-9.8], [5,0,5]],
  ],
  'Dragon Simulator': [
    [function tribute(sheep) {
      // Sheep are a unit of currency.
      return sheep * 50;
    }, [2,100], [0,0]],
    [function canFly(load) {
      return load <= 900;
    }, [900,true], [901,false]],
  ],
  'Open World RPG': [
    [function locked(questDone) {
      // This door is load-bearing.
      return !questDone;
    }, [true,false], [false,true]],
    [function questItem(id) {
      return id.startsWith("quest_");
    }, ["quest_key",true], ["spoon",false]],
  ],
  'Mod Marketplace': [
    [function modSlug(title) {
      // Yet another realistic potato.
      return title.toLowerCase().replaceAll(" ", "-");
    }, ["HD Spud","hd-spud"], ["Fog","fog"]],
    [function compatible(a, b) {
      return a.split(".")[0] === b.split(".")[0];
    }, ["1.2","1.5",true], ["1.0","2.0",false]],
  ],
  'Esports League': [
    [function points(wins, draws) {
      // No points for a nice chair.
      return wins * 3 + draws;
    }, [2,1,7], [0,1,1]],
    [function clinched(wins, bestOf) {
      return wins > bestOf / 2;
    }, [2,5,false], [3,5,true]],
  ],
  'Battle Royale': [
    [function winner(alive) {
      // The shrub is in the top ten.
      return alive === 1;
    }, [1,true], [2,false]],
    [function zone(radius) {
      return Math.max(5, radius / 2);
    }, [80,40], [6,5]],
  ],
  'VR Theme Park': [
    [function fitsRoom(width) {
      // Leave room for the real sofa.
      return width >= 2;
    }, [1.5,false], [2,true]],
    [function waitMin(ahead) {
      return Math.ceil(ahead / 8) * 3;
    }, [9,6], [0,0]],
  ],
  'Galactic MMO': [
    [function guildTag(name) {
      // Every guild is named Nova.
      return name.slice(0, 4).toUpperCase();
    }, ["Nova","NOVA"], ["Orbit","ORBI"]],
    [function shards(players) {
      return Math.ceil(players / 2000);
    }, [1,1], [2001,2]],
  ],
  'Cloud Gaming Platform': [
    [function frameMs(fps) {
      // Lag now available in 4K.
      return 1000 / fps;
    }, [50,20], [100,10]],
    [function quality(mbps) {
      return mbps >= 25 ? "4K" : "HD";
    }, [20,"HD"], [40,"4K"]],
  ],
  'Meeting Summarizer': [
    [function recap(vote) {
      // An hour saved in two words.
      return vote || "No decision";
    }, ["","No decision"], ["Ship","Ship"]],
    [function personMinutes(mins, people) {
      return mins * people;
    }, [60,8,480], [5,2,10]],
  ],
  'Fleet Dispatch': [
    [function available(vans, busy) {
      // Van 7 is getting coffee again.
      return Math.max(0, vans - busy);
    }, [8,7,1], [3,3,0]],
    [function eta(km, kph) {
      return Math.ceil(60 * km / kph);
    }, [5,30,10], [2,45,3]],
  ],
  'Robot Warehouse': [
    [function needsCharge(percent) {
      // The forklift has admin rights.
      return percent < 20;
    }, [19,true], [20,false]],
    [function bin(aisle, shelf) {
      return aisle + "-" + shelf;
    }, ["B",3,"B-3"], ["Z",9,"Z-9"]],
  ],
  'Railway Grid': [
    [function delay(due, arrival) {
      // On time in a nearby time zone.
      return Math.max(0, arrival - due);
    }, [60,75,15], [20,15,0]],
    [function nextTrain(minute) {
      return Math.ceil(minute / 15) * 15;
    }, [1,15], [30,30]],
  ],
  'Port Logistics': [
    [function stacks(crates) {
      // No, we can't stack the ships.
      return Math.ceil(crates / 4);
    }, [4,1], [5,2]],
    [function freeBerths(total, used) {
      return total - used;
    }, [4,2,2], [1,1,0]],
  ],
  'Ocean Mapping': [
    [function depth(echoSeconds) {
      // Still looking for my sunglasses.
      return echoSeconds * 1500 / 2;
    }, [2,1500], [0.5,375]],
    [function zone(meters) {
      return meters < 200 ? "Sunlit" : "Deep";
    }, [12,"Sunlit"], [400,"Deep"]],
  ],
  'Flight Scheduler': [
    [function boarding(takeoffMin) {
      // Add time for one last passenger.
      return takeoffMin - 30;
    }, [600,570], [90,60]],
    [function gate(terminal, n) {
      return terminal + String(n);
    }, ["C",3,"C3"], ["A",12,"A12"]],
  ],
  'Smart Power Grid': [
    [function balance(supply, load) {
      // Someone put the kettle on.
      return supply - load;
    }, [50,55,-5], [90,70,20]],
    [function peakHour(hour) {
      return hour >= 17 && hour < 20;
    }, [18,true], [20,false]],
  ],
  'Satellite Weather': [
    [function cloudy(cover) {
      // Remove thumb from lens.
      return cover >= 0.6;
    }, [0.8,true], [0.2,false]],
    [function celsius(kelvin) {
      return Math.round(kelvin - 273.15);
    }, [300,27], [270,-3]],
  ],
  'National Census': [
    [function residents(adults, kids) {
      // Imaginary friends file separately.
      return adults + kids;
    }, [2,3,5], [1,0,1]],
    [function district(code) {
      return code.slice(0, 2);
    }, ["0123","01"], ["9842","98"]],
  ],
  'Global Payments': [
    [function netCents(gross, fee) {
      // The fee also has a fee.
      return gross - fee;
    }, [100,3,97], [500,0,500]],
    [function currency(code) {
      return code.toUpperCase();
    }, ["eur","EUR"], ["jpy","JPY"]],
  ],
  'Automated Exchange': [
    [function spread(bid, ask) {
      // Robots also buy high.
      return ask - bid;
    }, [99,101,2], [5,5,0]],
    [function canMatch(bid, ask) {
      return bid >= ask;
    }, [10,12,false], [11,11,true]],
  ],
  'Internet Backbone': [
    [function loadRatio(used, cap) {
      // Mostly cat videos by weight.
      return used / cap;
    }, [2,8,0.25], [5,5,1]],
    [function packetLoss(sent, got) {
      return sent ? (sent - got) / sent : 0;
    }, [4,3,0.25], [0,0,0]],
  ],
  'Robot Parliament': [
    [function passed(yes, no) {
      // Toasters voted as a bloc.
      return yes > no;
    }, [42,41,true], [2,2,false]],
    [function quorum(seats) {
      return Math.floor(seats / 2) + 1;
    }, [10,6], [9,5]],
  ],
  'Predictive Mayor': [
    [function pollLead(a, b) {
      // Predicts a ribbon cutting.
      return a - b;
    }, [49,51,-2], [60,40,20]],
    [function forecast(votes, pctIn) {
      return Math.round(votes * 100 / pctIn);
    }, [40,50,80], [14,100,14]],
  ],
  'Digital Nation': [
    [function citizenId(n) {
      // Citizenship pending captcha.
      return "DN-" + String(n).padStart(4, "0");
    }, [7,"DN-0007"], [1234,"DN-1234"]],
    [function canVote(age) {
      return age >= 18;
    }, [17,false], [18,true]],
  ],
  'Autonomous City': [
    [function busDemand(riders) {
      // Rush hour is now all day.
      return Math.ceil(riders / 50);
    }, [51,2], [0,0]],
    [function lampOn(lux) {
      return lux < 20;
    }, [12,true], [45,false]],
  ],
  'Lunar Relay': [
    [function roundTrip(oneWayMs) {
      // Allow for awkward silences.
      return oneWayMs * 2;
    }, [1280,2560], [1300,2600]],
    [function nextSlot(seconds) {
      return Math.ceil(seconds / 30) * 30;
    }, [32,60], [90,90]],
  ],
  'Orbital Command': [
    [function orbits(mins, period) {
      // No parking over the equator.
      return Math.floor(mins / period);
    }, [180,90,2], [89,90,0]],
    [function heading(deg) {
      return (deg % 360 + 360) % 360;
    }, [-1,359], [361,1]],
  ],
  'Mars Habitat': [
    [function waterDays(liters, daily) {
      // Do not pause on tab blur.
      return Math.floor(liters / daily);
    }, [50,12,4], [0,5,0]],
    [function bunks(crew, beds) {
      return beds - crew;
    }, [4,6,2], [6,6,0]],
  ],
  'Solar Array': [
    [function watts(panels, output) {
      // Night shift is very quiet.
      return panels * output;
    }, [12,50,600], [8,0,0]],
    [function sunlight(angle) {
      return Math.max(0, Math.cos(angle));
    }, [0,1], [3,0]],
  ],
  'Asteroid Mining': [
    [function oreKg(tons, fraction) {
      // Rock sold separately.
      return tons * 1000 * fraction;
    }, [3,0.25,750], [8,0,0]],
    [function hauls(kg, capacity) {
      return Math.ceil(kg / capacity);
    }, [51,50,2], [0,50,0]],
  ],
  'Deep Space GPS': [
    [function distance(x, y, z) {
      // Recalculating. See you in 2040.
      return Math.hypot(x, y, z);
    }, [3,4,0,5], [0,0,6,6]],
    [function lightSeconds(km) {
      return Math.round(km / 299792.458);
    }, [300000,1], [0,0]],
  ],
  'Terraforming OS': [
    [function canPlant(soil, rain) {
      // Grass needs a planet first.
      return soil && rain;
    }, [true,false,false], [true,true,true]],
    [function coverage(green, land) {
      return Math.round(100 * green / land);
    }, [1,3,33], [2,2,100]],
  ],
  'Planetary Census': [
    [function worlds(rocky, gas) {
      // Moons insist on separate forms.
      return rocky + gas;
    }, [4,4,8], [2,0,2]],
    [function density(pop, area) {
      return pop / area;
    }, [30,6,5], [0,9,0]],
  ],
  'Climate Controller': [
    [function delta(goal, temp) {
      // Who touched the thermostat?
      return goal - temp;
    }, [21,23,-2], [19,18,1]],
    [function inRange(error) {
      return Math.abs(error) <= 1;
    }, [-1,true], [2,false]],
  ],
  'Quantum Network': [
    [function basis(bit) {
      // Please stop checking the box.
      return bit ? "X" : "Z";
    }, [1,"X"], [0,"Z"]],
    [function pairs(qubits) {
      return Math.floor(qubits / 2);
    }, [7,3], [8,4]],
  ],
  'Solar Patrol': [
    [function flareClass(label) {
      // The sun declined a warning.
      return label[0];
    }, ["X2","X"], ["M5","M"]],
    [function onDuty(hour) {
      return Math.floor(hour / 8) + 1;
    }, [7,1], [16,3]],
  ],
  'Earth Digital Twin': [
    [function tick(now, speed) {
      // This one has an undo button.
      return now + speed;
    }, [12,2,14], [12,0,12]],
    [function longitude(deg) {
      return ((deg + 180) % 360 + 360) % 360 - 180;
    }, [190,-170], [-190,170]],
  ],
  'World Government': [
    [function majority(votes, total) {
      // Monday is still under review.
      return votes > total / 2;
    }, [51,100,true], [4,8,false]],
    [function localHour(utc, offset) {
      return (utc + offset + 24) % 24;
    }, [23,3,2], [1,-4,21]],
  ],
  'Executive AI': [
    [function agenda(items) {
      // Automate the part where we nod.
      return items.slice(0, 3).join(", ");
    }, [["Tea","KPIs"],"Tea, KPIs"], [[],""]],
    [function delegate(owner) {
      return owner ?? "Intern";
    }, [null,"Intern"], ["CEO","CEO"]],
  ],
  'Human Override': [
    [function decision(human, bot) {
      // Deprecated. Still gets the last word.
      return human ?? bot;
    }, [false,true,false], [null,true,true]],
    [function needsReview(vote) {
      return vote == null;
    }, [null,true], [false,false]],
  ],
  'Planetary Defense AI': [
    [function track(name) {
      // Give the moon a permanent pass.
      return name !== "Moon";
    }, ["Moon",false], ["Rock",true]],
    [function alertLevel(distanceKm) {
      return distanceKm < 50000 ? "Watch" : "Quiet";
    }, [42000,"Watch"], [90000,"Quiet"]],
  ],
}

// Show one file from the project, even when the contract spans millions of lines.
function editorFile(name, replay, short) {
  const entries = projectSnippets[name].slice()
  if (replay) entries.reverse()
  if (short) entries.pop()
  const build = entries.map(([fn]) => fn.toString().replace(/^    /gm, '')).join('\n\n')
  const checks = entries.flatMap(([fn, ...examples]) => examples.map(row => {
    const args = row.slice(0, -1).map(value => JSON.stringify(value)).join(', ')
    return 'console.assert(\n  ' + fn.name + '(' + args + ') === ' + JSON.stringify(row.at(-1)) + '\n);'
  }))
  return { build, review: '\n\n' + checks.join('\n') }
}

if (typeof module !== 'undefined') module.exports = { projectSnippets, editorFile }
