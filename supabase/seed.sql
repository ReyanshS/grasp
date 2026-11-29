-- Seed data. Safe to run more than once (skips rows that already exist).
-- Topics and scenes come from /data/scenes.json (see the generated block at the end).

-- 64 daily prompts: 8 topics x 8, spread across A2 / B1 / B2.
-- Short, friendly, answerable out loud in under 90 seconds.
insert into public.prompts (text, level, topic)
select v.text, v.level::public.english_level, v.topic
from (values
  -- Food
  ('What did you eat for breakfast today? Describe it.', 'A2', 'Food'),
  ('What is your favorite food? Why do you like it?', 'A2', 'Food'),
  ('What do you usually eat for lunch at school?', 'A2', 'Food'),
  ('Describe a typical meal from your home country.', 'B1', 'Food'),
  ('Tell me about the strangest food you have tried in this country.', 'B1', 'Food'),
  ('Would you rather cook at home or eat at a restaurant? Why?', 'B1', 'Food'),
  ('Explain how to cook a simple dish you know well, step by step.', 'B2', 'Food'),
  ('How is food culture here different from your home country?', 'B2', 'Food'),

  -- School
  ('What is your favorite class this year? Why?', 'A2', 'School'),
  ('Describe your school in three or four sentences.', 'A2', 'School'),
  ('What do you do between classes?', 'A2', 'School'),
  ('Tell me about a teacher who helped you.', 'B1', 'School'),
  ('What is the hardest thing about going to school in a new country?', 'B1', 'School'),
  ('Describe a project or piece of homework you are proud of.', 'B1', 'School'),
  ('Should students wear school uniforms? Give your opinion.', 'B2', 'School'),
  ('How is a school day here different from a school day at home?', 'B2', 'School'),

  -- Shopping
  ('What did you buy last week?', 'A2', 'Shopping'),
  ('Describe your favorite store.', 'A2', 'Shopping'),
  ('What would you buy with twenty dollars?', 'A2', 'Shopping'),
  ('Do you like shopping online or in stores? Why?', 'B1', 'Shopping'),
  ('Describe a gift you bought for someone.', 'B1', 'Shopping'),
  ('Tell me about a time you returned something to a store.', 'B1', 'Shopping'),
  ('How do you decide if something is worth the money?', 'B2', 'Shopping'),
  ('Talk about a time you needed help in a store. What did you say?', 'B2', 'Shopping'),

  -- Travel
  ('How do you get to school every day?', 'A2', 'Travel'),
  ('Describe a place you want to visit.', 'A2', 'Travel'),
  ('What do you pack in your bag for a trip?', 'A2', 'Travel'),
  ('Tell me about the trip that brought you to this country.', 'B1', 'Travel'),
  ('What should a visitor see in your hometown?', 'B1', 'Travel'),
  ('Would you rather travel by train, plane or car? Why?', 'B1', 'Travel'),
  ('Describe a time you got lost. What did you do?', 'B2', 'Travel'),
  ('How do you ask a stranger for directions politely? Give an example.', 'B2', 'Travel'),

  -- Making friends
  ('Introduce yourself as if you are meeting someone new.', 'A2', 'Making friends'),
  ('Describe your best friend.', 'A2', 'Making friends'),
  ('Invite a friend to do something with you this weekend.', 'A2', 'Making friends'),
  ('How did you meet one of your friends here?', 'B1', 'Making friends'),
  ('What do you like to talk about with new people?', 'B1', 'Making friends'),
  ('Tell me about something fun you did with friends.', 'B1', 'Making friends'),
  ('What makes it hard to make friends in a new language?', 'B2', 'Making friends'),
  ('Give advice to a new exchange student who feels lonely.', 'B2', 'Making friends'),

  -- Health
  ('How do you feel today? Why?', 'A2', 'Health'),
  ('What do you do to stay healthy?', 'A2', 'Health'),
  ('What sport or exercise do you like?', 'A2', 'Health'),
  ('Describe what you do when you have a cold.', 'B1', 'Health'),
  ('How much sleep do you get? Is it enough?', 'B1', 'Health'),
  ('What helps you relax when you feel stressed?', 'B1', 'Health'),
  ('Explain to a doctor that you have a headache and a fever.', 'B2', 'Health'),
  ('Should schools start later so students can sleep more? Why or why not?', 'B2', 'Health'),

  -- Free time
  ('What did you do last weekend?', 'A2', 'Free time'),
  ('What is your favorite movie or show?', 'A2', 'Free time'),
  ('What do you like to do after school?', 'A2', 'Free time'),
  ('Describe a hobby you enjoy and how you started it.', 'B1', 'Free time'),
  ('Tell me about a song you like and why.', 'B1', 'Free time'),
  ('Describe your perfect Saturday.', 'B1', 'Free time'),
  ('Recommend a book, game or show to a friend. Try to convince them.', 'B2', 'Free time'),
  ('Do you spend too much time on your phone? Explain.', 'B2', 'Free time'),

  -- Emergencies
  ('What number do you call in an emergency here?', 'A2', 'Emergencies'),
  ('What would you do if you lost your phone?', 'A2', 'Emergencies'),
  ('Ask someone for help because you are lost.', 'A2', 'Emergencies'),
  ('What would you say if you missed the last bus home?', 'B1', 'Emergencies'),
  ('Describe what to do when the fire alarm rings at school.', 'B1', 'Emergencies'),
  ('What would you do if you lost your wallet?', 'B1', 'Emergencies'),
  ('Explain to your host family that you feel sick and need to go home.', 'B2', 'Emergencies'),
  ('Describe how you would help someone who fell and got hurt.', 'B2', 'Emergencies')
) as v(text, level, topic)
where not exists (select 1 from public.prompts p where p.text = v.text);

-- BEGIN scenes (generated by scripts/scenes-to-sql.mjs from data/scenes.json; do not edit by hand)
-- 9 topics, 32 scenes.
insert into public.topics (name, icon)
select v.name, v.icon
from (values
  ('Food', 'Utensils'),
  ('School', 'School'),
  ('Shopping', 'ShoppingBag'),
  ('Travel', 'Plane'),
  ('Making friends', 'Handshake'),
  ('Health', 'HeartPulse'),
  ('Free time', 'Gamepad2'),
  ('Emergencies', 'Siren'),
  ('Debates', 'Scale')
) as v(name, icon)
where not exists (select 1 from public.topics t where t.name = v.name);

insert into public.scenes (topic_id, title, role_a, role_a_brief, role_b, role_b_brief, goal, level, kind, turns_per_role)
select t.id, v.title, v.role_a, v.role_a_brief, v.role_b, v.role_b_brief, v.goal, v.level::public.english_level, v.kind::public.scene_kind, v.turns_per_role
from (values
  (1, 'Food', 'Lunch at a café', 'Customer', 'You are hungry and you have $10. Ask what is good today, then order one meal and one drink.', 'Server', 'Greet the customer and suggest today''s special. Answer their questions, take the order and tell them the price.', 'Order a meal and a drink for $10 or less.', 'A2', 'roleplay', 4),
  (2, 'Food', 'Cooking dinner together', 'Exchange student', 'You want to cook a dish from your home country for your host family this weekend. Explain the dish and what you need to buy.', 'Host sibling', 'You are excited to help. Ask about ingredients you don''t know, and suggest where to buy them or what to use instead.', 'Agree on one dish and a shopping list with at least four things.', 'B1', 'roleplay', 4),
  (3, 'Food', 'The wrong order', 'Customer', 'The server brought the wrong dish, and it might have nuts in it. You are allergic to nuts. Explain the problem politely but clearly.', 'Server', 'Apologize for the mistake. Ask questions about the allergy, check with the kitchen, and offer a safe solution.', 'Get the right meal and make sure it is safe to eat.', 'B2', 'roleplay', 4),
  (4, 'School', 'Finding your classroom', 'New student', 'It is your first day and you are lost. Your science class is in room 214. Ask someone in the hallway for help.', 'Student in the hallway', 'Give clear directions to room 214. Be friendly and ask the new student a question or two about themselves.', 'Learn how to get to room 214.', 'A2', 'roleplay', 4),
  (5, 'School', 'Group project plan', 'Classmate', 'You and your partner have a history presentation due on Friday. Suggest how to split the work and when to meet.', 'Classmate', 'You have sports practice on Wednesday after school. Say which parts you''d like to do and suggest a better time to meet.', 'Agree who does what, and when you will meet.', 'B1', 'roleplay', 4),
  (6, 'School', 'Asking for more time', 'Student', 'You were sick for three days and missed the deadline for an essay. Ask your teacher for more time and explain your plan.', 'Teacher', 'You are fair, but you want to understand what happened and how much work is already done before you agree.', 'Agree on a new due date.', 'B2', 'roleplay', 4),
  (7, 'Shopping', 'Buying a charger', 'Customer', 'Your phone charger broke. Ask for a new one, ask about the price, and choose one.', 'Shop assistant', 'Ask what kind of phone the customer has. Describe two chargers: a cheap one and a fast one.', 'Buy the right charger.', 'A2', 'roleplay', 4),
  (8, 'Shopping', 'Returning a sweater', 'Customer', 'You bought a sweater last week, but it is too small. You have the receipt. Ask to return it.', 'Store clerk', 'Explain the store''s rules: refunds within 14 days with a receipt, or an exchange. Help the customer choose.', 'Get an exchange or a refund.', 'B1', 'roleplay', 4),
  (9, 'Shopping', 'A gift for your host mom', 'Shopper', 'Your host mom''s birthday is on Sunday. You have $30, but you''re not sure what she likes. Ask your friend for ideas.', 'Friend', 'You know her well. Share ideas and opinions, and say why one of the shopper''s ideas might not be a good choice.', 'Choose a gift together.', 'B2', 'roleplay', 4),
  (10, 'Travel', 'Buying a train ticket', 'Traveler', 'You want to go downtown today and come back this evening. Buy a ticket and ask when the next train leaves.', 'Ticket agent', 'Ask if they want one-way or round trip, and whether they are a student. Tell them the price and the train times.', 'Buy a ticket and learn when the train leaves.', 'A2', 'roleplay', 4),
  (11, 'Travel', 'Missed the bus', 'Student', 'You just missed the school bus. Call your host parent, explain what happened and ask for help.', 'Host parent', 'You are busy at work and can''t leave right now. Talk through other ways to get to school safely.', 'Agree on how you will get to school.', 'B1', 'roleplay', 4),
  (12, 'Travel', 'Lost luggage', 'Passenger', 'You just landed, but your suitcase didn''t come out. Explain the problem and describe your bag in detail.', 'Airline agent', 'Ask for the flight and a description of the bag. Explain what happens next and when it might arrive.', 'Report the bag and find out when it will arrive.', 'B2', 'roleplay', 4),
  (13, 'Making friends', 'New seat at lunch', 'Exchange student', 'You sit down at lunch next to someone you don''t know. Say hello, introduce yourself and ask a question.', 'Student', 'You are friendly and curious. Ask about the student''s home country and tell them something about yourself.', 'Learn three things about each other.', 'A2', 'roleplay', 4),
  (14, 'Making friends', 'Joining a club', 'Student', 'You saw a poster for the robotics club. Ask a member what the club does, when it meets, and if beginners can join.', 'Club member', 'You love the club. Explain what you do, when you meet, and invite the student to the next meeting.', 'Decide if you will go to the next meeting.', 'B1', 'roleplay', 4),
  (15, 'Making friends', 'Weekend plans', 'Friend', 'You want to hang out on Saturday. Suggest a plan and try to get your friend excited about it.', 'Friend', 'You have a family event on Saturday morning and not much money this week. Suggest changes to the plan.', 'Agree on a time, a place and an activity.', 'B2', 'roleplay', 4),
  (16, 'Health', 'At the school nurse', 'Student', 'You have a headache and you feel very tired. Go to the nurse and explain how you feel.', 'School nurse', 'Ask when it started, if they slept and ate, and how bad it is. Then give simple advice.', 'Explain how you feel and get advice.', 'A2', 'roleplay', 4),
  (17, 'Health', 'Booking a doctor visit', 'Student', 'You have had a sore throat for three days. Call the clinic to make an appointment. You have class until 3 pm.', 'Clinic receptionist', 'Ask what the problem is and how long it has lasted. Offer a few times, including one that is a bit difficult.', 'Book a time that fits your schedule.', 'B1', 'roleplay', 4),
  (18, 'Health', 'At the pharmacy', 'Customer', 'You have a bad cold and want medicine. You already take allergy pills every day. Describe your symptoms.', 'Pharmacist', 'Ask about symptoms and other medicine. Recommend something safe and explain how and when to take it.', 'Get the right medicine and know how to take it.', 'B2', 'roleplay', 4),
  (19, 'Free time', 'Choosing a movie', 'Friend', 'You want to watch a movie together tonight. Suggest a few movies and say why you like them.', 'Friend', 'You really don''t like scary movies. Say what kinds of movies you like and suggest one.', 'Pick one movie together.', 'A2', 'roleplay', 4),
  (20, 'Free time', 'Teach me your game', 'Student', 'Teach your friend a game or sport that is popular in your home country. Explain the rules step by step.', 'Friend', 'You have never played this game. Ask questions whenever something isn''t clear, then repeat the rules back.', 'Your friend can explain the rules back to you.', 'B1', 'roleplay', 4),
  (21, 'Free time', 'Try my hobby', 'Bored friend', 'Your weekends feel boring, but you''re not sure about new hobbies. Ask questions and share your doubts.', 'Friend with a hobby', 'You love your hobby. Explain why it''s fun, answer every doubt, and suggest an easy way to try it.', 'Agree to try the hobby once, with a plan.', 'B2', 'roleplay', 4),
  (22, 'Emergencies', 'Lost phone at the mall', 'Student', 'You can''t find your phone at the mall. Go to the information desk and ask for help.', 'Information desk staff', 'Ask what the phone looks like and where they last had it. Explain what they should do next.', 'Describe your phone and learn what to do next.', 'A2', 'roleplay', 4),
  (23, 'Emergencies', 'Calling for help', 'Witness', 'Your friend fell off a bike in the park and hurt their arm. Call emergency services and explain what happened.', 'Emergency dispatcher', 'Stay calm. Ask where they are, what happened and if the friend is awake. Tell them what to do while they wait.', 'Give the location and describe the injury clearly.', 'B1', 'roleplay', 4),
  (24, 'Emergencies', 'Power cut in a storm', 'Exchange student', 'A storm knocked out the power and your host family is away until tonight. Call the neighbor and explain the situation.', 'Neighbor', 'Stay calm and ask questions about the house and how they feel. Give clear safety advice and offer to help.', 'Make a safe plan until your host family is back.', 'B2', 'roleplay', 4),
  (25, 'Debates', 'Apples or bananas?', 'Team Apples', 'Say why apples are the better fruit. Give two or three reasons, like taste, health or how easy they are to carry, and answer what your partner says.', 'Team Bananas', 'Say why bananas are the better fruit. Give two or three reasons, like taste, energy or price, and answer what your partner says.', 'Convince your partner that your fruit is better.', 'A2', 'debate', 3),
  (26, 'Debates', 'Cats or dogs?', 'Team Cats', 'Say why cats are the better pet. Talk about how they act, how much work they are and what they are like at home. Answer your partner''s reasons.', 'Team Dogs', 'Say why dogs are the better pet. Talk about how they act, playing outside and being friends with people. Answer your partner''s reasons.', 'Convince your partner that your pet is better.', 'A2', 'debate', 3),
  (27, 'Debates', 'Pizza or burgers?', 'Team Pizza', 'Say why pizza is the better food. Talk about taste, sharing with friends and how many kinds there are. Answer your partner''s reasons.', 'Team Burgers', 'Say why burgers are the better food. Talk about taste, how fast they are to eat and what you can put on them. Answer your partner''s reasons.', 'Convince your partner that your food is better.', 'A2', 'debate', 3),
  (28, 'Debates', 'Summer or winter?', 'Team Summer', 'Say why summer is the best season. Talk about the weather, holidays and things you can do outside. Answer your partner''s reasons.', 'Team Winter', 'Say why winter is the best season. Talk about snow, holidays and cozy things to do at home. Answer your partner''s reasons.', 'Convince your partner that your season is better.', 'A2', 'debate', 3),
  (29, 'Debates', 'Beach or mountains?', 'Team Beach', 'Argue that a trip to the beach is the better holiday. Give reasons with examples from your life or your home country, and answer your partner''s points.', 'Team Mountains', 'Argue that a trip to the mountains is the better holiday. Give reasons with examples from your life or your home country, and answer your partner''s points.', 'Convince your partner where to go on holiday.', 'B1', 'debate', 3),
  (30, 'Debates', 'Books or movies?', 'Team Books', 'Argue that reading a story is better than watching it as a movie. Use an example of a story you know, and answer your partner''s points.', 'Team Movies', 'Argue that watching a story as a movie is better than reading it. Use an example of a movie you know, and answer your partner''s points.', 'Convince your partner which way to enjoy a story is better.', 'B1', 'debate', 3),
  (31, 'Debates', 'Mornings or nights?', 'Team Mornings', 'Argue that getting up early is better than staying up late. Talk about school, energy and how you feel, and answer your partner''s points.', 'Team Nights', 'Argue that staying up late is better than getting up early. Talk about free time, focus and how you feel, and answer your partner''s points.', 'Convince your partner which time of day is better.', 'B1', 'debate', 3),
  (32, 'Debates', 'City or countryside?', 'Team City', 'Argue that living in a city is better. Talk about school, transport and things to do, with examples from your exchange or your home town.', 'Team Countryside', 'Argue that living in the countryside is better. Talk about nature, safety and space, with examples from your exchange or your home town.', 'Convince your partner where it''s better to live.', 'B1', 'debate', 3)
) as v(pos, topic, title, role_a, role_a_brief, role_b, role_b_brief, goal, level, kind, turns_per_role)
join public.topics t on t.name = v.topic
where not exists (select 1 from public.scenes s where s.topic_id = t.id and s.title = v.title)
order by v.pos;
-- END scenes
