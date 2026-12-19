
// Seconds, cue and movement. Rest is included in session time.
const hands=[
["Soft touches","Start slowly. Slide the puck to each light and stop it with a soft blade."],
["Top hand turns","Let your top hand turn the stick. Keep your bottom hand loose."],
["Backhand catch","On the backhand, let the blade travel a little with the puck."],
["Peek up","After a few taps, peek up and call out a colour you see. Slow down if you need to."],
["Pick your best","Choose the move that felt smoothest. Finish with quiet, careful touches."]
].flatMap(([name,cue],i)=>[[45,name,cue],[15,i===4?"Cool down":"Take a break",i===4?"Relax your hands and walk slowly.":"Shake out your hands. Get ready for "+["","top hand turns","a backhand catch","a quick peek","your favourite move"][i+1]+"."]])
const feet=[
[60,"Warm up","March easily. Swing your arms, then take small steps sideways. Stay at a pace where you can chat."],
[30,"Chair squats","Use a sturdy chair against a wall. Feet apart, sit back until you touch the seat. Stand slowly. Try 4, then rest."],
[15,"Take a breather","Walk slowly. Make sure both sides are clear."],
[30,"Mirror shuffle","Face a grown-up. Copy two small side steps, then freeze. Try the other way. Keep your feet apart."],
[15,"Water break","Relax your shoulders. Take a sip if you like."],
[30,"Wall pushes","Palms on a sturdy wall at shoulder height. Bend your elbows, bring your chest closer, then gently push away. Try 4."],
[15,"Reset","Shake out your arms. Stay near the wall for balance."],
[30,"Flamingo freeze","Touch the wall for support. Lift one foot a little for 5 seconds. Switch sides. Keep your eyes up."],
[15,"Ready position","Stand with feet apart and knees soft. Breathe normally."],
[30,"Quick feet","March a little faster for 3 seconds, then walk easily for 7. Try 3 times. Stay light and quiet."],
[30,"Cool down","Walk slowly and let your arms swing. Keep walking afterwards until you feel relaxed."]
]
const plays=[
 // Each frame stores the player, teammate, opponent and puck, plus a short coaching cue.
 ["Give and go","Attack","Pass, then move to an open spot where you can get it back.",[
 [205,210,295,64,335,155,224,205,"Spot your teammate","Look up. Your teammate is wide open across the ice."],
 [215,210,295,64,330,134,310,74,"Pass to their stick","Send the puck across while the lane is clear."],
 [427,215,317,62,342,114,332,72,"Go past the defender","Skate into the empty lane. Turn your stick blade toward your teammate."],
 [446,197,317,62,353,121,462,187,"Get it back","Call for it. Cushion the puck as it reaches you and look at the net."]
 ],"After you pass, where do you go?",["To open ice with my stick ready","Right beside my teammate"],0],
 ["Find a passing lane","Support","If their stick blocks the pass, move until you can see your teammate’s blade.",[
 [387,75,220,196,300,132,236,189,"See the roadblock","Your teammate has the puck. The other player is in the way."],
 [307,47,223,195,309,147,239,188,"Slide into space","Move sideways to give your teammate a new angle."],
 [295,46,223,195,319,151,279,57,"Show a target","Tap your stick once and catch the pass on the ice."]],"What makes you easier to pass to?",["Hiding behind a defender","Moving to a clear lane"],1],
 ["Protect the middle","Defence","Stay between the puck and your net. Use your stick and feet, with no body contact.",[
 [219,124,264,245,345,74,329,82,"Find your net","You are defending the left net. Look at the puck and the space in front of your goalie."],
 [171,98,219,214,256,59,240,68,"Match their speed","Move back toward your net. Keep your stick on the ice."],
 [126,96,169,189,174,45,158,54,"Keep them wide","Stay on the inside. Let the attacker take the longer route by the boards."]],"Which space do you protect first?",["The middle near my net","The far corner"],0],
 ["Break out wide","Breakout","Peek over your shoulder before the puck comes. Find the next open space.",[
 [160,72,92,171,187,152,103,156,"Check behind you","Your team has the puck near the left net. Look up the boards to your right."],
 [165,40,92,171,158,164,150,50,"Meet the pass","Show your blade near the boards. Move toward the puck to catch it."],
 [317,43,218,122,202,110,335,47,"Head up ice","The way ahead is clear. Carry the puck along the boards. Keep looking for a pass."]],"When should you peek up ice?",["Only after I catch the puck","Before the pass reaches me"],1],
 ["Two against one","Attack","Watch the defender’s stick. Pass when the lane opens. Take the shot if the pass is blocked.",[
 [288,69,285,227,393,155,305,76,"Stay spread out","Two teammates face one defender. Keep space between the two lanes."],
 [398,64,407,235,436,113,414,71,"Read the stick","The defender moves toward you. Look across for your teammate."],
 [415,64,437,214,451,103,453,205,"Pass into space","Slide the puck ahead of your teammate. Keep skating to help."]],"The defender blocks the pass but you have an open shot. What now?",["Force the pass","Shoot at the open net"],1],
 ["Backcheck home","Defence","After losing the puck, skate back through the middle and look for an open opponent.",[
 [431,202,325,156,344,79,327,76,"Turn back fast","They won the puck and are going left. Turn toward your net."],
 [252,166,241,102,255,57,238,60,"Take the middle","Your teammate is following the puck. You can help guard the middle."],
 [115,154,162,100,174,55,157,58,"Look around","Check for another attacker. Keep your stick down to take away a pass."]],"Your teammate is already chasing. Where can you help?",["In the open middle","Alongside them in the corner"],0],
 ["Stay onside","Attack","Let the puck cross the attacking blue line before both your skates do.",[
 [316,222,274,75,455,139,292,75,"See the blue line","You are heading right. Your teammate is bringing the puck up the ice."],
 [352,221,328,71,468,145,345,71,"Slow down","Glide along this side of the blue line. Keep watching the puck."],
 [351,178,388,72,469,129,405,72,"Puck first","The puck is safely across the line. Now you can go."],
 [456,209,423,73,479,129,440,73,"Find space","Skate into the open lane. Give your teammate a passing option."]],"What should go over the attacking blue line first?",["Both my skates","The puck"],1],
 ["Far post finish","Support","Go to the open side of the net with your stick down. Stay outside the blue paint.",[
 [292,228,347,55,434,109,364,60,"Look across","Your teammate has the puck high on the picture. The defender is facing them."],
 [439,226,451,53,481,96,466,60,"Head to the far post","Skate along the other side. Look back at the puck."],
 [509,195,486,59,505,99,496,182,"Be ready","Stop outside the crease. Give your teammate a target for a short pass."]],"Where should your blade be?",["On the ice","Up in the air"],0]
]
// Provider, video id, category, lesson, observation and a child-friendly adaptation.
const clips=[
["SuperDeker","rb6uuwePVnc","SuperDeker","First round","See how the puck finds the next light.","Try one gentle round. Count smooth stops instead of points."],
["SuperDeker","Y8JrzW6lzqY","SuperDeker","Rebound bands","Watch the angle the puck takes off the band.","If your board has bands, gently bank the puck and catch it three times on each side."],
["iTrain Hockey","zt80WIa8RGI","Puck control","Stickhandling ABCs","Notice the turn of the top wrist.","With a soft ball, try six quiet taps in front of your toes."],
["Coach Jeremy","QaSaycXE-V8","Puck control","Soft hands at home","Look for space between the hands and body.","Slide a ball from one shoe to the other. Try a wider reach next."],
["iTrain Hockey","uYDT5-jr1ro","Puck control","Keep the puck close","Watch the blade turn over the puck.","Draw a slow figure eight around two rolled socks with a soft ball."],
["Glice","708997169","Puck control","Hands before the shot","Look for the moment the player looks up.","With a coach, move a puck sideways and pause with your eyes on a target."],
["iTrain Hockey","kbBcz7HdHZo","Passing","Pass to a target","Watch how the stick points after a pass.","Sweep a soft ball through a gate made of two shoes. Widen the gate if you need to."],
["iTrain Hockey","24HZWzp3pJs","Passing","Catch a tricky pass","Notice how the blade reaches out to help.","Ask a grown-up to roll a ball a little to each side. Cushion it with your blade."],
["Pügi","128258280","Passing","V passes","Follow the V from one side of the stick to the other.","Roll a soft ball to a grown-up. Ask them to roll it back to your other side."],
["Trevor Morgan","193795563","Passing","Catch across your body","Watch the blade give a little on the catch.","At practice, ask for a slow pass and bring it across your body. Stop before shooting."],
["iTrain Hockey","HQY14pYYWuQ","Shooting","First wrist shot","Watch the puck roll along the blade.","With your coach and a clear net, try three gentle low shots."],
["Trevor Morgan","193773113","Shooting","Side-on wrist shot","Look for the weight shift from back foot to front.","At the rink, point your shoulder at a target. Practise the shift without a puck first."],
["Trevor Morgan","193774405","Shooting","Face the net","Look at where the toes point.","With a coach, face an empty net and aim low. Keep your finish low too."],
["Academy of Hockey","122318691","Skating","Long skating strides","Watch the foot return beneath the hips.","Glide on two feet between easy pushes. Try both sides."],
["Burnaby 8 Rinks","37760926","Skating","Tight turns","Watch where the head turns first.","Skate a wide circle around a cone. Look where you want to finish."],
["How to Hockey","19524628","Skating","Hockey stop","Watch how the knees bend before the stop.","With a coach, start at walking speed. Leave lots of room to stop."],
["iTrain Hockey","vvK7vDyt_Nk","Skating","Feel your edges","Look at the curve each skate makes.","With a coach, trace a shallow S on two skates."],
["M2 Hockey","7044412","Game sense","Escape turns","Watch the player change direction to find space.","At the rink, look over your shoulder before turning away from a cone."],
["Ice Hockey Systems","177725262","Game sense","Breakout by the boards","Watch how the player collects the puck along the wall.","Point to the next safe pass. Then try Break out wide in the playbook."],
["iTrain Hockey","YN3leL6XZIc","Game sense","Read a two-on-one","Look at the defender’s stick before the pass.","Pause before the choice. Would you shoot or pass? Try Two against one in the playbook."],
["iTrain Hockey","ZD8cMYBVkTc","Game sense","Playing without the puck","Follow a player without the puck.","Pause the clip. Point to open ice where you could help."],
["Shea Pierre","351974374","Dryland","Mirror shuffle","Watch the distance between the feet.","Copy a grown-up’s small side steps for 10 seconds, then switch leaders."],
["USA Hockey","WXyTOfCkWmE","Dryland","Hopscotch balance","Look for a steady finish.","Step through a chalk hopscotch pattern. Freeze like a statue at the end."],
["USA Hockey","Qa1HZctBpOo","Dryland","Quick dots","Notice the order of the steps.","Use chalk dots. Slowly step from one to another. Let a grown-up call the next dot."]
]

