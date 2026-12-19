// Contract order. Prompt, correct answer, alternatives, explanation.
// The offer saves a randomized answer position, including across reloads.
const projectQuestions = [
  // Café Menu Page
  [
    "Tea went up to $3. The menu says $2, the till says $3 and a man is pointing at both. What keeps them in sync?",
    "One price list for both",
    "A price list for each",
    "Change one price and both screens get it. The man can put his arms down.",
  ],
  // Cat Shelter Gallery
  [
    "Pickles got adopted! How do we keep his photo but stop taking applications?",
    "Mark him adopted",
    "Delete his photo",
    "A status changes where Pickles appears. His new family still gets to show everyone the photo.",
  ],
  // Pizza Order Form
  [
    "I ordered one pizza. The button still says Order. I’m about to become a catering business. What should it say once accepted?",
    "Order confirmed",
    "Try again",
    "Show that the order went through. A hungry customer is a very determined tester.",
  ],
  // Salon Booking Form
  [
    "The salon is closed on Sundays. What should Sunday look like on the booking page?",
    "Unavailable",
    "Available until checkout",
    "Show the rule before people plan their day around it. Even the hairdresser has plans.",
  ],
  // Pub Quiz Widget
  [
    "The quiz accepts “Paris” but rejects “paris”. Uppercase and lowercase should both work. What should we do?",
    "Accept both",
    "Require a capital P",
    "Compare the words in the same case. France will recover.",
  ],
  // Lost & Found Board
  [
    "Two students lost identical black umbrellas. Which detail helps them find the right one?",
    "Where it was found",
    "What colour it is",
    "Both are black. Only one was left in a lecture on paying attention.",
  ],
  // Pixel Pet
  [
    "My pixel hamster gets hungry while I’m away. What should the game remember?",
    "When I fed it",
    "When I named it",
    "Time since the last meal tells us how hungry it is. He’s called Greg, if that helps.",
  ],
  // Study Timer
  [
    "I set a ten-minute timer and lock my phone for six minutes. How long should be left when I unlock it?",
    "Four minutes",
    "Ten minutes",
    "The timer runs while the screen sleeps. Apparently so did you.",
  ],
  // Weather Widget
  [
    "The weather station stopped sending updates. What should we show?",
    "The last reading and its time",
    "0° right now",
    "No news is different from freezing news. People dress for this.",
  ],
  // Meme Generator
  [
    "I need to fix a typo in a meme tomorrow. How should the editor save it?",
    "Keep the caption editable",
    "Bake the words into the picture",
    "Keeping text separate saves you from painting over “Happy Brithday” one letter at a time.",
  ],
  // Recipe Roulette
  [
    "I picked vegetarian. When should the recipe wheel take out the meat dishes?",
    "Before it spins",
    "After I pick a winner",
    "Filter first so every possible winner works. Nobody wants to lose to a sausage three times.",
  ],
  // Retro Guestbook
  [
    "Gran signed the guestbook twice. Same name, different messages. How do we keep both?",
    "Save each as a new entry",
    "Replace her earlier entry",
    "Names can repeat. The second message is where she tells us who died.",
  ],
  // Playlist Shuffler
  [
    "A playlist has four songs. We want all four before any repeats. Which should the player pick from next?",
    "Songs it hasn’t played yet",
    "All four songs",
    "Cross each one off until the list is empty. Yes, even your favourite.",
  ],
  // Pocket Arcade
  [
    "The high score is 90. Your next game scores 40. What goes on the high-score board?",
    "90",
    "40",
    "Keep the bigger number. Your little brother can have the last turn.",
  ],
  // Homework Bot
  [
    "Zero is a valid maths answer. How do we tell “0” from “haven’t answered yet”?",
    "Leave unanswered boxes empty",
    "Start every box at zero",
    "A blank box means the student hasn’t answered. Zero might be their finest work.",
  ],
  // Campus Social Network
  [
    "There are three Sam Lees on campus. One changes their name. What should their friends list use to recognise them?",
    "A permanent account number",
    "Their current name",
    "Names change and collide. An account number follows the same Sam through all three bands.",
  ],
  // Coffee Loyalty App
  [
    "One stamp per purchase. Two coffees, two receipts. The till sends each receipt twice. How many stamps should the app give?",
    "Two, one per receipt number",
    "One, one per drink type",
    "Four, one per message",
    "A receipt number identifies a sale. Two coffees before nine is a personal matter.",
  ],
  // Shift Planner
  [
    "Alex and Jo swap shifts. Jo’s change fails. Which result leaves the rota valid?",
    "Keep both original shifts",
    "Save just Alex’s change",
    "Remove both shifts",
    "Save the swap as one change. Otherwise the person opening on Saturday is a locked door.",
  ],
  // Table Booker
  [
    "A table is booked from 7 to 8. No cleanup time. Which 45-minute booking fits?",
    "8 to 8:45",
    "6:30 to 7:15",
    "7:45 to 8:30",
    "Meeting at the boundary is fine. Sharing the table for fifteen minutes requires introductions.",
  ],
  // Invoice Generator
  [
    "A customer moved in June. In July they download an exact copy of their May invoice. Which address goes on it?",
    "The one on the May invoice",
    "Their July address",
    "Their most recent delivery address",
    "Keep the original details with the invoice. Moving house shouldn’t rewrite May.",
  ],
  // Shopfront
  [
    "Two people see one mug left. What actually stops both buying it?",
    "Check and reserve it in one step",
    "Refresh stock before checkout",
    "Hide Buy after a sale",
    "Both screens can see one mug. Only one reservation can change the stock from one to zero.",
  ],
  // Bike Rental
  [
    "A bike leaves at 23:58 and comes back at 00:03 the next day. What gives the right rental time?",
    "Subtract dates and times together",
    "Subtract just the clock times",
    "Count the dates touched",
    "It’s five minutes. Charging for two days would make this a very expensive kebab.",
  ],
  // Library Kiosk
  [
    "The library has three copies of the same book. Which number tells us who borrowed the one with jam on page 12?",
    "The sticker on that copy",
    "The book’s ISBN",
    "The author’s library number",
    "An ISBN can cover thousands of copies. The jam is local.",
  ],
  // Grocery Express
  [
    "Bananas cost $1.20 per kilo. The scale reports 750 grams. What should the till charge?",
    "$0.90",
    "$1.20",
    "$9.00",
    "750 grams is three quarters of a kilo. The scale has weighed the bananas, so put the calculator down.",
  ],
  // Parking Meter
  [
    "Parking expires at 14:30. At 14:10 I add 30 minutes to that ticket. When should the new ticket expire?",
    "15:00",
    "14:40",
    "14:50",
    "Add time to the valid ticket. I’ve already paid for the twenty minutes I spent finding the app.",
  ],
  // Pet Hotel
  [
    "A kennel needs two hours of cleaning between dogs. One checks out at 11. Which is the earliest valid arrival?",
    "13:00",
    "11:00",
    "12:00",
    "The booking ends at eleven. The relationship between the carpet and the dog continues until one.",
  ],
  // Restaurant POS
  [
    "Three friends split a $10 bill in cents. How can the till charge exactly $10 and split it as evenly as possible?",
    "$3.34, $3.33, $3.33",
    "$3.33 each",
    "$3.34 each",
    "Divide the cents and assign the leftover penny once. Give it to the person who said “let’s just split it”.",
  ],
  // Event Ticketing
  [
    "A seat is held for five minutes. The buyer shuts the laptop. What reliably frees the seat?",
    "An expiry checked by the ticket service",
    "A message from the closing tab",
    "A timer running in the browser",
    "The laptop may never call back. The venue still has a show to sell.",
  ],
  // Courier Tracker
  [
    "Delivery update 9 arrives before update 8. Higher numbers mean later events. Which status should stay on screen?",
    "Update 9",
    "Update 8",
    "Whichever took longer to arrive",
    "Order by the courier’s sequence. The parcel is in your kitchen. It hasn’t gone back to Leeds.",
  ],
  // Local Marketplace
  [
    "A shop changes its price. Search keeps a separate copy. Which update fixes the stale result for everyone?",
    "Refresh the item in the search index",
    "Refresh the seller’s browser",
    "Update the checkout price only",
    "Update every place that serves a price. The man from the café is pointing again.",
  ],
  // Transit Pass
  [
    "A gate retries a tap after losing its connection. A family also uses one card for two trips. What identifies a duplicate?",
    "Same tap ID",
    "Same card number",
    "Same station and minute",
    "Retries keep the tap ID. The second child is a separate passenger, despite a striking resemblance.",
  ],
  // City Services
  [
    "Residents can type an address even when the map fails. How can we take pothole reports during a map outage?",
    "Save the address and place the pin later",
    "Require a pin before saving",
    "Save only the current map view",
    "Keep the report independent of the map. The hole will be there when the map comes back.",
  ],
  // Team Chat
  [
    "A chat saved messages 41 and 43 before going offline. The server replays everything after a number. Where should we resume?",
    "After 41, skipping the saved 43",
    "After 43, the highest saved number",
    "After 42, the first missing number",
    "Resume after the last unbroken stretch. Message 42 was “don’t send that yet”.",
  ],
  // Kanban Cloud
  [
    "Two people edit card version 7 offline. One saves version 8. How do we detect a conflict when the second edit arrives?",
    "Compare its starting version with 8",
    "Compare the lengths of both edits",
    "Check which laptop synced first",
    "Both edits started at 7. A late save could erase the first person’s work, including their request to stop doing that.",
  ],
  // Meeting Summarizer
  [
    "A meeting summary takes a minute. Refreshing the page should show progress without starting another summary. What should the page keep?",
    "The ID of the queued job",
    "The time the page last loaded",
    "A fresh job ID on each refresh",
    "One meeting gets one job. There are already enough ways to have the same meeting twice.",
  ],
  // Passwordless Login
  [
    "Two tabs redeem the same one-use link together. Which rule admits exactly one?",
    "Mark it used only if still unused, in one step",
    "Check first, then mark it after sign-in",
    "Disable the link in the first tab",
    "Both tabs can pass a separate check. One indivisible claim picks a winner.",
  ],
  // Cloud Drive
  [
    "A video upload stalls at 98%. Another device has the same file. What tells it which pieces still need sending?",
    "File ID and verified chunks on the server",
    "File name and percentage in the first tab",
    "Bytes the first device tried to send",
    "Sent and received are different. Ask the server which pieces it actually has.",
  ],
  // Billing Dashboard
  [
    "The dashboard can be a minute behind. Ten thousand people open it at nine. How do we total the invoices just once per minute?",
    "Refresh one shared total every minute",
    "Give each visitor a one-minute cache",
    "Recalculate whenever someone opens the tab",
    "One shared total serves the whole crowd. Apparently everyone checks the money before reading email.",
  ],
  // A/B Test Lab
  [
    "We’re testing two checkout designs. People switch devices but stay signed in. How do we keep them in the same group?",
    "Assign by account and experiment",
    "Assign by browser and experiment",
    "Assign by visit and experiment",
    "A new device gets a new browser history. The customer still remembers where you put Pay yesterday.",
  ],
  // Support Bot
  [
    "The support bot says the outage is over. It quotes a ticket from March. Which source should take priority?",
    "The current status of this incident",
    "The newest closed ticket with the same words",
    "The most common answer in past tickets",
    "A familiar symptom can have a new cause. “It worked in March” is a surprisingly poor apology.",
  ],
  // Recruiting Portal
  [
    "A job site promises “Application received” even if the review service is down. When is it safe to say that?",
    "Once it’s saved somewhere that survives a restart",
    "When the browser finishes sending",
    "When a worker starts reading it in memory",
    "A restart must leave something to review. It took her an hour to retype her CV under the attached CV.",
  ],
  // Log Explorer
  [
    "A log lists the service, time and message for each error. Which ordering groups each service’s errors in time order?",
    "Service, then time",
    "Time, then service",
    "Service, then message, then time",
    "Find the service first, then scan its times in order. Other services won’t interrupt with their own problems.",
  ],
  // Spreadsheet Engine
  [
    "Spreadsheet cell B uses A. C uses B. D uses A and C. A changes. Which order recalculates each affected cell once with fresh values?",
    "B, C, D",
    "B, D, C",
    "D, C, B",
    "D needs the new C, and C needs the new B. This is also why the budget takes until Friday.",
  ],
  // Data Warehouse
  [
    "An import failed halfway. The supplier reordered the rows and corrected a price. How do we retry without duplicates?",
    "Match on supplier and product ID, then update",
    "Resume at the old row number",
    "Skip rows whose entire contents match",
    "A changed price is still the same product. Row numbers move and exact matches miss corrections.",
  ],
  // Ad Exchange
  [
    "An auction lasts 100 ms. Ranking takes 15 ms after bidding ends. A bidder asks for another 30 ms at 80 ms. What’s the latest safe cutoff for bids?",
    "85 ms from the start",
    "100 ms from the start",
    "110 ms from the start",
    "Reserve the last 15 ms for ranking. “Just a second” is ten auctions.",
  ],
  // Video Conference
  [
    "On a live call, video is three seconds behind the sound. Which video frame should we show next to catch up?",
    "A picture from the same moment as the sound",
    "The oldest unseen frame",
    "The sharpest frame still in the queue",
    "Match the voice you hear. Nobody needs a slow-motion replay of someone finding Unmute.",
  ],
  // Enterprise Suite
  [
    "Two companies both upload logo.png. Each can replace it. Which cache key keeps their current logos separate?",
    "Company ID, file name and revision",
    "File name and revision",
    "Company ID and file name forever",
    "The company separates owners. The revision separates old and new artwork. Both paid a fortune for the new shade of blue.",
  ],
  // SaaS for SaaS
  [
    "App calls gateway, gateway calls shop, shop calls bank. Each tries its next call up to three times in total. If every attempt fails, how many times can the bank be called?",
    "27",
    "9",
    "3",
    "Each layer multiplies the attempts below it. A shared retry limit keeps one bad morning from becoming everyone’s.",
  ],
  // Dungeon Crawler
  [
    "A dungeon has a path to the exit, but the only key is behind its own locked door. What should the map test track?",
    "Reachable rooms and keys collected",
    "Distance to the nearest key through any door",
    "Whether each lock has a matching key",
    "Start empty-handed. Open doors only with keys you can actually reach. The locksmith is on the other side.",
  ],
  // Kart Racing
  [
    "One kart gets 60 pictures a second, another gets 30. How can both move the same distance per second?",
    "Multiply speed by seconds since the last picture",
    "Move the same distance per picture",
    "Move twice as far per picture at 60",
    "Twice the pictures means half the time per step. A nicer phone should get you shinier puddles.",
  ],
  // Cozy Farm
  [
    "Carrots grow while the app is closed. Changing the phone clock must have no effect. What should the farm compare on reconnect?",
    "Server planting time and current server time",
    "Phone planting time and current server time",
    "Time the app spent open",
    "Use one trusted clock for both ends. Nobody gets a harvest by flying to Tokyo.",
  ],
  // Orbital Sandbox
  [
    "A moon jumps when the screen freezes for a second. The simulation is stable in small steps. How can it catch up without skipping time?",
    "Run several small steps for the missing time",
    "Take one step covering the whole pause",
    "Limit the pause to one small step",
    "Many small updates keep gravity changing as the moon moves. Throwing time away leaves the moon late.",
  ],
  // Tactics Arena
  [
    "Mud costs 3 moves per square, grass costs 1. You have 6 moves. Which trip fits?",
    "One mud and three grass",
    "Two mud and one grass",
    "Three mud",
    "Count the cost of entering each square. The shortest walk can still eat your entire afternoon.",
  ],
  // Rhythm Studio
  [
    "The screen freezes for half a second. The song keeps playing. Where should the next note appear when drawing resumes?",
    "At the current song position",
    "One picture past the last note drawn",
    "At the time since the player tapped Play, including buffering",
    "The music sets the beat. Both the screen and the Play button have been known to lie.",
  ],
  // City Builder
  [
    "A new bridge opens. Which previously fastest routes could now have a quicker alternative?",
    "Even trips starting and ending far from the bridge",
    "Only trips entirely on one riverbank",
    "Only trips starting at a bridge entrance",
    "A route from across town could now be faster via the bridge. None of the old routes had to touch either entrance.",
  ],
  // Physics Engine
  [
    "A ball starts left of a thin wall and ends right of it in one straight step. What reliably detects the hit?",
    "Check the entire path against the wall",
    "Check both ends of the step",
    "Also check the middle of the step",
    "The wall could be anywhere along the path. Three photographs still leave gaps.",
  ],
  // Dragon Simulator
  [
    "500 dragons share a shape but have different colors and positions. Which data can safely be shared unchanged?",
    "The shape alone",
    "The shape and position",
    "The shape and color",
    "Store the shape once. Give each dragon its own paint job and somewhere to stand.",
  ],
  // Open World RPG
  [
    "The next town takes 4 seconds to load. A horse gallops at 15 meters per second. How far ahead must loading start at minimum?",
    "60 meters",
    "45 meters",
    "75 meters",
    "Four seconds at fifteen meters per second buys sixty meters. Leave extra room for a horse with opinions.",
  ],
  // Mod Marketplace
  [
    "Fog needs Lighting. Lighting needs Sky. Music needs Sky. Which order works?",
    "Sky, Music, Lighting, Fog",
    "Sky, Fog, Lighting, Music",
    "Music, Sky, Lighting, Fog",
    "Sky comes first. Music can go anywhere after that. Fog must wait for Lighting.",
  ],
  // Esports League
  [
    "Match 8 sends score 4, then a correction to 3, then the old score again. Each update has a revision number. What goes in the standings?",
    "The score from the highest revision",
    "The last score received for each match",
    "The highest score for each match",
    "Keep the latest revision even when it lowers the score. Delivery order is a terrible referee.",
  ],
  // Battle Royale
  [
    "Players can see 100 meters away. The map uses 100-meter squares. Who might see a player standing near a corner?",
    "Players in the same and neighboring squares, including diagonals",
    "Only players in the same square",
    "Players in the same square and the four sharing an edge",
    "Two players can be a step apart across a diagonal. Check nearby squares, then measure distance.",
  ],
  // VR Theme Park
  [
    "A headset needs 90 pictures a second. Drawing takes 8 milliseconds. How much time is left per picture for everything else, roughly?",
    "3.1 milliseconds",
    "8.7 milliseconds",
    "11.1 milliseconds",
    "Divide 1,000 milliseconds by 90, then subtract 8. The rest of the theme park has three milliseconds to exist.",
  ],
  // Galactic MMO
  [
    "One square holds half the galaxy’s players. Each server runs one square. What spreads that crowd while keeping nearby players together?",
    "Split the busy square into smaller areas on separate servers",
    "Move the entire square to another identical empty server",
    "Add more servers for the empty squares",
    "Moving a whole crowd just moves the queue. Split the work where the crowd is.",
  ],
  // Cloud Gaming Platform
  [
    "A button press takes 35 ms to reach the game. Drawing takes 12 ms and the picture takes 45 ms to return. Which single change saves the most time?",
    "Cut both network trips by a quarter",
    "Halve drawing time",
    "Cut the return trip by a third",
    "A quarter of 80 saves 20 ms. The others save 6 and 15. Your jump may now happen before the pit.",
  ],
  // Fleet Dispatch
  [
    "Two dispatchers see the same free van. What prevents both promising it to a customer?",
    "Reserve only if still free in one indivisible step",
    "Refresh the list just before each promise",
    "Save both promises and keep the earlier one",
    "Checking and reserving must happen together. Even a very fast refresh leaves time for a second booking.",
  ],
  // Robot Warehouse
  [
    "Two robots each hold one aisle and need the other. Which rule prevents this standoff for every pair of aisles?",
    "Always claim aisles in increasing number order before entering",
    "Always claim the nearest aisle first",
    "Have both back up and retry every five seconds together",
    "A shared order prevents a circle of robots waiting on each other. Synchronized reversing is just choreography.",
  ],
  // Railway Grid
  [
    "A signal goes dark. A train may still be in the tunnel. What lets another train enter safely?",
    "Independent confirmation the tunnel is empty and reserved for it",
    "The usual crossing time has passed",
    "The next station has received no delay report",
    "A silent signal tells you nothing about a stationary train. Confirm the track is clear and keep it clear.",
  ],
  // Port Logistics
  [
    "One crane takes 4 minutes per box. Two trucks each take 10 minutes per box, including return. With a waiting area, how many boxes per hour can leave steadily?",
    "12",
    "15",
    "6",
    "The crane can lift 15. Each truck can take 6. The spare three boxes are now waterfront property.",
  ],
  // Ocean Mapping
  [
    "One boat reports depth in feet, another in meters. Both report 10. What makes their readings comparable?",
    "Convert each reading using its recorded unit before averaging",
    "Average the numbers and label the result meters",
    "Convert both as feet because the numbers match",
    "Ten feet is about three meters. This is a distinction most boat owners feel strongly about.",
  ],
  // Flight Scheduler
  [
    "A flight departs at 23:30 in a city 2 hours ahead of UTC. It lands at 01:00 next day in a city 1 hour ahead of UTC. How long was it?",
    "2 hours 30 minutes",
    "1 hour 30 minutes",
    "30 minutes",
    "In UTC the flight runs from 21:30 to midnight. The missing hour was in the time zones.",
  ],
  // Smart Power Grid
  [
    "A full battery holds 12 units. It must keep 3 in reserve. It supplies 5 and receives 2 per hour at steady rates. How long can it help?",
    "3 hours",
    "4 hours",
    "1.8 hours",
    "Nine usable units, three lost per hour. The reserve is for emergencies, including whoever wrote the forecast.",
  ],
  // Satellite Weather
  [
    "A satellite sends the noon photo late, after the 12:05 photo. Which photo should a live map show if both pass inspection?",
    "The one taken at 12:05",
    "The one received most recently",
    "The one that took longer to upload",
    "Sort by capture time. Slow internet does not make a cloud younger.",
  ],
  // National Census
  [
    "Two towns count 800 and 700 residents. Exactly 60 people appear once in each town. How many different people are there?",
    "1,440",
    "1,380",
    "1,500",
    "Subtract one extra copy per mover. Subtracting both copies would leave them homeless on paper.",
  ],
  // Global Payments
  [
    "A bank accepts a transfer but its reply gets lost. How can the app retry without paying twice?",
    "Resend the same transfer ID to a bank that remembers completed IDs",
    "Use a new ID with the same amount",
    "Check the displayed balance and send again if unchanged",
    "The bank can return the original result. A balance can be stale or changed by another purchase.",
  ],
  // Automated Exchange
  [
    "Best price wins, then earliest arrival at the exchange. A offers $9 first, B offers $10 second, C offers $10 third. Who buys the only ticket?",
    "B",
    "A",
    "C",
    "B and C tie on price. The exchange saw B first. A was early to a different competition.",
  ],
  // Internet Backbone
  [
    "Two internet routes each work 99% of the time. Both use the same bridge. Can we conclude both fail together only 0.01% of the time?",
    "No, bridge failures can take out both",
    "Yes, multiply their failure rates",
    "Yes, as long as they use different cables",
    "Multiplying assumes independent failures. The bridge has never read that assumption.",
  ],
  // Robot Parliament
  [
    "A motion needs more than half of all 12 seats. Six vote yes, four no, two abstain. What happens?",
    "It falls one yes short",
    "It passes by two votes",
    "It passes with exactly half",
    "The rule counts seats, including abstentions. Seven yes votes are needed. The robots request a recount.",
  ],
  // Predictive Mayor
  [
    "Streets with more complaints get more inspections and more recorded faults. What best tests whether they really have more faults per block?",
    "Inspect equally sized random samples of blocks in each area",
    "Compare total faults found in each area",
    "Send even more inspectors to the busiest streets",
    "Looking harder finds more. Give every block the same chance to disappoint you.",
  ],
  // Digital Nation
  [
    "A resident moves during a permit review. You need both the mailing address today and proof of what they submitted. What should you keep?",
    "A current address plus the original application snapshot",
    "Only a link to the current address",
    "Only the address typed on the form",
    "Mail goes to the current home. The application stays exactly as signed, including the unfortunate spelling of Avenue.",
  ],
  // Autonomous City
  [
    "Two green lights save a minute each but send everyone into a three-minute jam. Which measure exposes the loss?",
    "Total travel time from origin to destination for the same trips",
    "Average wait at those two lights",
    "Number of green lights per hour",
    "Both lights can hit their targets while everyone gets home later. Count the whole trip.",
  ],
  // Lunar Relay
  [
    "A lunar link takes 2 seconds each way. Four questions each take 1 second to answer, in parallel if possible. How much time does sending all four together save over waiting for each reply?",
    "15 seconds",
    "12 seconds",
    "16 seconds",
    "Four separate rounds take 20 seconds. One parallel round takes 5. Space is mostly waiting for replies.",
  ],
  // Orbital Command
  [
    "Any 3 of 5 stations can approve a command. What is the smallest overlap between two approving groups?",
    "1 station",
    "2 stations",
    "0 stations",
    "Six places across five stations force one repeat. Groups ABC and CDE show that one is enough.",
  ],
  // Mars Habitat
  [
    "Two crews each want 4 tanks while offline. Only 6 are available. Which rule guarantees they can never promise more than 6 in total?",
    "Allocate separate spending limits totaling 6 before disconnecting",
    "Keep whichever crew saved last",
    "Combine the usage logs when they reconnect",
    "Logs can reveal a shortage later. Separate allowances prevent it while the crews cannot talk.",
  ],
  // Solar Array
  [
    "Two panels average 90 watts each. Eight others average 40 watts each. What is the average across all panels?",
    "50 watts",
    "65 watts",
    "58 watts",
    "The groups produce 180 and 320 watts. Divide 500 by ten panels. The two stars do not get half the vote.",
  ],
  // Asteroid Mining
  [
    "A drill adds 12 tons per minute to a bin. A belt removes 8. With 40 tons of room left, what keeps mining indefinitely without overflow?",
    "After 10 minutes, limit the drill to 8 per minute",
    "After 12 minutes, limit the drill to 8 per minute",
    "Double the bin size once and keep drilling at 12",
    "The bin gains four tons a minute. A bigger bin buys time, which is not the same thing as forever.",
  ],
  // Deep Space GPS
  [
    "A beacon clock can be 2 milliseconds fast or slow. A receiver clock can be 3 fast or slow. How far off can a one-way travel time be at worst?",
    "5 milliseconds",
    "3 milliseconds",
    "1 millisecond",
    "One clock can be fast while the other is slow. Their errors then add instead of canceling.",
  ],
  // Terraforming OS
  [
    "A repeatable weather simulation uses one random number per day. You reload day 500 with the same terrain. What else resumes the exact sequence without replaying 500 days?",
    "The number generator’s state at the save point",
    "Just the original starting seed",
    "The last day’s rainfall",
    "The seed starts the sequence. The saved state marks your place in it. Otherwise Monday comes back 500 days early.",
  ],
  // Planetary Census
  [
    "Three planets each list 100 travelers. Each pair shares 20, including 5 on all three lists. How many unique travelers are there?",
    "245",
    "240",
    "255",
    "Start with 300, subtract 60 pair overlaps, then add back the five people you just counted zero times.",
  ],
  // Climate Controller
  [
    "The forecast changes its data and formula daily. The same inputs and formula always give the same result. How can we reproduce Tuesday’s forecast?",
    "Save the input snapshot, settings and rule version",
    "Save the rule version and a link to the live feed",
    "Save the inputs and always use today’s rules",
    "A link to today’s weather is a poor record of last Tuesday. Freeze both the data and how it was processed.",
  ],
  // Quantum Network
  [
    "A one-use link expires after activation. The reply times out. The status page updates a minute late and says unused. What can you conclude right now?",
    "It may have activated even though both checks look negative",
    "It definitely failed because the page says unused",
    "It definitely succeeded because the reply timed out",
    "A missing reply and an old page can tell the same wrong story. Check the authoritative record before issuing a replacement.",
  ],
  // Solar Patrol
  [
    "At most 3 launches in any rolling 60 minutes. Launches were at 09:05, 09:20 and 09:55. A launch exactly 60 minutes old drops out. When is the next slot?",
    "10:05",
    "10:00",
    "10:20",
    "The clock does not reset on the hour. At 10:05 the first launch leaves the window.",
  ],
  // Earth Digital Twin
  [
    "A city snapshot includes changes through number 400. The log shows 400, 401, 403. Changes must be applied once in order. How far can you safely advance?",
    "Through 401, then fetch 402",
    "Through 403, then insert 402 later",
    "Replay from 400 through 401",
    "400 is already included. 403 might spend money deposited by 402. Even a virtual city can bounce a check.",
  ],
  // World Government
  [
    "Old phones read old tickets. Updated phones read both formats. How can we switch to new tickets without locking out any supported phone?",
    "Keep sending old until every supported phone reads both, then switch",
    "Switch servers once most phones read both",
    "Alternate formats until the last old phone updates",
    "Every reader must understand what it gets. A ticket that works every other Tuesday is a lottery.",
  ],
  // Executive AI
  [
    "Support closes cases faster after a new tool launches. The same week, simple cases double. Which comparison best isolates the tool’s effect?",
    "Randomly turn it on for half of each agent’s similar cases",
    "Compare average time before and after launch",
    "Compare the fastest team using it with last week’s average",
    "Easier cases can lower the average all by themselves. Compare like with like during the same week.",
  ],
  // Human Override
  [
    "A robot loses signal just before a remote stop. It has a clock and instant brakes. What guarantees it stops within 60 seconds even without signal?",
    "Require a fresh online permit every 60 seconds or stop",
    "Retry the stop every second until confirmed",
    "Check for a stop whenever the robot reconnects",
    "A disconnected robot cannot hear a stop. Make permission expire on its own. Silence now means break time.",
  ],
  // Planetary Defense AI
  [
    "Of 1,000 alerts, 989 arrive in 1 second, 10 in 5 seconds and one in 60. The target is at least 99% within 2 seconds. What is the smallest fix that passes?",
    "Speed up any one of the 11 late alerts to 2 seconds",
    "Speed up all 10 five-second alerts to 3 seconds",
    "Speed up the slowest alert to 4 seconds",
    "You need 990 on time. Saving 56 seconds on the worst alert feels heroic, but it still misses the cutoff.",
  ],
]
if (typeof module !== "undefined") module.exports = projectQuestions
