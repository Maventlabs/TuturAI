/**
 * Listening bank: ten one-minute recordings per level, one question per
 * recording.
 *
 * Every script is written to be answerable only from what is said, and every
 * question paraphrases the audio instead of repeating it. Beginner items test
 * specific information in everyday situations; intermediate items add
 * paraphrase, numbers and speaker intention; advanced items rely on inference,
 * stance and plausible distractors.
 *
 * `voices` maps a speaker label to a Piper voice. Dialogues alternate voices so
 * the two speakers stay distinguishable for the whole minute.
 */

export const LISTENING_BANK = [
  // ---------------------------------------------------------------- beginner
  {
    id: 'listening-beginner-01',
    level: 'beginner',
    title: 'Library closing announcement',
    topic: 'Pengumuman perpustakaan',
    lines: [
      ['lessac', 'Good morning, everyone. This is a short announcement for all library users.'],
      ['lessac', 'Because of the storm warning, the library will close at four o\u2019clock this afternoon instead of eight.'],
      ['lessac', 'If you have books to return, please use the drop box beside the main entrance, because the front desk will be closed after three thirty.'],
      ['lessac', 'The study rooms on the second floor will stay open until three, but the computer room on the first floor is already closed.'],
      ['lessac', 'Tomorrow we will open at the usual time, nine in the morning.'],
      ['lessac', 'Students who booked a group room for this evening should speak to Mrs Patel at the front desk before three o\u2019clock to move the booking to next week.'],
      ['lessac', 'Finally, the book sale planned for Saturday will now take place on Sunday, from ten until two.'],
      ['lessac', 'Thank you for your understanding, and please take care on your way home.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Why will the library close early today?',
      options: [
        'Severe weather is expected',
        'The staff have a training afternoon',
        'The building is being cleaned',
        'A public holiday begins at four',
      ],
      correctOption: 0,
      explanation:
        'The announcement gives the storm warning as the reason for closing at four instead of eight. Training and cleaning are never mentioned.',
      evidence: 'Because of the storm warning, the library will close at four o\u2019clock this afternoon instead of eight.',
    },
  },
  {
    id: 'listening-beginner-02',
    level: 'beginner',
    title: 'Directions to the train station',
    topic: 'Menanyakan arah',
    lines: [
      ['ryan', 'Excuse me, sorry to bother you. Could you tell me how to get to the train station from here?'],
      ['alba', 'Of course. It\u2019s about a ten-minute walk. Go straight along this road until you reach the post office, then turn left into Mill Road.'],
      ['ryan', 'Left at the post office, into Mill Road. Got it.'],
      ['alba', 'That\u2019s right. Keep going past the bakery, and you\u2019ll see a small park on your right. The station entrance is just after the park, next to the car hire place.'],
      ['ryan', 'Is there a ticket machine at that entrance, or do I need to go to the main hall?'],
      ['alba', 'There are two machines by the side entrance, but they only take cards. If you want to pay in cash, use the main hall.'],
      ['ryan', 'Cards are fine. And how often do the trains run to Bristol?'],
      ['alba', 'Every twenty minutes, I think. But it\u2019s a bank holiday today, so check the screen when you get there.'],
      ['ryan', 'I will. Thanks very much for your help.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which road should the man turn into after the post office?',
      options: ['Station Road', 'Mill Road', 'Park Lane', 'Bakery Street'],
      correctOption: 1,
      explanation:
        'The woman says to go straight until the post office and then turn left into Mill Road. The bakery and the park come later, so they are not the turning.',
      evidence: 'Go straight along this road until you reach the post office, then turn left into Mill Road.',
    },
  },
  {
    id: 'listening-beginner-03',
    level: 'beginner',
    title: 'Dental appointment message',
    topic: 'Pesan janji temu',
    lines: [
      ['alba', 'Hello, this is a message from Green Street Dental for Mr Rahman.'],
      ['alba', 'You had an appointment with us on Tuesday the twelfth at half past two, but the dentist has been called away that afternoon, so we need to move it.'],
      ['alba', 'We can offer you Thursday the fourteenth at a quarter to four, or the same time on Friday the fifteenth.'],
      ['alba', 'Please bring your insurance card, because the details we have are out of date.'],
      ['alba', 'Also, the lift is being repaired this week, so if stairs are difficult for you, ask for the ground-floor room when you arrive.'],
      ['alba', 'If neither time works, call us back before six this evening and we\u2019ll find something next week.'],
      ['alba', 'Thank you, and sorry for the change.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which appointment does the clinic offer first?',
      options: [
        'Friday the fifteenth at 3:45',
        'Thursday the twelfth at 3:45',
        'Thursday the fourteenth at 3:45',
        'Friday the twelfth at 4:45',
      ],
      correctOption: 2,
      explanation:
        'The message offers Thursday the fourteenth at a quarter to four. The fifteenth is the second option, and the twelfth was the original appointment.',
      evidence: 'We can offer you Thursday the fourteenth at a quarter to four, or the same time on Friday the fifteenth.',
    },
  },
  {
    id: 'listening-beginner-04',
    level: 'beginner',
    title: 'At the supermarket',
    topic: 'Belanja kebutuhan rumah',
    lines: [
      ['lessac', 'Did you find everything on the list?'],
      ['ryan', 'Almost. I got the rice, the eggs, and the tomatoes, but they didn\u2019t have the bread you like, so I bought rolls instead.'],
      ['lessac', 'That\u2019s fine. Did you remember the milk?'],
      ['ryan', 'We still have half a bottle in the fridge, so I skipped it. But I did pick up coffee, because we were nearly out.'],
      ['lessac', 'Good. Oh, and I asked for lemons for the fish tonight.'],
      ['ryan', 'They only had the small ones in a bag of six. I took one bag, but honestly they looked a bit old.'],
      ['lessac', 'We can use them in tea if they\u2019re too sour for the fish. Anything else?'],
      ['ryan', 'The total was thirty-two pounds, which is more than I expected. The coffee was almost nine pounds on its own.'],
      ['lessac', 'Next time we\u2019ll get the larger tin. It lasts longer and costs less per cup.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which item did the man decide not to buy?',
      options: ['Bread', 'Milk', 'Coffee', 'Lemons'],
      correctOption: 1,
      explanation:
        'He bought rolls because the bread was unavailable, and he did buy coffee and lemons. He skipped the milk because half a bottle was still in the fridge.',
      evidence: 'We still have half a bottle in the fridge, so I skipped it.',
    },
  },
  {
    id: 'listening-beginner-05',
    level: 'beginner',
    title: 'Bus station announcement',
    topic: 'Pengumuman terminal bus',
    lines: [
      ['ryan', 'Attention, passengers. The coach to Manchester, service number forty-two, is now boarding at platform six.'],
      ['ryan', 'This is a change from the usual platform three, because of repair work on the roof.'],
      ['ryan', 'Passengers should have their tickets ready, and large suitcases must go in the hold, not in the aisle.'],
      ['ryan', 'The coach will leave at eleven fifteen, five minutes later than scheduled, because the driver is waiting for two connecting passengers from the airport bus.'],
      ['ryan', 'If you are travelling to Stockport, you can stay on this coach; the first stop is Stockport, at about eleven fifty.'],
      ['ryan', 'Passengers for the twelve o\u2019clock service to Leeds should go to platform two, which is outside, on the left of the main doors.'],
      ['ryan', 'Finally, the café on the first floor is closed today, but there is a small shop next to the ticket office.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which platform does the Manchester coach leave from today?',
      options: ['Platform three', 'Platform two', 'Platform four', 'Platform six'],
      correctOption: 3,
      explanation:
        'The announcement says the coach is boarding at platform six instead of the usual platform three. Platform two is for the Leeds service.',
      evidence: 'The coach to Manchester, service number forty-two, is now boarding at platform six.',
    },
  },
  {
    id: 'listening-beginner-06',
    level: 'beginner',
    title: 'Meeting a new neighbour',
    topic: 'Tetangga baru',
    lines: [
      ['alba', 'Hello! You must be the new tenant in number fourteen. I\u2019m Claire, from across the road.'],
      ['ryan', 'Nice to meet you, Claire. I\u2019m Daniel. Yes, we moved in on Saturday.'],
      ['alba', 'How are you finding the area so far?'],
      ['ryan', 'Quiet, which is a nice change. We came from Sydney, so the weather here is certainly different.'],
      ['alba', 'I can imagine. There\u2019s a good bakery two streets away, and the market on Saturday mornings is worth a visit.'],
      ['ryan', 'Someone at work mentioned the market. Is it expensive?'],
      ['alba', 'Not at all, especially the vegetables. Oh, and a word of warning: the recycling truck comes very early on Mondays, around six.'],
      ['ryan', 'Thanks for the warning. We haven\u2019t found the recycling bins yet, actually.'],
      ['alba', 'They\u2019re behind the building, next to the bike store. I\u2019ll show you tomorrow if you like.'],
    ],
    question: {
      type: 'true-false-not-given',
      prompt: 'Daniel moved to the area from Canada.',
      options: ['True', 'False', 'Not Given'],
      correctOption: 1,
      explanation:
        'He says the family came from Sydney, so the statement is false. The audio never mentions Canada.',
      evidence: 'We came from Sydney, so the weather here is certainly different.',
    },
  },
  {
    id: 'listening-beginner-07',
    level: 'beginner',
    title: 'Ordering at a café',
    topic: 'Memesan di kafe',
    lines: [
      ['lessac', 'Hi there, what can I get you?'],
      ['ryan', 'Can I have a cheese sandwich and a hot chocolate, please?'],
      ['lessac', 'The sandwiches are finished, I\u2019m afraid. We have soup, or a toasted bagel with cream cheese.'],
      ['ryan', 'I\u2019ll take the bagel, then. And actually, it\u2019s warmer than I expected, so make the drink an iced coffee instead.'],
      ['lessac', 'Large or small?'],
      ['ryan', 'Small, please. And could I have it without sugar?'],
      ['lessac', 'Of course. That\u2019s eight pounds twenty altogether. Are you sitting in or taking away?'],
      ['ryan', 'Sitting in. I\u2019m waiting for a friend, so I\u2019ll take the table by the window if it\u2019s free.'],
      ['lessac', 'It is. I\u2019ll bring everything over in about five minutes.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What does the customer finally order to eat?',
      options: ['A cheese sandwich', 'A bowl of soup', 'A toasted bagel', 'Nothing to eat'],
      correctOption: 2,
      explanation:
        'The sandwich is unavailable, so he changes to the toasted bagel. He also changes his drink from hot chocolate to iced coffee, but the question asks about food.',
      evidence: 'The sandwiches are finished, I\u2019m afraid. We have soup, or a toasted bagel with cream cheese.',
    },
  },
  {
    id: 'listening-beginner-08',
    level: 'beginner',
    title: 'Sports centre class timetable',
    topic: 'Jadwal kelas olahraga',
    lines: [
      ['alba', 'Welcome to the Riverside Sports Centre. Let me explain the class timetable for this month.'],
      ['alba', 'The yoga class is on Thursday evenings at seven, in the small studio upstairs. It used to be on Wednesday, so please check your booking.'],
      ['alba', 'Swimming lessons for adults are on Tuesday and Friday mornings, starting at half past six.'],
      ['alba', 'The beginners\u2019 badminton group meets on Monday at eight in the evening in the main hall. Rackets are provided, but you must bring your own shoes.'],
      ['alba', 'There is a new spinning class on Saturday at ten. It\u2019s very popular, so you need to book a bike online at least a day before.'],
      ['alba', 'Members pay four pounds per class; visitors pay six.'],
      ['alba', 'Finally, the changing rooms will be painted next week, so please use the ones on the ground floor.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which evening does the yoga class now take place on?',
      options: ['Wednesday evenings', 'Thursday evenings', 'Tuesday evenings', 'Friday evenings'],
      correctOption: 1,
      explanation:
        'The timetable says yoga is on Thursday evenings at seven and that it used to be on Wednesday, which is the distractor.',
      evidence: 'The yoga class is on Thursday evenings at seven, in the small studio upstairs. It used to be on Wednesday.',
    },
  },
  {
    id: 'listening-beginner-09',
    level: 'beginner',
    title: 'Weekend weather forecast',
    topic: 'Prakiraan cuaca',
    lines: [
      ['ryan', 'And now the weekend forecast for the region.'],
      ['ryan', 'Saturday morning will be dry but cloudy, with a light wind from the west.'],
      ['ryan', 'In the afternoon, a band of heavy rain will move in from the coast, so if you have plans outdoors, finish them before two o\u2019clock.'],
      ['ryan', 'The rain will continue into the evening, and there may be thunder after dark.'],
      ['ryan', 'Sunday starts grey, but the cloud should break up by mid-morning, and the afternoon will be bright with temperatures around eighteen degrees.'],
      ['ryan', 'That\u2019s warmer than last weekend, when we struggled to reach twelve.'],
      ['ryan', 'One warning for drivers: the road through the valley floods quickly after heavy rain, so use the main route on Saturday night.'],
      ['ryan', 'And for anyone planning a barbecue on Sunday, the evening will stay dry, though it will feel cool after sunset.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What will the weather be like on Saturday afternoon?',
      options: ['Dry and sunny', 'Cloudy but warm', 'Heavy rain', 'Cold with strong winds'],
      correctOption: 2,
      explanation:
        'The forecast says a band of heavy rain moves in during the afternoon. Dry and bright conditions belong to Sunday, not Saturday.',
      evidence: 'In the afternoon, a band of heavy rain will move in from the coast.',
    },
  },
  {
    id: 'listening-beginner-10',
    level: 'beginner',
    title: 'Lost property office',
    topic: 'Kantor barang hilang',
    lines: [
      ['lessac', 'Good afternoon, lost property. How can I help?'],
      ['ryan', 'I left my bag on the number twelve bus this morning, about nine o\u2019clock.'],
      ['lessac', 'Can you describe it for me?'],
      ['ryan', 'It\u2019s a dark green backpack, quite small, with a white stripe across the front pocket.'],
      ['lessac', 'And what was inside?'],
      ['ryan', 'A laptop charger, a blue notebook, and my house keys. The keys are the important part.'],
      ['lessac', 'We have two green bags here. One is a large sports bag, and the other is a small backpack with a white stripe. That sounds like yours.'],
      ['ryan', 'That\u2019s a relief. What do I need to collect it?'],
      ['lessac', 'Bring some identification and pay a two-pound handling fee. We\u2019re open until six today, and from eight tomorrow.'],
      ['ryan', 'I\u2019ll come this evening. Thank you.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Which bag does the speaker describe?',
      options: [
        'A large green sports bag with a white stripe',
        'A small black backpack with a green stripe',
        'A small dark green backpack with a white stripe',
        'A large dark green backpack with no stripe',
      ],
      correctOption: 2,
      explanation:
        'He describes a dark green backpack with a white stripe. The other green bag at the office is a large sports bag, which is the distractor.',
      evidence: 'It\u2019s a dark green backpack, quite small, with a white stripe across the front pocket.',
    },
  },

  // ------------------------------------------------------------ intermediate
  {
    id: 'listening-intermediate-01',
    level: 'intermediate',
    title: 'Choosing a seminar group',
    topic: 'Registrasi mata kuliah',
    lines: [
      ['alba', 'Come in, take a seat. You wanted to talk about your module choices?'],
      ['ryan', 'Yes. I\u2019d like to join the morning seminar on research methods, but the system won\u2019t let me register.'],
      ['alba', 'Let me look. Ah, it\u2019s not a system error. The morning group clashes with the statistics lab, and that lab is compulsory for your pathway.'],
      ['ryan', 'I didn\u2019t realise the lab was compulsory. Is there another seminar group?'],
      ['alba', 'There\u2019s an afternoon group on Tuesdays, but it\u2019s nearly full, and the evening group is taught by a different lecturer.'],
      ['ryan', 'Does the lecturer matter?'],
      ['alba', 'Not for the assessment, which is the same for everyone. But the evening group has a stronger focus on qualitative methods, and your proposal is mostly quantitative.'],
      ['ryan', 'Then Tuesday afternoon sounds better. Can you put me on the waiting list?'],
      ['alba', 'I can, but I\u2019d rather move you into the lab\u2019s second sitting on Thursday morning. That frees the morning seminar for you.'],
      ['ryan', 'That works. Thank you for finding a way around it.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Why could the student not register for the morning seminar?',
      options: [
        'The group was already full',
        'It overlapped with a required laboratory session',
        'The lecturer had changed',
        'The online system was broken',
      ],
      correctOption: 1,
      explanation:
        'The adviser says the morning group clashes with the compulsory statistics lab. The full group is the Tuesday afternoon seminar, and the system is explicitly not at fault.',
      evidence: 'The morning group clashes with the statistics lab, and that lab is compulsory for your pathway.',
    },
  },
  {
    id: 'listening-intermediate-02',
    level: 'intermediate',
    title: 'Part-time job interview',
    topic: 'Wawancara kerja paruh waktu',
    lines: [
      ['lessac', 'So, you\u2019re interested in the weekend role at the garden centre. Have you worked in retail before?'],
      ['ryan', 'I worked for a year in a bookshop, mostly on the till and helping customers find titles.'],
      ['lessac', 'Good. The shift here starts at half past six, because deliveries arrive early. Is that a problem with your studies?'],
      ['ryan', 'My lectures are all after ten, so it should be fine. How many hours would I get?'],
      ['lessac', 'Twelve hours over Saturday and Sunday, with the option of extra hours in spring, which is our busiest season.'],
      ['ryan', 'And what does the pay look like?'],
      ['lessac', 'Eleven pounds an hour to start, rising to twelve after the probation period, which is three months.'],
      ['ryan', 'That\u2019s reasonable. Would I be working outdoors?'],
      ['lessac', 'Mostly in the covered area, but you\u2019d help customers carry bags to their cars, so bring a warm jacket in winter.'],
      ['ryan', 'Understood. When would you need an answer?'],
      ['lessac', 'By Friday, please. We have two other candidates, but your bookshop experience is a real advantage.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What time does the shift begin?',
      options: ['Ten o\u2019clock', 'Half past six', 'Half past seven', 'Six o\u2019clock'],
      correctOption: 1,
      explanation:
        'The manager says the shift starts at half past six. The ten o\u2019clock lectures are the student\u2019s timetable, not the shift time.',
      evidence: 'The shift here starts at half past six, because deliveries arrive early.',
    },
  },
  {
    id: 'listening-intermediate-03',
    level: 'intermediate',
    title: 'Viewing a flat',
    topic: 'Melihat apartemen',
    lines: [
      ['ryan', 'Thanks for meeting me here. The photos looked bright online.'],
      ['alba', 'They were taken in summer, so I should be honest: the living room faces north and gets little direct sun in winter.'],
      ['ryan', 'That\u2019s not a deal-breaker. Is the furniture included?'],
      ['alba', 'The flat is unfurnished, but the previous tenant is selling a sofa and a dining table quite cheaply if you\u2019re interested.'],
      ['ryan', 'I might be. What about the heating?'],
      ['alba', 'It\u2019s gas, and the boiler was replaced last year, so the bills should be lower than average for a flat this size.'],
      ['ryan', 'And the neighbours?'],
      ['alba', 'The building is mostly families. There\u2019s a music school on the ground floor, so you\u2019ll hear pianos during the day, but they finish by seven.'],
      ['ryan', 'That\u2019s fine. How long is the contract?'],
      ['alba', 'Twelve months, with a break clause after six. The deposit is one month\u2019s rent, and we ask for a guarantor if you\u2019re a student.'],
      ['ryan', 'I can provide one. I\u2019ll let you know by Monday.'],
    ],
    question: {
      type: 'true-false-not-given',
      prompt: 'The flat comes with furniture.',
      options: ['True', 'False', 'Not Given'],
      correctOption: 1,
      explanation:
        'The agent says the flat is unfurnished; the previous tenant is only offering to sell some items separately. The statement is therefore false.',
      evidence: 'The flat is unfurnished, but the previous tenant is selling a sofa and a dining table quite cheaply.',
    },
  },
  {
    id: 'listening-intermediate-04',
    level: 'intermediate',
    title: 'Museum floor guide',
    topic: 'Panduan museum',
    lines: [
      ['alba', 'Welcome to the City Museum. Before you explore, here is a quick guide to what is on each floor.'],
      ['alba', 'The ground floor holds the temporary exhibition on ancient Egypt, which closes at the end of the month. Tickets for it are separate from general entry.'],
      ['alba', 'On the first floor you\u2019ll find the natural history collection, including the dinosaur skeletons, which are the most popular with families.'],
      ['alba', 'The second floor is dedicated to local history, from the medieval market to the industrial period. The city archive reading room is also there, but you must book a desk in advance.'],
      ['alba', 'The top floor has a small gallery of modern art and a terrace with a view over the river. The terrace is closed when it rains.'],
      ['alba', 'The café is on the ground floor beside the shop, and the lifts are behind the main staircase.'],
      ['alba', 'One last thing: photography is allowed everywhere except in the Egypt exhibition, where flashes damage the painted objects.'],
    ],
    question: {
      type: 'matching',
      prompt: 'Which floor should you visit for the dinosaur skeletons?',
      options: ['The ground floor', 'The first floor', 'The second floor', 'The top floor'],
      correctOption: 1,
      explanation:
        'The natural history collection, including the dinosaur skeletons, is on the first floor. The ground floor holds the Egypt exhibition, which is the closest distractor.',
      evidence: 'On the first floor you\u2019ll find the natural history collection, including the dinosaur skeletons.',
    },
  },
  {
    id: 'listening-intermediate-05',
    level: 'intermediate',
    title: 'Changing a flight booking',
    topic: 'Mengubah tiket pesawat',
    lines: [
      ['lessac', 'Good morning, Skyline Air. How can I help?'],
      ['ryan', 'I need to move my flight to Lisbon from Friday to Sunday. The booking reference is T R 4 8 2 1.'],
      ['lessac', 'I have it here. The change fee is thirty-five pounds, plus any difference in the fare. Sunday\u2019s flight is currently twenty pounds cheaper, so you\u2019d pay fifteen pounds in total.'],
      ['ryan', 'That\u2019s better than I expected. Is the same time available?'],
      ['lessac', 'The morning flight is full, but there\u2019s one at four in the afternoon, arriving at six local time.'],
      ['ryan', 'That works. Does my luggage allowance stay the same?'],
      ['lessac', 'Yes, one cabin bag and one checked bag of twenty-three kilos. If you want to add a second checked bag, it\u2019s forty pounds.'],
      ['ryan', 'I\u2019ll skip the extra bag. Can you send the new ticket by email?'],
      ['lessac', 'I can, but the change only becomes final once payment clears. You\u2019ll get the confirmation within an hour.'],
      ['ryan', 'Fine, go ahead.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What change fee does the agent quote?',
      options: ['\u00a315', '\u00a350', '\u00a320', '\u00a335'],
      correctOption: 3,
      explanation:
        'The agent quotes a thirty-five pound change fee. The fifteen pounds is the total after the cheaper Sunday fare is applied, so it is the distractor.',
      evidence: 'The change fee is thirty-five pounds, plus any difference in the fare.',
    },
  },
  {
    id: 'listening-intermediate-06',
    level: 'intermediate',
    title: 'At the health centre',
    topic: 'Konsultasi di puskesmas',
    lines: [
      ['alba', 'Come in. What seems to be the problem?'],
      ['ryan', 'I\u2019ve had a sore throat for about ten days, and this week I\u2019ve started feeling very tired in the afternoons.'],
      ['alba', 'Any fever, or trouble swallowing?'],
      ['ryan', 'No fever. Swallowing is uncomfortable but not painful.'],
      ['alba', 'And have you been taking anything for it?'],
      ['ryan', 'Just throat sweets and lemon tea. A friend gave me some antibiotics left over from her own prescription, but I only took them for two days.'],
      ['alba', 'I\u2019d rather you hadn\u2019t, but it\u2019s not dangerous. The tiredness is what concerns me more than the throat. I\u2019d like you to have a blood test, mainly to check your iron levels.'],
      ['ryan', 'Do I need to book that separately?'],
      ['alba', 'No, the nurse can take it now. Results take three working days, and we\u2019ll only call you if something needs attention.'],
      ['ryan', 'And the throat?'],
      ['alba', 'Rest your voice, keep drinking water, and come back in two weeks if it hasn\u2019t settled.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What does the doctor ask the patient to do?',
      options: [
        'Take a full course of antibiotics',
        'Have a blood test at the centre',
        'Book a hospital appointment',
        'Return the next morning',
      ],
      correctOption: 1,
      explanation:
        'She wants a blood test, mainly to check iron levels, and the nurse can take it immediately. She discourages the leftover antibiotics and only asks for a return visit in two weeks if needed.',
      evidence: 'I\u2019d like you to have a blood test, mainly to check your iron levels.',
    },
  },
  {
    id: 'listening-intermediate-07',
    level: 'intermediate',
    title: 'Warehouse safety briefing',
    topic: 'Briefing keselamatan kerja',
    lines: [
      ['ryan', 'Before we start, a few safety points for the new team.'],
      ['ryan', 'The loading area is busy between seven and nine, so use the marked walkway and never cross behind a reversing truck.'],
      ['ryan', 'If the fire alarm sounds, leave by the nearest exit and assemble in the car park behind the warehouse, not at the front gate, because that is where the fire engines need to park.'],
      ['ryan', 'High-visibility jackets must be worn everywhere on the floor, including the office corridor that runs beside the packing line.'],
      ['ryan', 'Report any damage to a pallet immediately. Last month a collapsed stack caused a two-hour stoppage, and the cause was a cracked board nobody had reported.'],
      ['ryan', 'First-aid kits are on each wall by the doors, and the trained first-aiders are Maria on the early shift and Tom on the late shift.'],
      ['ryan', 'Finally, the forklift keys stay in the supervisor\u2019s office. Only licensed staff may operate the trucks, and that includes moving one a few metres.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Where should staff assemble if the fire alarm sounds?',
      options: [
        'At the front gate',
        'In the main reception area',
        'Beside the loading bay',
        'In the car park behind the warehouse',
      ],
      correctOption: 3,
      explanation:
        'The briefing names the car park behind the warehouse and explains that the front gate must stay clear for fire engines.',
      evidence: 'Leave by the nearest exit and assemble in the car park behind the warehouse, not at the front gate.',
    },
  },
  {
    id: 'listening-intermediate-08',
    level: 'intermediate',
    title: 'Community garden meeting',
    topic: 'Rapat taman komunitas',
    lines: [
      ['lessac', 'Thanks for coming. I know everyone wants to know why the new raised beds aren\u2019t built yet.'],
      ['lessac', 'The short answer is that we\u2019re waiting for the council to approve the funding. The application went in during March, and they told us to expect eight weeks.'],
      ['ryan', 'Is the delay because of the design? I heard the first plan was rejected.'],
      ['lessac', 'The design was fine. The first application was sent to the wrong department, which cost us about a month, but that has been sorted.'],
      ['alba', 'And the water supply? We were told we\u2019d have a tap by the shed.'],
      ['lessac', 'That\u2019s a separate job. The plumber can only connect it after the beds are in place, so it will happen in the same week.'],
      ['ryan', 'What can we do in the meantime?'],
      ['lessac', 'We can prepare the ground and move the compost. If we do that now, we save a weekend later. I\u2019d like volunteers on the second Saturday of next month.'],
      ['alba', 'I\u2019ll bring the tools.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What is the main reason the raised beds have not been built?',
      options: [
        'The design was rejected',
        'Funding approval is still pending',
        'There is no water supply yet',
        'Volunteers are not available',
      ],
      correctOption: 1,
      explanation:
        'The delay is the council\u2019s funding approval. The design was accepted, and the water connection is a later job that depends on the beds, not a cause of the delay.',
      evidence: 'The short answer is that we\u2019re waiting for the council to approve the funding.',
    },
  },
  {
    id: 'listening-intermediate-09',
    level: 'intermediate',
    title: 'Podcast on study habits',
    topic: 'Kebiasaan belajar',
    lines: [
      ['alba', 'So, you\u2019ve looked at how students actually prepare for exams. What surprised you?'],
      ['ryan', 'The gap between what students believe works and what the evidence supports. Most of the people we surveyed reread their notes, and they rated it as their most effective method.'],
      ['alba', 'But it isn\u2019t?'],
      ['ryan', 'Rereading feels productive because the material becomes familiar. Familiarity is not the same as being able to recall it under pressure.'],
      ['alba', 'What did work better?'],
      ['ryan', 'Testing yourself, even badly. Students who wrote their own questions and answered them a week later remembered considerably more than those who reread the same pages four times.'],
      ['alba', 'Did sleep matter?'],
      ['ryan', 'Enormously, and that was the second surprise. Students who studied until two in the morning gained almost nothing from the final hour, and their recall the next day was worse than those who stopped at eleven.'],
      ['alba', 'So the advice is not to study more.'],
      ['ryan', 'It\u2019s to study less, but to check what you actually know.'],
    ],
    question: {
      type: 'true-false-not-given',
      prompt: 'The researcher found that rereading notes is the most effective revision method.',
      options: ['True', 'False', 'Not Given'],
      correctOption: 1,
      explanation:
        'Students rated rereading as most effective, but the researcher says familiarity is not recall and that self-testing worked better. The claim is false.',
      evidence: 'Rereading feels productive because the material becomes familiar. Familiarity is not the same as being able to recall it.',
    },
  },
  {
    id: 'listening-intermediate-10',
    level: 'intermediate',
    title: 'Rail replacement announcement',
    topic: 'Pengumuman pengganti kereta',
    lines: [
      ['ryan', 'May I have your attention, please. This is an announcement for passengers travelling on the coastal line.'],
      ['ryan', 'Engineering work between Ashford and Dover means trains are replaced by buses this weekend.'],
      ['ryan', 'The replacement buses leave from the north entrance of this station, not from the usual bus stops on the high street.'],
      ['ryan', 'They run every thirty minutes, and the journey takes about fifty minutes, so please allow extra time.'],
      ['ryan', 'Passengers with bicycles should note that only two bikes can travel on each bus, and spaces must be reserved at the ticket office.'],
      ['ryan', 'Tickets dated for this weekend will be accepted on Monday as well, in case your journey is delayed.'],
      ['ryan', 'If you are going to Dover to catch a ferry, please speak to a member of staff, because the bus may not connect with the earlier sailings.'],
      ['ryan', 'We apologise for the disruption and thank you for your patience.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Where do the replacement buses leave from?',
      options: ['The high street stops', 'The north entrance', 'The south entrance', 'The main ticket hall'],
      correctOption: 1,
      explanation:
        'The announcement says the buses leave from the north entrance, and explicitly not from the high street stops.',
      evidence: 'The replacement buses leave from the north entrance of this station, not from the usual bus stops on the high street.',
    },
  },

  // ---------------------------------------------------------------- advanced
  {
    id: 'listening-advanced-01',
    level: 'advanced',
    title: 'Lecture: urban heat islands',
    topic: 'Kuliah pulau panas kota',
    lines: [
      ['alba', 'Last week we looked at how cities trap heat. Today I want to move from measurement to consequence.'],
      ['alba', 'The 1995 heatwave in Chicago is often cited in this literature, and it is worth being precise about why.'],
      ['alba', 'The meteorological record shows an unusually persistent high-pressure system, but the mortality figures were not distributed evenly across the city.'],
      ['alba', 'Neighbourhoods with more concrete, less tree cover and fewer working air conditioners recorded death rates several times higher than wealthier districts a few kilometres away.'],
      ['alba', 'So the heatwave did not simply reveal a weather event. It revealed which residents a city had left exposed.'],
      ['alba', 'That distinction matters for policy, because reflective roofs and street trees are often presented as environmental measures, when in practice they are also public-health infrastructure.'],
      ['alba', 'The counter-argument you will meet is that such interventions are expensive per degree of cooling. That is true if you count only temperature.'],
      ['alba', 'If you count emergency admissions during the next extreme event, the arithmetic changes considerably.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'Why does the lecturer refer to the 1995 Chicago heatwave?',
      options: [
        'To show that weather forecasts were inaccurate',
        'To illustrate that heat risk is distributed unequally within a city',
        'To argue that air conditioning is the only effective response',
        'To compare Chicago with cities in Europe',
      ],
      correctOption: 1,
      explanation:
        'She stresses that mortality was uneven across neighbourhoods and that the event revealed which residents were left exposed. The point is social distribution, not forecasting or technology.',
      evidence: 'It revealed which residents a city had left exposed.',
    },
  },
  {
    id: 'listening-advanced-02',
    level: 'advanced',
    title: 'Research seminar discussion',
    topic: 'Diskusi seminar riset',
    lines: [
      ['ryan', 'Your paper reports a strong effect, but the sample came from a single online panel. How far can we generalise?'],
      ['alba', 'We can generalise to the population that panel represents, which is adults with reliable internet access who volunteer for paid surveys. That is a real limitation, and we say so in the discussion.'],
      ['ryan', 'Did you weight the responses?'],
      ['alba', 'We weighted by age and region, but not by income, because the panel does not collect it reliably.'],
      ['ryan', 'So the effect could be concentrated among higher earners.'],
      ['alba', 'It could. We ran the analysis again excluding the top quartile of reported income, and the effect shrank by about a third but remained significant.'],
      ['ryan', 'That is reassuring. What about the timing? You collected data during a period of unusually low unemployment.'],
      ['alba', 'That is the limitation I would emphasise most. Our measure of job security behaves very differently when the labour market tightens, and we have no way to test that with this dataset.'],
      ['ryan', 'A follow-up study, then.'],
      ['alba', 'Ideally with a panel that tracks the same people across a downturn.'],
    ],
    question: {
      type: 'true-false-not-given',
      prompt: 'The researchers weighted their sample by income.',
      options: ['True', 'False', 'Not Given'],
      correctOption: 1,
      explanation:
        'She says they weighted by age and region but not by income, because the panel does not collect it reliably. The statement is false.',
      evidence: 'We weighted by age and region, but not by income, because the panel does not collect it reliably.',
    },
  },
  {
    id: 'listening-advanced-03',
    level: 'advanced',
    title: 'Debate: returning to the office',
    topic: 'Debat kerja jarak jauh',
    lines: [
      ['alba', 'My position is not that offices are obsolete. It is that the five-day commute was a solution to a problem most firms no longer have.'],
      ['alba', 'The productivity data are mixed, and anyone who claims otherwise is overselling. What is not mixed is the evidence on commuting time: it is the single largest unpaid cost we impose on staff.'],
      ['ryan', 'I accept the commuting point, but I think you underrate what is lost. Our strongest teams were built in corridors, not in scheduled calls.'],
      ['ryan', 'Junior staff in particular learn by overhearing. You cannot put that in a calendar invite.'],
      ['alba', 'Then the answer is deliberate presence, not universal presence. Two days a week, chosen around the work that actually benefits from a room.'],
      ['ryan', 'I would go further. I would make those two days compulsory for anyone in their first year, and optional afterwards.'],
      ['alba', 'On that we agree, though I would resist calling it a rule. The moment it becomes a rule, it becomes a test of loyalty rather than a tool for learning.'],
      ['ryan', 'A fair objection.'],
    ],
    question: {
      type: 'matching',
      prompt: 'Which statement best matches the second speaker\u2019s view?',
      options: [
        'Offices should be abandoned entirely',
        'New staff benefit from being physically present',
        'Commuting time is the largest cost to firms',
        'Productivity data clearly favour remote work',
      ],
      correctOption: 1,
      explanation:
        'The second speaker argues that junior staff learn by overhearing and would make early-career presence compulsory. He accepts the commuting point but does not claim offices are obsolete.',
      evidence: 'Junior staff in particular learn by overhearing. You cannot put that in a calendar invite.',
    },
  },
  {
    id: 'listening-advanced-04',
    level: 'advanced',
    title: 'Talk: myths about memory',
    topic: 'Mitos tentang memori',
    lines: [
      ['ryan', 'I want to spend a few minutes on the idea of learning styles, because it refuses to die.'],
      ['ryan', 'The claim is that some of us are visual learners and others auditory, and that teaching should match. It sounds humane. It is also, after several decades of testing, unsupported.'],
      ['ryan', 'What the studies consistently find is that people have preferences, and that preferences do not predict performance.'],
      ['ryan', 'When you test a so-called visual learner with pictures, they do no better than with words. They simply report enjoying the pictures more.'],
      ['ryan', 'Now, I am not saying presentation is irrelevant. A diagram can make a relationship obvious that a paragraph obscures.'],
      ['ryan', 'But that is a property of the material, not of the student\u2019s brain type.'],
      ['ryan', 'The practical consequence is uncomfortable: money spent redesigning courses around learning styles would be better spent on retrieval practice and feedback.'],
      ['ryan', 'Those are less appealing to sell, which may explain why the myth survives.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What is the speaker\u2019s attitude towards learning styles?',
      options: [
        'They are useful for young learners',
        'They are a well-supported theory',
        'They are a popular idea without evidence',
        'They should be tested more before judging',
      ],
      correctOption: 2,
      explanation:
        'He calls the idea unsupported after decades of testing and says preferences do not predict performance, while noting the myth survives because it is appealing to sell.',
      evidence: 'It sounds humane. It is also, after several decades of testing, unsupported.',
    },
  },
  {
    id: 'listening-advanced-05',
    level: 'advanced',
    title: 'Planning consultation',
    topic: 'Konsultasi tata kota',
    lines: [
      ['alba', 'Thank you for coming. I want to be clear about what this meeting can and cannot decide.'],
      ['alba', 'The council has not approved the new housing allocation. What we have approved is a process for deciding where it should go.'],
      ['alba', 'Several of you have asked about the traffic on the eastern road. We share that concern, and the first thing we will do is commission an independent survey, because our current counts are five years old.'],
      ['ryan', 'And if the survey shows the road cannot cope?'],
      ['alba', 'Then the allocation is revised, not abandoned. The housing target comes from the regional plan, and we cannot simply decline it.'],
      ['ryan', 'So the consultation cannot change the number.'],
      ['alba', 'It cannot change the total. It can change where the homes are built, how tall they are, and what is required of the developer in terms of transport and green space.'],
      ['alba', 'I would rather say that plainly now than collect comments under a false impression.'],
      ['ryan', 'That is more honest than most consultations I have attended.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What will the council do first about the traffic concern?',
      options: [
        'Install new traffic lights',
        'Lower the speed limit',
        'Commission an independent survey',
        'Publish the existing traffic counts',
      ],
      correctOption: 2,
      explanation:
        'She says the first step is to commission an independent survey because the existing traffic counts are five years old.',
      evidence: 'The first thing we will do is commission an independent survey, because our current counts are five years old.',
    },
  },
  {
    id: 'listening-advanced-06',
    level: 'advanced',
    title: 'Seminar: data and consent',
    topic: 'Seminar etika data',
    lines: [
      ['ryan', 'The proposal is technically elegant. My difficulty is not with the model but with the assumption underneath it.'],
      ['ryan', 'Patients consent to treatment. They do not consent to their records training a system that will later be sold to hospitals they have never visited.'],
      ['alba', 'The consent form does mention research use.'],
      ['ryan', 'It mentions research in a paragraph nobody reads, at the end of a document they sign while unwell. That is not consent; it is paperwork.'],
      ['alba', 'Then what would satisfy you? A separate opt-in?'],
      ['ryan', 'A separate opt-in, and a genuine alternative for patients who decline, so that refusing does not mean worse care.'],
      ['alba', 'That last condition is the hard one. If the model improves outcomes, withholding it from objectors is itself an ethical problem.'],
      ['ryan', 'Agreed. Which is why the burden should fall on the institution to show the improvement is real before it becomes the default.'],
      ['alba', 'I can accept that ordering.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What is the first speaker\u2019s main objection to the proposal?',
      options: [
        'The model is technically unreliable',
        'Patients have not meaningfully agreed to how their data is used',
        'Hospitals cannot afford the system',
        'The research will take too long to complete',
      ],
      correctOption: 1,
      explanation:
        'He says his difficulty is with the assumption underneath the model: that a signature on a form constitutes consent for later commercial use. He calls the model technically elegant, so reliability is not the objection.',
      evidence: 'That is not consent; it is paperwork.',
    },
  },
  {
    id: 'listening-advanced-07',
    level: 'advanced',
    title: 'Investor feedback on a pitch',
    topic: 'Umpan balik investor',
    lines: [
      ['alba', 'I liked the demo, and I think the market is real. I am not going to talk about valuation today.'],
      ['alba', 'What worries me is that your growth comes almost entirely from one channel, and that channel is getting more expensive every quarter.'],
      ['ryan', 'We are testing two new channels next month.'],
      ['alba', 'Good, but testing is not the issue. The issue is what happens after someone signs up. Your retention at ninety days is under twenty per cent.'],
      ['ryan', 'That is partly because we launched to a broad audience.'],
      ['alba', 'Then narrow it. I would rather see a small cohort that stays than a large one that leaves.'],
      ['alba', 'If you come back in six months with retention above forty per cent, the conversation about scale becomes much easier.'],
      ['ryan', 'So the priority is retention, not acquisition.'],
      ['alba', 'Retention first. Acquisition is a tap you can turn on later; it is much harder to turn off the leak.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What does the investor want the team to focus on first?',
      options: ['Increasing acquisition', 'Raising a new round', 'Cutting the marketing budget', 'Improving retention'],
      correctOption: 3,
      explanation:
        'She says retention first, and that acquisition is a tap that can be turned on later. The ninety-day figure is the evidence, not the goal itself.',
      evidence: 'Retention first. Acquisition is a tap you can turn on later; it is much harder to turn off the leak.',
    },
  },
  {
    id: 'listening-advanced-08',
    level: 'advanced',
    title: 'Climate briefing',
    topic: 'Briefing iklim',
    lines: [
      ['ryan', 'The headline is that national emissions fell by four per cent last year. That number is accurate and, on its own, misleading.'],
      ['ryan', 'Almost all of the reduction came from the power sector, where coal generation dropped sharply.'],
      ['ryan', 'Transport emissions rose, partly because aviation recovered after the pandemic, and buildings barely moved.'],
      ['ryan', 'So we have one sector doing the work of three, and that sector is the easiest to decarbonise.'],
      ['ryan', 'The next tranche is harder: home heating, freight, and agriculture. Those require decisions that are locally unpopular and nationally necessary.'],
      ['ryan', 'I should also flag the accounting question. Some of the fall reflects offshoring rather than reduction, because we import more goods than we did a decade ago.'],
      ['ryan', 'Consumption-based figures are less flattering, and I would encourage the committee to publish both.'],
      ['ryan', 'Not because the territorial number is wrong, but because a target met on paper is not the same as a target met.'],
    ],
    question: {
      type: 'true-false-not-given',
      prompt: 'Emissions fell in every sector last year.',
      options: ['True', 'False', 'Not Given'],
      correctOption: 1,
      explanation:
        'The briefing says transport emissions rose and buildings barely moved, so the fall was concentrated in the power sector. The statement is false.',
      evidence: 'Transport emissions rose, partly because aviation recovered after the pandemic, and buildings barely moved.',
    },
  },
  {
    id: 'listening-advanced-09',
    level: 'advanced',
    title: 'Interview with a literary translator',
    topic: 'Wawancara penerjemah sastra',
    lines: [
      ['alba', 'People assume the hardest part of translation is vocabulary. For me it is almost never that.'],
      ['alba', 'It is humour. A joke depends on a shared assumption, and the assumption rarely crosses a border intact.'],
      ['alba', 'You can explain the joke in a footnote, which kills it, or you can replace it with a joke that works in the new language, which is a small betrayal of the author but keeps the reader inside the book.'],
      ['ryan', 'Which do you choose?'],
      ['alba', 'Usually the second, and I argue about it with myself for days.'],
      ['ryan', 'What about poetry?'],
      ['alba', 'Poetry is more forgiving in one way and less in another. Readers expect it to sound strange, so a slightly odd image survives. But rhythm is unforgiving; if the line does not move, nothing else matters.'],
      ['ryan', 'Do you ever meet the authors?'],
      ['alba', 'Twice. One was delighted by a choice I had agonised over. The other asked me to change a sentence I thought was the best in the book.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What does the translator find hardest about her work?',
      options: [
        'Finding the right vocabulary',
        'Preserving humour across languages',
        'Meeting the authors she translates',
        'Keeping the original rhythm of poetry',
      ],
      correctOption: 1,
      explanation:
        'She says the hardest part is almost never vocabulary but humour, because jokes depend on shared assumptions. Rhythm is described as unforgiving, but she names humour as the hardest.',
      evidence: 'It is humour. A joke depends on a shared assumption, and the assumption rarely crosses a border intact.',
    },
  },
  {
    id: 'listening-advanced-10',
    level: 'advanced',
    title: 'Podcast: attention and notifications',
    topic: 'Podcast tentang atensi',
    lines: [
      ['ryan', 'The common claim is that notifications steal your attention. Your research suggests that is only half the story.'],
      ['alba', 'The interruption is brief. What takes time is coming back.'],
      ['alba', 'In our study, people returned to the original task within about twenty seconds, but their performance stayed measurably worse for several minutes afterwards.'],
      ['alba', 'So the cost is not the notification. It is the recovery.'],
      ['ryan', 'Does the content of the notification matter?'],
      ['alba', 'Surprisingly little. A message from a colleague and a promotional alert produced similar recovery times. What mattered was whether the person expected it.'],
      ['ryan', 'So batching helps.'],
      ['alba', 'Batching helps, and so does telling people when to expect you. The anxiety is often about not knowing, not about the message itself.'],
      ['ryan', 'Which is a more hopeful conclusion than most of this literature offers.'],
    ],
    question: {
      type: 'multiple-choice',
      prompt: 'What is the guest\u2019s main conclusion about notifications?',
      options: [
        'The interruption itself is the largest cost',
        'The recovery after an interruption is the real cost',
        'Promotional alerts are worse than work messages',
        'People cannot return to a task once interrupted',
      ],
      correctOption: 1,
      explanation:
        'She says the interruption is brief but performance stays worse for minutes afterwards, so the cost is the recovery. She also says content mattered surprisingly little, which rules out the third option.',
      evidence: 'So the cost is not the notification. It is the recovery.',
    },
  },
]

export const LISTENING_LEVELS = ['beginner', 'intermediate', 'advanced']

export function transcriptOf(item) {
  return item.lines.map(([, text]) => text).join(' ')
}

function recording(id) {
  const item = LISTENING_BANK.find((entry) => entry.id === id)
  if (!item) throw new Error(`Unknown listening recording: ${id}`)
  return item
}

/**
 * The published listening bank: two recordings per level, five questions per
 * recording. One audio answers five questions, so a level is ten questions
 * across two listens instead of ten separate one-question clips.
 *
 * Each set reuses one authored recording above and keeps its original question
 * as question 1; the other four questions are written against the same script.
 * Recordings that no set references stay authored for future sets but are not
 * published.
 */
export const LISTENING_SETS = [
  {
    id: 'listening-beginner-set-01',
    level: 'beginner',
    title: 'Pengumuman perpustakaan',
    audioId: 'listening-beginner-01',
    questions: [
      recording('listening-beginner-01').question,
      {
        prompt: 'Where should books be returned after the front desk closes?',
        options: [
          'At the front desk',
          'In the drop box beside the main entrance',
          'In the computer room on the first floor',
          'At the study rooms on the second floor',
        ],
        correctOption: 1,
        explanation:
          'The announcement sends returns to the drop box beside the main entrance because the front desk closes after three thirty.',
        evidence: 'please use the drop box beside the main entrance',
      },
      {
        prompt: 'What time will the library open tomorrow?',
        options: ['At eight in the morning', 'At nine in the morning', 'At ten in the morning', 'At four in the afternoon'],
        correctOption: 1,
        explanation:
          'Tomorrow the library opens at the usual time, nine in the morning. Four o\u2019clock is today\u2019s early closing time.',
        evidence: 'Tomorrow we will open at the usual time, nine in the morning.',
      },
      {
        prompt: 'What should students with a group-room booking for this evening do?',
        options: [
          'Move the booking online',
          'Speak to Mrs Patel before three o\u2019clock',
          'Use the study rooms instead',
          'Wait for a phone call tomorrow',
        ],
        correctOption: 1,
        explanation:
          'Students who booked a group room for the evening are asked to speak to Mrs Patel at the front desk before three o\u2019clock to move the booking to next week.',
        evidence: 'should speak to Mrs Patel at the front desk before three o\u2019clock to move the booking to next week.',
      },
      {
        prompt: 'When will the book sale take place?',
        options: [
          'Saturday from ten until two',
          'Sunday from ten until two',
          'Sunday from two until four',
          'Saturday from nine until three',
        ],
        correctOption: 1,
        explanation: 'The book sale planned for Saturday now takes place on Sunday, from ten until two.',
        evidence: 'the book sale planned for Saturday will now take place on Sunday, from ten until two.',
      },
    ],
  },
  {
    id: 'listening-beginner-set-02',
    level: 'beginner',
    title: 'Pengumuman terminal bus',
    audioId: 'listening-beginner-05',
    questions: [
      recording('listening-beginner-05').question,
      {
        prompt: 'Why is the Manchester coach using a different platform?',
        options: ['Repair work on the roof', 'A change of driver', 'Too many passengers', 'A broken ticket machine'],
        correctOption: 0,
        explanation: 'The announcement says the change from the usual platform three is because of repair work on the roof.',
        evidence: 'This is a change from the usual platform three, because of repair work on the roof.',
      },
      {
        prompt: 'Why will the coach leave five minutes late?',
        options: [
          'The driver arrived late',
          'It is waiting for connecting passengers',
          'The luggage hold is full',
          'The platform is blocked',
        ],
        correctOption: 1,
        explanation:
          'The coach leaves at eleven fifteen instead of eleven ten because the driver is waiting for two connecting passengers from the airport bus.',
        evidence: 'because the driver is waiting for two connecting passengers from the airport bus.',
      },
      {
        prompt: 'Where should passengers for the twelve o\u2019clock Leeds service go?',
        options: [
          'Platform six',
          'Platform three',
          'Platform two, outside on the left of the main doors',
          'The caf\u00e9 on the first floor',
        ],
        correctOption: 2,
        explanation: 'The Leeds service leaves from platform two, which is outside, on the left of the main doors.',
        evidence: 'Passengers for the twelve o\u2019clock service to Leeds should go to platform two, which is outside, on the left of the main doors.',
      },
      {
        prompt: 'What can passengers use for food today?',
        options: [
          'The caf\u00e9 on the first floor',
          'A small shop next to the ticket office',
          'A caf\u00e9 on platform six',
          'Nothing is open at the station',
        ],
        correctOption: 1,
        explanation: 'The first-floor caf\u00e9 is closed today, but there is a small shop next to the ticket office.',
        evidence: 'the caf\u00e9 on the first floor is closed today, but there is a small shop next to the ticket office.',
      },
    ],
  },
  {
    id: 'listening-intermediate-set-01',
    level: 'intermediate',
    title: 'Konsultasi seminar kampus',
    audioId: 'listening-intermediate-01',
    questions: [
      recording('listening-intermediate-01').question,
      {
        prompt: 'What is the problem with the Tuesday afternoon group?',
        options: [
          'It clashes with the statistics lab',
          'It is nearly full',
          'It is taught by a different lecturer',
          'It focuses on qualitative methods',
        ],
        correctOption: 1,
        explanation:
          'The adviser says the Tuesday afternoon group is nearly full. The clash belongs to the morning group, and the qualitative focus belongs to the evening group.',
        evidence: 'There\u2019s an afternoon group on Tuesdays, but it\u2019s nearly full',
      },
      {
        prompt: 'Why does the adviser think the evening group suits the student less?',
        options: [
          'Its assessment is different',
          'It focuses on qualitative methods',
          'It is taught online',
          'It meets at the same time as the lab',
        ],
        correctOption: 1,
        explanation:
          'The evening group focuses on qualitative methods, while the student\u2019s proposal is mostly quantitative. The assessment is the same for every group.',
        evidence: 'the evening group has a stronger focus on qualitative methods, and your proposal is mostly quantitative.',
      },
      {
        prompt: 'What does the adviser say about the assessment across the groups?',
        options: [
          'It depends on the lecturer',
          'It is harder in the evening group',
          'It is the same for everyone',
          'It is marked by the lab tutor',
        ],
        correctOption: 2,
        explanation: 'She says the lecturer does not matter for the assessment, which is the same for everyone.',
        evidence: 'Not for the assessment, which is the same for everyone.',
      },
      {
        prompt: 'What solution does the adviser prefer?',
        options: [
          'Joining the waiting list for Tuesday afternoon',
          'Moving to the evening group',
          'Moving the student to the lab\u2019s Thursday morning sitting',
          'Taking the seminar next year',
        ],
        correctOption: 2,
        explanation:
          'She would rather move the student into the lab\u2019s second sitting on Thursday morning, which frees the morning seminar.',
        evidence: 'I\u2019d rather move you into the lab\u2019s second sitting on Thursday morning.',
      },
    ],
  },
  {
    id: 'listening-intermediate-set-02',
    level: 'intermediate',
    title: 'Mengubah tiket pesawat',
    audioId: 'listening-intermediate-05',
    questions: [
      recording('listening-intermediate-05').question,
      {
        prompt: 'Why is the total charge only fifteen pounds?',
        options: [
          'The change fee is waived',
          'The Sunday fare is twenty pounds cheaper',
          'The customer has a discount code',
          'The customer removes a checked bag',
        ],
        correctOption: 1,
        explanation:
          'The change fee is thirty-five pounds, but the Sunday fare is twenty pounds cheaper, so the difference is fifteen pounds.',
        evidence: 'Sunday\u2019s flight is currently twenty pounds cheaper, so you\u2019d pay fifteen pounds in total.',
      },
      {
        prompt: 'Which Sunday flight is available?',
        options: [
          'The morning flight',
          'A flight at four in the afternoon',
          'A flight at six in the evening',
          'No flight is available',
        ],
        correctOption: 1,
        explanation: 'The morning flight is full, but there is one at four in the afternoon, arriving at six local time.',
        evidence: 'The morning flight is full, but there\u2019s one at four in the afternoon, arriving at six local time.',
      },
      {
        prompt: 'What checked baggage is included?',
        options: [
          'Two bags of twenty-three kilos',
          'One bag of twenty kilos',
          'One bag of twenty-three kilos',
          'No checked baggage',
        ],
        correctOption: 2,
        explanation:
          'The allowance stays one cabin bag and one checked bag of twenty-three kilos. A second checked bag costs forty pounds.',
        evidence: 'one cabin bag and one checked bag of twenty-three kilos.',
      },
      {
        prompt: 'When does the change become final?',
        options: ['Immediately', 'Once payment clears', 'After the flight departs', 'Within twenty-four hours'],
        correctOption: 1,
        explanation:
          'The agent says the change only becomes final once payment clears, and the confirmation arrives within an hour.',
        evidence: 'the change only becomes final once payment clears.',
      },
    ],
  },
  {
    id: 'listening-advanced-set-01',
    level: 'advanced',
    title: 'Kuliah pulau panas kota',
    audioId: 'listening-advanced-01',
    questions: [
      recording('listening-advanced-01').question,
      {
        prompt: 'Which neighbourhoods recorded the highest death rates?',
        options: [
          'Those with the newest buildings',
          'Those with more concrete, less tree cover and fewer working air conditioners',
          'Those closest to the city centre',
          'Those with the largest population',
        ],
        correctOption: 1,
        explanation:
          'She contrasts neighbourhoods with more concrete, less tree cover and fewer working air conditioners with wealthier districts a few kilometres away.',
        evidence: 'Neighbourhoods with more concrete, less tree cover and fewer working air conditioners recorded death rates several times higher',
      },
      {
        prompt: 'What does the lecturer say the heatwave revealed?',
        options: [
          'That weather forecasts were unreliable',
          'Which residents a city had left exposed',
          'That air conditioning is unnecessary',
          'That wealthier districts were unprepared',
        ],
        correctOption: 1,
        explanation:
          'She argues the heatwave did not simply reveal a weather event but revealed which residents a city had left exposed.',
        evidence: 'It revealed which residents a city had left exposed.',
      },
      {
        prompt: 'How does she reframe reflective roofs and street trees?',
        options: [
          'As purely environmental measures',
          'As public-health infrastructure',
          'As temporary emergency measures',
          'As private property improvements',
        ],
        correctOption: 1,
        explanation:
          'She says they are often presented as environmental measures, when in practice they are also public-health infrastructure.',
        evidence: 'they are also public-health infrastructure.',
      },
      {
        prompt: 'How does she answer the objection that such interventions are expensive?',
        options: [
          'By comparing construction prices',
          'By counting emergency admissions during extreme events',
          'By dismissing the objection as political',
          'By proposing higher taxes',
        ],
        correctOption: 1,
        explanation:
          'She accepts the cost per degree of cooling, then says the arithmetic changes if you count emergency admissions during the next extreme event.',
        evidence: 'If you count emergency admissions during the next extreme event, the arithmetic changes considerably.',
      },
    ],
  },
  {
    id: 'listening-advanced-set-02',
    level: 'advanced',
    title: 'Umpan balik investor',
    audioId: 'listening-advanced-07',
    questions: [
      recording('listening-advanced-07').question,
      {
        prompt: 'What is her main concern about the company\u2019s growth?',
        options: [
          'It is too slow to attract funding',
          'It comes almost entirely from one channel that is getting more expensive',
          'It depends on a market that does not exist',
          'It cannot be measured',
        ],
        correctOption: 1,
        explanation:
          'She says growth comes almost entirely from one channel, and that channel is getting more expensive every quarter.',
        evidence: 'your growth comes almost entirely from one channel, and that channel is getting more expensive every quarter.',
      },
      {
        prompt: 'What is the company\u2019s ninety-day retention?',
        options: ['Under twenty per cent', 'About forty per cent', 'Over fifty per cent', 'Exactly twenty per cent'],
        correctOption: 0,
        explanation:
          'She states that retention at ninety days is under twenty per cent, and asks for above forty per cent before the next conversation.',
        evidence: 'Your retention at ninety days is under twenty per cent.',
      },
      {
        prompt: 'What does she suggest about the audience?',
        options: [
          'Expand it to reach more users',
          'Narrow it to a smaller cohort that stays',
          'Target only enterprise customers',
          'Stop all marketing spending',
        ],
        correctOption: 1,
        explanation:
          'She would rather see a small cohort that stays than a large one that leaves, so she tells the team to narrow the audience.',
        evidence: 'Then narrow it. I would rather see a small cohort that stays than a large one that leaves.',
      },
      {
        prompt: 'What target does she set for the next conversation?',
        options: [
          'Retention above twenty per cent in three months',
          'Retention above forty per cent in six months',
          'Doubling acquisition within a year',
          'A new funding round',
        ],
        correctOption: 1,
        explanation:
          'She asks them to come back in six months with retention above forty per cent, which would make the conversation about scale easier.',
        evidence: 'If you come back in six months with retention above forty per cent',
      },
    ],
  },
]

export function recordingOf(set) {
  return recording(set.audioId)
}
