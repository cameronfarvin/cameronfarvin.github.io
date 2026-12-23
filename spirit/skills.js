// Spirit's skills. Each has 5 steps: steps[i] is how to get from rank i to rank i+1.
// cue: the word used. start: rank on 2026-12-23. need: ranks required first.
// tesla: Tesla had it mastered. vet: locked until a vet clears high-impact work.
window.BRANCHES = {
  base: ['Foundations', 'Reliable, held, and polished'],
  manners: ['Manners', 'Trusted anywhere, with anyone'],
  play: ['Play', 'Fetch, Frisbee, and working together'],
  show: ['Showtime', 'The flashy stuff'],
};
window.RANKS = ['Not started', 'Learning', 'Solid at home', 'Holds with distractions', 'Works in public', 'Mastered'];
window.TESTS = [
  'He does it 5 times with help from a treat or hand signal.',
  '8 of 10 at home on the first cue, no treat in your hand.',
  '8 of 10 with a real distraction nearby: Willow, a toy, or someone moving around.',
  '8 of 10 in two different public places.',
  '9 of 10 cold, on three different days, including for someone other than you.',
];
window.SKILLS = [
 // Foundations
 {id:'sit',name:'Sit',cue:'SIT',b:'base',d:1,start:1,pri:3,steps:[
  'Raise a treat over his nose until he sits. Mark it ("yes!") and pay.',
  'Pay the instant he sits, before he can slide into a down. Practice SIT alone in its own block, away from DOWN.',
  'Mix SIT and DOWN in random order, 10 cues. If he guesses, reset with a step sideways and ask again once.',
  'Ask for sits at the end of walks, in parking lots, at shop doors.',
  'One cue, instant sit, held until released, at 20 feet away.']},
 {id:'down',name:'Down',cue:'DOWN',b:'base',d:1,start:1,pri:3,steps:[
  'Lure his nose from a stand straight to the floor. Mark elbows touching.',
  'Teach it from a stand, not from a sit, so the two stop blending. Use a clearly different hand signal.',
  'Mix DOWN and SIT in random order, 10 cues.',
  'Ask for it on grass, concrete, and gravel in new places.',
  'One cue, instant drop, even while he is moving toward you.']},
 {id:'inplace',name:'Right where you are',cue:'SIT / DOWN / STAY',b:'base',d:2,start:0,pri:4,steps:[
  'Put a baby gate between you, or stand him on a low platform. Cue SIT, then toss the treat behind him, so staying put is what pays.',
  'No gate, one step away. If he creeps, skip the "no". Quietly walk him back to where he was and ask again, closer.',
  'Same cues from 6 feet, facing away, or sitting down. The treat always lands behind him or gets carried to him.',
  'Mix in WITH ME and pointing to a mat, so he learns that only those two mean move.',
  'SIT or DOWN at 20 feet, mid-walk, and he drops on the spot without a single step toward you.']},
 {id:'stay',name:'Stay',cue:'STAY',b:'base',d:2,start:2,pri:3,tesla:1,steps:[
  'Two seconds, return, pay, release. Always return to him to release.',
  'Build to 60 seconds with you in the same room.',
  'Turn your back, then step out of sight for 1 second, 3, 10. Watch him on your phone camera and return before he breaks. If he breaks, no scolding: put him back and ask for half as long.',
  'Long-line stays outside: 30 feet, 60 seconds, people passing.',
  'Three minutes out of sight, and he waits for the release word every time.']},
 {id:'still',name:'With me, standing still',cue:'WITH ME',b:'base',d:2,start:2,pri:3,tesla:1,steps:[
  'Lure him behind you to your right side. Pay at your right knee.',
  'Always behind you, never across the front. Block the front path with a wall if needed.',
  'He arrives and sits. Pay only sits here, never downs, so sitting becomes the default.',
  'Same finish in public, then hold it for 30 seconds until the next cue.',
  'From any angle, 15 feet away: goes behind, sits, watches you, waits.']},
 {id:'moving',name:'With me, moving',cue:'WITH ME',b:'base',d:2,start:2,pri:3,tesla:1,steps:[
  'Pay at your right knee every 2 steps.',
  'Every 5 to 10 steps, with changes of pace. If he passes your knee, turn around, so getting ahead never pays.',
  'Circles, about-turns, and stepping backwards. Go slowly on the backwards part and pay calm feet.',
  'Busy sidewalk. Start 50 feet from people and move closer as he succeeds.',
  'A full 20-minute walk with no more than one reminder.']},
 {id:'run',name:'With me, running',cue:'WITH ME',b:'base',d:3,start:1,pri:1,need:{moving:3},steps:[
  'Walk 5 minutes first. Then jog 1 minute, walk 1 minute.',
  'Burn the edge off before the run with 5 minutes of sniffing and WITH ME turns. Jog in short sets.',
  'If he pulls ahead, stop and walk. The run restarts only from your knee.',
  'Settled at your knee within the first 5 minutes.',
  'Settled from the first step. Only then bring him on a hard training day.']},
 {id:'come',name:'Come',cue:'COME',b:'base',d:2,start:0,pri:3,steps:[
  'Say it once indoors, run backwards, and pay big. Never call him for something he dislikes.',
  'From another room, 10 times across the day.',
  'On a long line outside, away from a toy or a smell.',
  'Long line in public parks. Release him back to the fun half the time.',
  'Turns on a dime mid-chase of a toy. Off-lead only in fenced areas until this is done.']},
 {id:'settle',name:'Settle on a mat',cue:'SETTLE',b:'base',d:1,start:0,pri:2,steps:[
  'Pay him every few seconds for lying on a mat.',
  'Ten calm minutes while you work from home.',
  'Fifteen minutes while someone moves around or eats.',
  'Take the mat to a patio or a park bench.',
  'Half an hour anywhere, no reminders.']},
 // Manners
 {id:'paws',name:'Paws on the ground',cue:'PAWS ON THE GROUND',b:'manners',d:2,start:0,pri:3,tesla:1,steps:[
  'Approach him yourself. Four paws down gets attention; jumping makes you turn away.',
  'You walk in the front door 10 times in a row. Greet only when all four paws are down.',
  'Summer or a friend does the same, with him on a leash.',
  'Strangers may pet him only while he is sitting or standing. Step back if he pops up.',
  'Excited person, high voice, open arms, and his paws stay down.']},
 {id:'leave',name:'Leave it',cue:'LEAVE IT',b:'manners',d:2,start:0,pri:3,tesla:1,steps:[
  'Treat in a closed fist. When he backs off, pay from the other hand.',
  'Treat on the floor under your foot, then uncovered.',
  'Walk past food and toys on a leash.',
  'Real life: litter, squirrels, other dogs.',
  'Dropped food in public, off his nose on one cue.']},
 {id:'drop',name:'Drop it',cue:'DROP IT',b:'manners',d:1,start:0,pri:3,tesla:1,steps:[
  'Trade a toy for a treat, then hand the toy back.',
  'Cue first, treat after. The toy comes back most of the time.',
  'Mid-tug: go still, cue, restart the game as the reward.',
  'Outside, with something he found himself.',
  'Anything, instantly, no trade in sight.']},
 {id:'spot',name:'Remove yourself, new spot',cue:'REMOVE YOURSELF',b:'manners',d:2,start:0,pri:3,steps:[
  'Close the crate. Say the cue calmly when nothing is wrong and walk him to a mat right beside it. Pay him there.',
  'He goes to the mat by himself, crate still closed. Practice calmly, 5 a day.',
  'Move the mat a few feet a day until it is well away from the crate.',
  'Use it for real: 1 to 2 quiet minutes, then release and start fresh.',
  'He goes to the mat with the crate open, and CRATE stays a happy word.']},
 {id:'crate',name:'Crate is a good place',cue:'CRATE',b:'manners',d:1,start:1,pri:2,steps:[
  'Toss treats in, let him come straight back out.',
  'A new, cheerful word. He goes in for a stuffed, frozen chew toy.',
  'Door closed for 10 to 30 minutes while you are home, chew inside.',
  'Relaxed there while you leave and return, on short trips.',
  'Walks in happily on cue, for anyone.']},
 {id:'others',name:'Listens to other people',cue:'All cues',b:'manners',d:2,start:0,pri:2,need:{sit:2},steps:[
  'Summer feeds him a meal by hand, one easy cue per bite.',
  'She runs a full 5-minute session with you in another room.',
  'A second person does the same.',
  'Someone he has just met gets a sit and a down.',
  'Anyone who knows the words gets the same dog you do.']},
 {id:'places',name:'Focus in new places',cue:'WATCH ME',b:'manners',d:2,start:0,pri:2,steps:[
  'Pay eye contact at home.',
  'In the yard or driveway. Let him look around first, then ask.',
  'Outside a shop, far enough away that he can still eat a treat.',
  'A new place each week. Five minutes of easy cues, then leave.',
  'Working within 2 minutes of arriving anywhere.']},
 {id:'cat',name:'Gentle with Willow',cue:'GENTLE',b:'manners',d:2,start:1,pri:2,steps:[
  'Leash on. Pay calm behavior near Willow.',
  'Call him away from play every minute, pay, and send him back.',
  'Call him off at the first grab or shake, before it builds.',
  'He takes his own breaks. Willow always has a high exit.',
  'Weeks of play with no limb-dragging at all.']},
 // Play
 {id:'touch',name:'Touch',cue:'TOUCH',b:'play',d:1,start:0,pri:3,steps:[
  'Hold out a flat hand. Mark the nose bump.',
  'Hand high, low, left, right.',
  'He crosses the room to touch.',
  'Use it to steer him past distractions.',
  'Touches a target 20 feet away. Most tricks are built from this.']},
 {id:'fetch',name:'Fetch',cue:'FETCH',b:'play',d:2,start:0,pri:3,tesla:1,need:{drop:1},steps:[
  'Down a hallway, so the only way is back to you. Two identical toys: he returns with one, you show the other.',
  'Ten returns in a row indoors.',
  'Long line in the yard, DROP IT at your feet.',
  'An open field with people around.',
  'Full-speed out, full-speed back, into your hand.']},
 {id:'around',name:'Go around',cue:'GO AROUND',b:'play',d:2,start:0,pri:2,tesla:1,steps:[
  'Lure one full circle around you, clockwise. Stay on one direction for a week.',
  'Hand sweep only, no treat. Then teach the other direction separately.',
  'Switch directions at random.',
  'At 6 feet out, then 10.',
  'Circles either way from a hand signal, at a distance, mid-game.']},
 {id:'roller',name:'Frisbee: rollers and take',cue:'TAKE IT',b:'play',d:2,start:0,pri:2,need:{fetch:1},steps:[
  'Soft fabric disc. Tug it, trade it, make it the best toy he owns.',
  'Roll it along the ground so he chases and grabs. No jumping needed.',
  'Rollers in the yard with a clean return.',
  'Very low, slow throws he catches with his feet on the ground.',
  'Catches on the run, brings it back, drops it, resets.']},
 {id:'long',name:'Go long, go short',cue:'GO LONG / GO SHORT',b:'play',d:3,start:0,pri:1,tesla:1,need:{roller:2,fetch:2},steps:[
  'Walk him out 10 feet, turn, and throw low.',
  'GO LONG sends him past 10 feet without you walking.',
  'Add GO SHORT as its own cue at 5 feet.',
  'Mix both in a park.',
  'He reads the cue and is running to the right spot before you throw.']},
 {id:'air',name:'Mid-air catch',cue:'TAKE IT',b:'play',d:3,start:0,pri:1,tesla:1,vet:1,need:{roller:4},steps:[
  'Throws at chest height on soft grass only.',
  'A small hop, landing on all fours. Stop at 5 throws.',
  'Longer throws he runs under.',
  'In a park, with GO LONG.',
  'Clean leaps and soft landings, every time.']},
 // Showtime
 {id:'roll',name:'Roll over',cue:'ROLL OVER',b:'show',d:1,start:0,pri:2,need:{down:1},steps:[
  'From a down, lure his nose to his shoulder until he flops on one side.',
  'Continue the lure all the way over.',
  'Hand signal only.',
  'Cue only, on grass.',
  'Both directions, twice in a row.']},
 {id:'spin',name:'Spin and twirl',cue:'SPIN / TWIRL',b:'show',d:1,start:0,pri:2,steps:[
  'Lure one circle to the left. That is SPIN.',
  'Fade to a small finger circle.',
  'Teach TWIRL to the right, separately.',
  'Random order outside.',
  'Spins at your side in the middle of WITH ME.']},
 {id:'bow',name:'Take a bow',cue:'BOW',b:'show',d:1,start:0,pri:1,steps:[
  'Catch his morning stretch and pay it.',
  'Lure elbows down, hand under his belly to keep the rear up.',
  'Cue only.',
  'In public.',
  'Ends every routine with it.']},
 {id:'weave',name:'Leg weave',cue:'WEAVE',b:'show',d:2,start:0,pri:1,need:{touch:2},steps:[
  'Lure through one leg, then the other.',
  'Two steps in a row.',
  'Hand signals only, five steps.',
  'At walking pace outside.',
  'Ten smooth steps with no hands.']},
 {id:'pretty',name:'Sit pretty',cue:'SIT PRETTY',b:'show',d:3,start:0,pri:1,tesla:1,need:{sit:2},steps:[
  'Back him into a corner for balance. Lift the treat an inch. One second.',
  'Three seconds in the corner. Five reps at most: this is a core workout.',
  'Away from the wall.',
  'Five seconds in public.',
  'Fifteen steady seconds, straight as a column.']},
 {id:'nose',name:'Treat on the nose',cue:'WAIT',b:'show',d:2,start:0,pri:1,tesla:1,need:{leave:2,stay:3},steps:[
  'Pay him for letting you hold his muzzle still.',
  'Treat on the nose for 1 second while you steady him.',
  'Hands off, 3 seconds.',
  'Ten seconds, then the release and the flip-catch.',
  'During SIT PRETTY.']},
 {id:'cup',name:'Cup on the head',cue:'STEADY',b:'show',d:3,start:0,pri:1,tesla:1,need:{pretty:3},steps:[
  'A folded cloth on his head in a sit.',
  'An empty paper cup, 3 seconds.',
  'Empty cup in SIT PRETTY.',
  'An inch of water.',
  'A full cup, held until released.']},
 {id:'bounce',name:'Bounce off me',cue:'HUP',b:'show',d:3,start:0,pri:1,vet:1,need:{touch:3,come:3},steps:[
  'Paws up on your thigh from standing. No launching.',
  'Kneeling, he steps across your leg and off the other side.',
  'He pushes off your braced thigh, low, onto grass.',
  'Hip height with a run-up. Soft landing on all fours.',
  'Full bounce off your chest or back, five reps at most.']},
 {id:'vault',name:'Leap over your back',cue:'OVER',b:'show',d:3,start:0,pri:1,vet:1,need:{bounce:2},steps:[
  'Over your outstretched leg, ankle height.',
  'Over your leg at knee height.',
  'Over your back while you crouch flat.',
  'On hands and knees.',
  'Out of a routine, on one cue.']},
 {id:'flip',name:'The flip',cue:'FLIP',b:'show',d:3,start:0,pri:1,vet:1,need:{vault:3,air:3},steps:[
  'Find an in-person disc-dog or trick coach first. Flips land on twisting hind legs, so do not teach this one alone.',
  'Coach-led, low, on soft ground.',
  'Coach signs off on his landings.',
  'Three reps a session at most.',
  'The finale. Rare, so it stays special and safe.']},
];
// Things to fade out. Tap to count.
window.HABITS = {jump:'Jumped on someone',chew:'Chewed something he shouldn\'t',pee:'Accident in the house',tail:'Tail chasing',lick:'Licking himself a lot',rough:'Too rough with Willow'};
// Starting care dates. m = months between doses, 0 = one-off.
window.CARE = [
 {id:'s-nex',pet:'Spirit',name:'Monthly heartworm, flea and tick dose',last:'2026-12-23',due:'2027-01-23',m:1,note:'NexGard Plus given Dec 23. A Seresto collar does not replace the heartworm part.'},
 {id:'s-bor',pet:'Spirit',name:'Bordetella booster',due:'2027-01-17',m:6,note:'Most daycares ask for this one.'},
 {id:'s-exam',pet:'Spirit',name:'Check-up and dewormer',due:'2027-02-07',m:6,note:''},
 {id:'s-dh',pet:'Spirit',name:'Yearly combo vaccine',due:'2027-08-07',m:12,note:''},
 {id:'s-rab',pet:'Spirit',name:'Rabies',due:'2027-08-07',m:12,note:''},
 {id:'w-nex',pet:'Willow',name:'Monthly flea and heartworm dose',last:'2026-08-07',due:'2026-09-06',m:1,note:'Date is from the shelter record. If he has had doses since, tap Done and set the last date.'},
 {id:'w-rab',pet:'Willow',name:'Rabies',due:'2027-06-30',m:12,note:''},
 {id:'t-nex',pet:'Tilly',name:'Flea and heartworm dose',due:'',m:1,note:'Ask Summer for the last date.'},
 {id:'t-rab',pet:'Tilly',name:'Rabies',due:'',m:12,note:'Ask Summer for the last date.'},
];
