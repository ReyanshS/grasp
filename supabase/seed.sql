-- Seed data. Safe to run more than once (skips rows that already exist).
-- Topics and scenes are added with the roleplay feature (from /data/scenes.json).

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
