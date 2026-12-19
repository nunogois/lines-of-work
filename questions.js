// Contract order. Prompt, correct answer, alternatives, explanation.
// The offer saves a randomized answer position, including across reloads.
const projectQuestions = [
  // Café Menu Page
  [
    "Someone changed the price of tea. Where should the menu read it from?",
    "One shared price list",
    "A separate copy on every page",
    "One edit updates every menu. Even the one behind the till.",
  ],
  // Cat Shelter Gallery
  [
    "A cat has a home now. How do we keep its photo without listing it for adoption?",
    "Mark the cat as adopted",
    "Delete the cat’s record",
    "A status keeps the photo and takes the cat off the available list.",
  ],
  // Pizza Order Form
  [
    "A customer taps Order twice. How many pizzas should one order for one pizza produce?",
    "One",
    "Two",
    "Treat a second tap on the same order as a retry. The chef has enough going on.",
  ],
  // Salon Booking Form
  [
    "Two people pick the last haircut slot. When should we check that it’s still free?",
    "When confirming the booking",
    "Only when showing the calendar",
    "The calendar can go stale. Reserve the slot for the first person who confirms.",
  ],
  // Pub Quiz Widget
  [
    "The quiz accepts “Paris” but rejects “ paris ”. What should we compare?",
    "Both answers after trimming spaces and ignoring case",
    "The exact letters and spaces",
    "Spaces and capital letters shouldn’t cost a team the pub trophy.",
  ],
  // Lost & Found Board
  [
    "Two black umbrellas turn up. How should we tell the listings apart?",
    "Give each item its own number",
    "Use the item name as its ID",
    "Names can repeat. Item numbers let us return the right umbrella.",
  ],
  // Pixel Pet
  [
    "The pet gets hungry while the app is closed. What should we save?",
    "When it last ate",
    "How many times the app opened",
    "Elapsed time tells us how long it’s been since dinner.",
  ],
  // Study Timer
  [
    "The study timer pauses when the phone sleeps. What should it remember?",
    "The time the session ends",
    "How often the screen updated",
    "Compare the clock with the finish time when the phone wakes up.",
  ],
  // Weather Widget
  [
    "The weather station stops responding. What should the widget show?",
    "The last reading with its time",
    "Zero degrees until it reconnects",
    "A missing reading and a real zero mean very different things.",
  ],
  // Meme Generator
  [
    "Users want to edit a meme caption after saving. What should we keep?",
    "The picture and caption separately",
    "Just the finished picture",
    "Separate layers let you fix a typo without painting over the cat.",
  ],
  // Recipe Roulette
  [
    "A guest is allergic to nuts. When should roulette remove recipes containing nuts?",
    "Before picking a recipe",
    "After serving the first suggestion",
    "Filter the list first so every possible result meets the request.",
  ],
  // Retro Guestbook
  [
    "Two visitors sign the guestbook. How do we keep both messages?",
    "Append each message as a new entry",
    "Replace the whole page with each visitor’s copy",
    "Two copies of the page can overwrite each other. Separate entries survive.",
  ],
  // Playlist Shuffler
  [
    "No song should play twice before every song has played. How do we pick the next track?",
    "Shuffle once and walk through the list",
    "Pick from the full list every time",
    "A shuffled list contains each track once. Pure random picks can repeat.",
  ],
  // Pocket Arcade
  [
    "The arcade only keeps your best score. You score 40 after scoring 90. Which value stays?",
    "90",
    "40",
    "Keep the larger of the saved score and the new score.",
  ],
  // Homework Bot
  [
    "The homework bot has no answer. Which value should mean “unanswered” if zero can be correct?",
    "A separate empty value",
    "The number zero",
    "An empty field lets zero keep its day job as a number.",
  ],
  // Campus Social Network
  [
    "Two students share a name. What should a friend request point to?",
    "The account’s unique ID",
    "The display name",
    "Names can change or match. The account ID stays the same.",
  ],
  // Coffee Loyalty App
  [
    "The café sends the same receipt twice. How do we award points once?",
    "Record which receipt IDs earned points",
    "Ignore purchases of the same drink",
    "Only count one purchase per day",
    "The receipt identifies the purchase. Two real coffees still deserve two stamps.",
  ],
  // Shift Planner
  [
    "Two staff members trade shifts. What if only one change saves?",
    "Save both changes together or neither",
    "Retry the second change next week",
    "Delete both shifts first",
    "A transaction keeps the two sides of the swap together.",
  ],
  // Table Booker
  [
    "Two parties can book the same table at different times. What should block a booking?",
    "An overlapping reservation for that table",
    "Any reservation that day",
    "Only an identical start time",
    "A dinner from six to eight overlaps one starting at seven.",
  ],
  // Invoice Generator
  [
    "A client changes address. What should an old invoice display?",
    "The address saved when issued",
    "The latest profile address",
    "The last address anyone entered",
    "An issued invoice needs a snapshot of the original details.",
  ],
  // Shopfront
  [
    "Two carts claim the last mug. How do we avoid selling it twice?",
    "Reserve stock only if it’s still available in the same operation",
    "Check stock when the page loads",
    "Refresh the stock counter every minute",
    "Checking and reserving together closes the gap between two buyers.",
  ],
  // Bike Rental
  [
    "A bike returns at 12:01. The rental started at 11:59. How do we bill two minutes?",
    "Subtract the full timestamps",
    "Subtract the minute fields",
    "Count the hours on the clock",
    "Full timestamps include the hour boundary.",
  ],
  // Library Kiosk
  [
    "The library owns five copies of one title. What should a loan reference?",
    "The copy’s barcode",
    "The book title",
    "The author’s name",
    "Each copy can be on loan to a different person.",
  ],
  // Grocery Express
  [
    "Bananas cost $1.20 per kilo. The scale sends grams. What should happen first?",
    "Convert the weight to kilos",
    "Round the weight to whole kilos",
    "Multiply grams by the kilo price",
    "Use matching units before calculating the price.",
  ],
  // Parking Meter
  [
    "A driver extends a parking session that still has time left. What should we add minutes to?",
    "The current expiry time",
    "The first payment time",
    "The current clock time",
    "Extending from expiry preserves time the driver already paid for.",
  ],
  // Pet Hotel
  [
    "A dog needs a kennel until Friday morning. Can a Friday evening stay use it?",
    "Yes, if the booking intervals do not overlap",
    "Never if they share a date",
    "Only if both dogs have the same owner",
    "Compare actual check-in and check-out times.",
  ],
  // Restaurant POS
  [
    "Three items cost ten cents each. How can we avoid tiny rounding errors in totals?",
    "Add integer cents",
    "Round each price to a dollar",
    "Store prices as approximate binary fractions",
    "Whole cents add exactly. Round only when the pricing rules call for it.",
  ],
  // Event Ticketing
  [
    "A seat is held during checkout. What frees it if the buyer vanishes?",
    "An expiry time on the hold",
    "Waiting for a browser close message",
    "A permanent reservation",
    "A timed hold expires even if the browser disappears without saying goodbye.",
  ],
  // Courier Tracker
  [
    "A delayed tracking update says “in transit” after delivery. Which update wins?",
    "The one with the newest shipment sequence number",
    "The one that arrived last",
    "The longest message",
    "Network delays can reorder messages. Sequence numbers preserve shipment order.",
  ],
  // Local Marketplace
  [
    "A product price changes but search shows the old price. What should the edit trigger?",
    "Refresh that product’s search entry",
    "Refresh only the seller’s profile",
    "Make search results load more often",
    "Search reads a separate index. Update the changed entry there.",
  ],
  // Transit Pass
  [
    "A rider taps twice at the same gate in one second. How do we avoid duplicate fares?",
    "Recognize a retry of the same gate event",
    "Ignore every second rider",
    "Limit everyone to one trip per day",
    "A retry carries the same event ID. A new trip gets another.",
  ],
  // City Services
  [
    "The pothole map is offline. Can residents still submit reports?",
    "Save reports independently of the map",
    "Wait for the map before saving",
    "Save each report as a map pin only",
    "Separate report storage from the map so repairs can continue.",
  ],
  // Team Chat
  [
    "A chat reconnects after missing messages. Where should it resume?",
    "After the last confirmed message ID",
    "At the current clock time",
    "At the last message it tried to send",
    "A confirmed position lets the server replay the missing part.",
  ],
  // Kanban Cloud
  [
    "Two teammates edit the same card offline. How can we detect a conflict?",
    "Compare each edit’s starting version with the saved version",
    "Always keep the larger edit",
    "Prefer whichever browser reconnects last",
    "A version check catches edits based on an outdated copy.",
  ],
  // Meeting Summarizer
  [
    "Summaries take a minute. How can the meeting page respond immediately?",
    "Queue the job and return its ID",
    "Wait for the summary before showing the page",
    "Rebuild the summary on every refresh",
    "A background worker can finish the job while the page shows progress.",
  ],
  // Passwordless Login
  [
    "A sign-in link should work once. What prevents two simultaneous redemptions?",
    "Check and consume it in one operation",
    "Hide the button after the first click",
    "Mark it used on the next page load",
    "The server must claim the link once even if two requests arrive together.",
  ],
  // Cloud Drive
  [
    "A large upload stalls at 98%. What makes resuming inexpensive?",
    "Save completed chunks and request missing ones",
    "Restart the entire upload",
    "Keep only the final file name",
    "Chunk tracking allows retries to transfer only missing data.",
  ],
  // Billing Dashboard
  [
    "The dashboard totals thousands of invoices on every view. The totals can lag a minute. What helps?",
    "Update a summary table periodically",
    "Recalculate twice per view",
    "Download every invoice into each browser",
    "Precomputed totals trade a little freshness for cheaper reads.",
  ],
  // A/B Test Lab
  [
    "A visitor must see the same experiment variant tomorrow. How should we assign it?",
    "Use a stable visitor ID to pick a group",
    "Flip a coin on every visit",
    "Use the current second",
    "Stable grouping keeps a visitor from crossing between variants.",
  ],
  // Support Bot
  [
    "Ten customers ask about the same outage. Where should the bot get the latest status?",
    "A shared incident record",
    "The oldest support transcript",
    "A fixed sentence in each reply template",
    "One incident update can inform every response.",
  ],
  // Recruiting Portal
  [
    "Applications arrive in bursts. How can we process every résumé without blocking submission?",
    "Persist jobs in a queue",
    "Discard applications when workers are busy",
    "Run the entire review in the submit button",
    "A durable queue absorbs bursts and lets workers catch up.",
  ],
  // Log Explorer
  [
    "Most log searches filter by service and a time range. Which index fits?",
    "Service followed by timestamp",
    "Message length only",
    "Timestamp formatted as weekday names",
    "The service narrows the search before scanning the time range.",
  ],
  // Spreadsheet Engine
  [
    "One cell changes. Which formulas need recalculation?",
    "Those that depend on the cell, directly or indirectly",
    "Only the next row",
    "Only formulas above it",
    "Follow the dependency graph to update all affected results.",
  ],
  // Data Warehouse
  [
    "Yesterday’s import failed halfway. How can a rerun avoid duplicate rows?",
    "Match records by stable source IDs and update or insert",
    "Append the whole file again",
    "Skip the first half by byte count",
    "Matching by record identity makes reprocessing safe.",
  ],
  // Ad Exchange
  [
    "An ad auction closes in 100 ms. One bidder often hangs. How do we finish on time?",
    "Use a shared deadline and rank replies received by then",
    "Wait for all bidders",
    "Restart the deadline after every response",
    "One slow bidder cannot extend a fixed auction deadline.",
  ],
  // Video Conference
  [
    "A late video frame would freeze the call. What should live playback prioritize?",
    "Skip stale frames and resume near live time",
    "Wait for every missing frame",
    "Replay from the beginning of the call",
    "A live conversation values low delay over perfect playback.",
  ],
  // Enterprise Suite
  [
    "A tenant changes its logo. Which cache key avoids showing it to other tenants?",
    "Tenant ID plus asset name",
    "Asset name alone",
    "The current date",
    "A tenant-specific key keeps identical file names separate.",
  ],
  // SaaS for SaaS
  [
    "Every service retries a failed request three times. What limits the retry storm?",
    "One shared retry budget with spaced attempts",
    "Triple retries at every layer",
    "Retry all services at the same instant",
    "Nested retries multiply. A shared limit bounds the work.",
  ],
  // Dungeon Crawler
  [
    "A generated dungeon sometimes has no path to the exit. How should we validate it?",
    "Search reachable tiles from the entrance",
    "Count all floor tiles",
    "Check the distance between doors",
    "A reachability search follows the routes a player can actually take.",
  ],
  // Kart Racing
  [
    "Karts move faster on high-refresh screens. What should determine distance?",
    "Speed multiplied by elapsed simulation time",
    "A fixed distance per rendered frame",
    "The screen refresh rate",
    "Movement should depend on simulated seconds.",
  ],
  // Cozy Farm
  [
    "A crop matures while the game is closed. How do we avoid simulating every missed frame?",
    "Compare the harvest timestamp with the current time",
    "Replay every frame since planting",
    "Count menu visits",
    "A timestamp lets the farm catch up in one calculation.",
  ],
  // Orbital Sandbox
  [
    "An orbit changes when rendering slows down. How can we make physics repeatable?",
    "Advance physics in fixed time steps",
    "Take one large step per rendered frame",
    "Scale gravity with frame rate",
    "Fixed steps keep the numerical simulation independent of rendering.",
  ],
  // Tactics Arena
  [
    "A unit can spend five movement points on terrain with different costs. What finds all legal destinations?",
    "Explore lowest total cost first until the budget runs out",
    "Count five tiles in each direction",
    "Choose only the nearest target",
    "A cost-ordered search handles both cheap roads and expensive swamps.",
  ],
  // Rhythm Studio
  [
    "A beat looks late on slower displays. What should judge timing?",
    "Input timestamps against the audio clock",
    "The last rendered frame number",
    "The animation finish callback",
    "The audio clock tracks the beat even when frames drop.",
  ],
  // City Builder
  [
    "One road changes. How can we update traffic without rebuilding every route?",
    "Invalidate routes using the changed segment",
    "Recalculate only the road’s color",
    "Clear every resident’s destination",
    "Tracking dependencies lets the city recompute affected routes.",
  ],
  // Physics Engine
  [
    "A fast ball passes through thin walls between frames. What catches it?",
    "Test its swept path over the step",
    "Test only its final position",
    "Increase the wall’s texture size",
    "A swept collision test covers positions between samples.",
  ],
  // Dragon Simulator
  [
    "A hundred dragons share one mesh but fly separately. What can they share in memory?",
    "Geometry with separate per-dragon transforms",
    "A single position for the whole flock",
    "One complete copy per dragon",
    "Instances reuse geometry while each dragon keeps its own pose.",
  ],
  // Open World RPG
  [
    "The world is too large for memory. How do we keep movement smooth?",
    "Stream nearby regions and preload along the travel direction",
    "Load every region before spawning",
    "Unload the region under the player first",
    "Streaming limits memory and prefetching hides loading time.",
  ],
  // Mod Marketplace
  [
    "Mods depend on one another. How do we load prerequisites first?",
    "Sort the dependency graph and flag cycles",
    "Sort by download count",
    "Load in file creation order",
    "A topological order puts requirements first and exposes circular dependencies.",
  ],
  // Esports League
  [
    "A match result arrives twice. What keeps the league standings accurate?",
    "Apply each match ID once in a transaction",
    "Count every delivery",
    "Ignore matches with equal scores",
    "Deduplicating by match ID preserves legitimate rematches.",
  ],
  // Battle Royale
  [
    "A huge match sends everyone every movement update. How can we reduce traffic?",
    "Send each player updates relevant to their area",
    "Broadcast each update twice",
    "Wait until the match ends",
    "Interest management limits updates to entities a client needs.",
  ],
  // VR Theme Park
  [
    "A dropped headset frame feels awful. What can shrink GPU work during a spike?",
    "Lower render resolution temporarily",
    "Increase texture detail",
    "Queue more frames before showing them",
    "Dynamic resolution reduces pixels without adding a long queue.",
  ],
  // Galactic MMO
  [
    "One trading hub overloads a server. Why doesn’t splitting the map into equal areas solve it?",
    "Player density varies across regions",
    "Equal areas guarantee equal load",
    "Each region needs the same player count",
    "Partition by measured work. A crowded market can cost more than an empty continent.",
  ],
  // Cloud Gaming Platform
  [
    "A stream looks sharp but controls lag. What should we measure first?",
    "Time from input to the resulting displayed frame",
    "Average frames per second alone",
    "The number of installed games",
    "End-to-end latency includes capture, transport, rendering and display.",
  ],
  // Fleet Dispatch
  [
    "Two dispatchers assign different drivers to one trip. How do we ensure a single winner?",
    "Claim only if the trip is still unassigned",
    "Read availability, then write unconditionally",
    "Keep both assignments until pickup",
    "A conditional update lets the first claim win even if both dispatchers saw a free trip.",
  ],
  // Robot Warehouse
  [
    "A parcel scan is replayed after a disconnect. How should the stock count handle it?",
    "Store the scan ID with the inventory change",
    "Deduplicate by product type",
    "Apply every scan received",
    "Two items can share a product code. A scan ID identifies one movement.",
  ],
  // Railway Grid
  [
    "A timetable spans a clock change. How should the app calculate journey duration?",
    "Subtract the two instants on a common timeline",
    "Subtract the local clock readings",
    "Assume every local day lasts 24 hours",
    "Time zones and clock changes can make local times ambiguous.",
  ],
  // Port Logistics
  [
    "One shipment has thousands of updates. Different shipments can run in parallel. How should we partition the stream?",
    "By shipment ID",
    "By random update ID",
    "By the minute the update arrived",
    "Events for each shipment stay ordered while unrelated shipments run concurrently.",
  ],
  // Ocean Mapping
  [
    "A map renderer mostly requests rectangles. What helps it find nearby features?",
    "An index of spatial bounds",
    "An alphabetical index of names",
    "An index of creation dates",
    "A spatial index skips features outside the requested area.",
  ],
  // Flight Scheduler
  [
    "The airline moves a weekly 9 am flight across daylight saving time. What preserves the local departure hour?",
    "Store the local schedule and departure time zone",
    "Add exactly 168 hours to each departure",
    "Keep the first UTC offset forever",
    "A recurring local time needs the zone rules for each date.",
  ],
  // Smart Power Grid
  [
    "Missing meter readings appear as zero consumption. How should the chart store gaps?",
    "Mark missing samples explicitly",
    "Store a measured zero",
    "Repeat the last value as a real reading",
    "A gap is unknown. Keeping the distinction protects totals and averages.",
  ],
  // Satellite Weather
  [
    "Weather packets arrive late. Which timestamp should determine the daily average?",
    "When the satellite took the reading",
    "When the server received the packet",
    "When the report was opened",
    "Grouping by observation time puts late readings in the correct day.",
  ],
  // National Census
  [
    "How can the census recompute one corrected district efficiently?",
    "Store district subtotals and replace the old contribution",
    "Add the new district total to the national count",
    "Recount every other district only",
    "Replacing one contribution avoids double counting while limiting work.",
  ],
  // Global Payments
  [
    "A transfer times out after submission. What should a retry carry?",
    "The original operation ID",
    "A brand-new payment ID",
    "Only the customer’s current balance",
    "A stable operation ID lets the service return an existing result instead of paying twice.",
  ],
  // Automated Exchange
  [
    "The exchange must replay orders with identical timestamps. What establishes an exact order?",
    "A sequence number assigned by the exchange",
    "The client’s display time",
    "The order in which replicas respond",
    "A common sequencer gives each event an unambiguous position.",
  ],
  // Internet Backbone
  [
    "A recovering service is flooded by synchronized retries. What spreads them out?",
    "Increasing delays with random variation",
    "A fixed delay shared by all clients",
    "Retrying every request immediately",
    "Jitter keeps clients from returning in one coordinated wave.",
  ],
  // Robot Parliament
  [
    "A robot delegate changes its vote. How should the audit trail record it?",
    "Append a revision that points to the original vote",
    "Replace the original without a trace",
    "Count both votes toward the result",
    "A revision preserves the history while allowing one current vote.",
  ],
  // Predictive Mayor
  [
    "A forecast looks perfect in testing and fails next month. Which split best tests future performance?",
    "Train on earlier months and test on later months",
    "Shuffle future reports into training",
    "Test on the same months used to train",
    "A chronological split prevents tomorrow’s data from leaking into yesterday’s prediction.",
  ],
  // Digital Nation
  [
    "A registry replica is seconds behind. A resident must immediately see their own edit. Where should the next read go?",
    "A replica that has applied that edit",
    "Whichever replica responds first",
    "The oldest available snapshot",
    "Read-your-writes requires the selected replica to have caught up to the edit.",
  ],
  // Autonomous City
  [
    "A city dashboard needs one consistent snapshot across services. How should it label the data?",
    "Use a shared completed reporting cutoff",
    "Mix the latest response from each service",
    "Use the browser clock when rendering",
    "A common cutoff avoids comparing totals from different stages of an update.",
  ],
  // Lunar Relay
  [
    "A lunar relay only connects briefly. How do we avoid losing queued messages on restart?",
    "Persist the queue until receipt is confirmed",
    "Remove each message when sending begins",
    "Keep the backlog only in memory",
    "A durable queue plus acknowledgements survives interruptions.",
  ],
  // Orbital Command
  [
    "Two archive replicas disagree after a network split. Which log entries can a majority-based system treat as committed?",
    "Those confirmed by the required quorum",
    "Those on the machine with the fastest clock",
    "Those sent to any one replica",
    "A quorum makes committed history survive the loss of a minority.",
  ],
  // Mars Habitat
  [
    "A habitat log must sync after weeks offline. How can we detect concurrent edits without trusting clocks?",
    "Track causal versions per replica",
    "Pick the larger local timestamp",
    "Use whichever update arrives last",
    "Version vectors reveal when neither edit had seen the other.",
  ],
  // Solar Array
  [
    "Panels report different numbers of readings. How do we merge their means into a mean over all readings?",
    "Weight each mean by its sample count",
    "Average the means equally",
    "Use the mean of the largest group",
    "Combining sums and counts gives each sample equal weight.",
  ],
  // Asteroid Mining
  [
    "Ore reports arrive in large batches. How can we keep memory bounded when the consumer slows down?",
    "Apply backpressure and limit outstanding batches",
    "Increase the in-memory queue without limit",
    "Start one new worker per sample",
    "Backpressure makes producers respect the consumer’s capacity.",
  ],
  // Deep Space GPS
  [
    "A position estimate combines measurements from several clocks. What belongs alongside each timestamp?",
    "Its time reference and uncertainty",
    "Only the number of decimal places",
    "The order the packets arrived",
    "Precision on the display cannot remove clock offsets or uncertainty.",
  ],
  // Terraforming OS
  [
    "A simulation takes a week. How should we resume it after a crash without changing random outcomes?",
    "Checkpoint model state, step and random generator state",
    "Save only the latest image",
    "Restart the generator with the original seed at the failed step",
    "Resuming the random stream at its saved position preserves the sequence.",
  ],
  // Planetary Census
  [
    "A census combines regional distinct-user counts. Residents can appear in several regions. What gives an exact total?",
    "Take the union of resident IDs before counting",
    "Sum the regional counts",
    "Subtract the smallest region",
    "Only the union removes the actual overlaps across regions.",
  ],
  // Climate Controller
  [
    "Scientists must reproduce last year’s chart after the data changed. What should the archive pin?",
    "The input snapshot, code version and parameters",
    "Only the latest dataset URL",
    "Only the chart’s creation date",
    "Reproducibility requires the exact inputs and transformations.",
  ],
  // Quantum Network
  [
    "A network spans planets. Why can a timeout alone never prove a distant server crashed?",
    "A delayed response can look identical to a failed server",
    "Every timeout means the server lost its log",
    "A working server always answers before the deadline",
    "A timeout signals uncertainty. Network delays and failures can look alike.",
  ],
  // Solar Patrol
  [
    "A telemetry dashboard needs the last five minutes of readings. Which structure bounds storage at a fixed sample rate?",
    "A circular buffer sized for the window",
    "An append-only array with no expiry",
    "A single lifetime average",
    "A ring buffer overwrites samples as they leave the window.",
  ],
  // Earth Digital Twin
  [
    "A digital twin rebuild takes hours. How do we restore the latest state cheaply?",
    "Load a checkpoint and replay subsequent events",
    "Load a checkpoint and replay every earlier event too",
    "Replay only the newest event",
    "A checkpoint already includes its earlier history. Replay only the tail.",
  ],
  // World Government
  [
    "Regions use different versions of a reporting format. How can we add a field during a rolling upgrade?",
    "Make the field optional and define a default",
    "Require the new field before upgrading producers",
    "Reuse an old field for a different meaning",
    "Compatible readers can handle both old and new records during migration.",
  ],
  // Executive AI
  [
    "The executive AI grades itself on lines written. What would reveal whether it improved the product?",
    "Compare completed user tasks and defects on the same workload",
    "Count generated comments",
    "Measure how often it praises its own output",
    "Independent outcome measures catch a system optimizing the wrong target. HR objects.",
  ],
  // Human Override
  [
    "A new interface is being tested on a small group. How can we revert it without another deployment?",
    "Put the change behind a remotely controlled feature flag",
    "Delete the previous interface immediately",
    "Wait for every user to reinstall",
    "A flag separates releasing a feature from deploying the code.",
  ],
  // Planetary Defense AI
  [
    "The final performance report claims a 99th percentile for the planet. Can we just average regional 99th percentiles?",
    "No, combine the underlying latency distributions",
    "Yes, if we weight them by request count",
    "Yes, if all regions ran the same code",
    "Percentiles do not combine like means. Merge the samples or compatible histograms first.",
  ],
]
if (typeof module !== "undefined") module.exports = projectQuestions
