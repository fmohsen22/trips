/* ============================================================================
   Sophie & Mohsey in Vietnam — the BOOKED trip. Everything on the page is here.
   To change something: edit, commit, push. Vercel redeploys by itself.
   No booking codes, ticket numbers or passport numbers in this file — the site is public.
   ========================================================================== */
(function () {
  const S = (t, u) => ({ t, u });
  const P = (file, alt, credit) => ({ src: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=900', page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file), alt, credit });

  window.BOOKED = {
    meta: {
      leave: '2026-12-28', paidEur: 6640, routeName: 'Guided tour: Saigon · Hue · Hoi An · Hanoi · Ha Long Bay',
      lede: 'Flights, tour, hotels and visa are all booked. This is our day-by-day plan from south to north, with our own tips for where to eat, drink and wander — and the checklist of what is left to do.'
    },

    alerts: [
      { t: 'Ask Voyage Privé for the last-morning pickup.', d: 'Our flight home leaves Hanoi at 08:45 on 15 January, so we must leave the hotel around 05:15. The tour plan talks about breakfast and sightseeing that morning — that will not happen. Ask for the transfer time in writing and a breakfast box.' },
      { t: 'Ask Voyage Privé for the two domestic flights.', d: 'We need the airline, flight numbers and times for Saigon → Hue (31 Dec) and Da Nang → Hanoi (11 Jan), and the e-tickets. The 31 Dec time decides how much of New Year’s Eve we have in Hue.' },
      { t: 'We land in Vienna on Friday 15 January at 21:55,', d: 'not on Saturday 16 January as the tour summary says. Our Turkish Airlines ticket is the one that counts.' }
    ],

    flights: [
      { label: 'Outbound', title: 'Vienna → Ho Chi Minh City', sub: 'Monday 28 December · Turkish Airlines · economy · arrives Tuesday 29 December',
        legs: [
          { dep: '16:30', from: 'Vienna (VIE)', no: 'TK1898', dur: '2 h 20', arr: '20:50', to: 'Istanbul (IST)' },
          { wait: '5 h 35 in Istanbul — dinner, a walk, a nap' },
          { dep: '02:25', from: 'Istanbul · Tue 29 Dec', no: 'TK162', dur: '10 h 05', seats: '28B · 28C', arr: '16:30', to: 'Ho Chi Minh City (SGN)' }],
        notes: ['Bags: 20 kg checked + one 8 kg cabin bag each (55×40×23 cm). They are checked through to Saigon.', 'Online check-in opens 24 hours before: Sunday 27 December, 16:30. That is when we get seats on the Vienna–Istanbul flight.', 'Be at Vienna airport by 14:00.', 'Saigon is 6 hours ahead of Vienna.'] },
      { label: 'Return', title: 'Hanoi → Vienna', sub: 'Friday 15 January · Turkish Airlines · economy · home the same evening',
        legs: [
          { dep: '08:45', from: 'Hanoi (HAN)', no: 'TK253', dur: '10 h 50', seats: '28C · 28B', arr: '15:35', to: 'Istanbul (IST)' },
          { wait: '6 h in Istanbul' },
          { dep: '21:35', from: 'Istanbul', no: 'TK1889', dur: '2 h 20', arr: '21:55', to: 'Vienna (VIE)' }],
        notes: ['Leave the hotel about 05:15 — Noi Bai airport is 45 minutes away and check-in closes 60 minutes before departure.', 'Online check-in opens Thursday 14 January, 08:45 Vietnam time — do it on the phone on the way back from Ha Long Bay.', 'Missing this flight costs €450 to rebook. Changing it in advance costs €150.', 'Mohsey’s visa ends on 15 January: if Turkish cancels or moves the flight, get the change confirmed in writing for immigration.'] }
    ],

    stops: [
      { id: 'hcmc', city: 'Ho Chi Minh City (Saigon)', short: 'Saigon', emoji: '🏙️', nights: 2, dates: '29–31 Dec', hotel: 'Silverland Jolie Hotel 4★', hotelQuery: 'Silverland Jolie Hotel Ho Chi Minh City', hotelNote: '· District 1, a short walk from the Opera House and Nguyen Hue walking street.',
        weather: 'Hot and dry: about 32 °C by day, 22 °C at night.',
        intro: 'Loud, hot, fast and delicious. Two nights is short, so the first evening is for a walk and street food, and day two is the Mekong.',
        venues: [], dishes: [], walks: [], warn: [] },
      { id: 'hue', city: 'Hue', emoji: '🏯', nights: 3, dates: '31 Dec – 3 Jan', hotel: 'Senna Hue Hotel 5★', hotelQuery: 'Senna Hue Hotel', hotelNote: '· south bank of the Perfume River, in the centre.',
        weather: 'Cool and often drizzly: 18–23 °C. Bring a rain jacket.',
        intro: 'The old imperial capital on the Perfume River: citadel, pagodas, royal tombs and the most distinctive cooking in Vietnam. We spend New Year’s Eve here.',
        venues: [], dishes: [], walks: [], warn: [] },
      { id: 'hoian', city: 'Hoi An old town', short: 'Hoi An', emoji: '🏮', nights: 3, dates: '3–6 Jan', hotel: 'Anmira Resort & Spa Hoi An 4★', hotelQuery: 'Anmira Resort & Spa Hoi An', hotelNote: '· between the old town and the beach.',
        weather: 'Mild with showers: 19–24 °C.',
        intro: 'A lantern-lit trading town of yellow houses, tailors and some of the best food of the trip. Evenings are the highlight.',
        venues: [], dishes: [], walks: [], warn: [] },
      { id: 'beach', city: 'Hoi An beach', short: 'Hoi An beach & Da Nang', emoji: '🏖️', nights: 5, dates: '6–11 Jan', hotel: 'Renaissance Hoi An Resort & Spa 5★', hotelQuery: 'Renaissance Hoi An Resort & Spa', hotelNote: '· on Cua Dai beach, about 5 km from the old town.',
        weather: 'Mild, some rain; the sea is about 22–23 °C and often rough in January.',
        intro: 'Five slow days by the pool and the sea, with the old town a short taxi ride away for dinner and tailor fittings.',
        venues: [], dishes: [], walks: [], warn: [] },
      { id: 'hanoi', city: 'Hanoi', emoji: '🏛️', nights: 3, dates: '11–13 Jan and 14–15 Jan', hotel: 'The Q Hotel 4★', hotelQuery: 'The Q Hotel Hanoi', hotelNote: '· near the Old Quarter. We come back here for the last night.',
        weather: 'Cool and grey: 14–20 °C by day, around 12 °C at night. Jacket weather.',
        intro: 'The capital: lakes, the Old Quarter’s tangle of streets, egg coffee and the best pho. Two nights, then one more after the cruise.',
        venues: [], dishes: [], walks: [], warn: [] },
      { id: 'halong', city: 'Ha Long Bay', emoji: '⛵', nights: 1, dates: '13–14 Jan', hotel: 'Indochine Cruise 5★ · Junior Suite cabin', hotelQuery: 'Indochine Cruise Ha Long Bay', hotelNote: '· one night on board, full board.',
        weather: 'Cool and often misty: 14–19 °C, colder on deck.',
        intro: 'A night among the limestone islands. In January it can be misty and cool, which has its own beauty — bring warm layers for the deck.',
        venues: [], dishes: [], walks: [], warn: [] }
    ],

    days: [
      { n: 1, date: '2026-12-29', stop: 'hcmc', title: 'Arrival in Ho Chi Minh City', weather: '32 °C',
        plan: [
          { k: 'move', time: '16:30', t: 'Land at Tan Son Nhat airport (flight TK162). Immigration: Mohsey shows passport + printed e-visa, Sophie her passport; both the arrival-card QR code.' },
          { k: 'incl', t: 'Private transfer to the hotel — the driver waits in arrivals with a name sign. About 30–45 minutes in evening traffic.' },
          { k: 'free', t: 'Evening in Saigon: a first walk and dinner.' },
          { k: 'opt', t: 'Traditional Vietnamese herbal massage (the tour sells a 90-minute one for about £33 each).' }],
        meals: [{ t: 'Dinner: on our own' }],
        tips: [
          { h: 'Be realistic about tonight', t: 'By the time we have our bags and reach the hotel it will be about 18:30, and our bodies think it is lunchtime after a night on a plane. Shower, then go out for two hours and be in bed by 22:00 — it is the fastest way to beat the jet lag.' },
          { h: 'A first walk', t: 'From the hotel walk to the Opera House, down Nguyen Hue walking street to the river and back past the lit-up City Hall. It is about 30 minutes, flat, and shows Saigon at its best time of day.' },
          { h: 'Money first', t: 'Take out cash at an ATM in the airport arrivals hall or near the hotel (about 3 million dong, roughly €100, to start). Decline the machine’s own conversion.' },
          { h: 'Crossing the road', t: 'Walk slowly and steadily, never run or stop suddenly — the motorbikes flow around you. Keep the phone on the building side of the pavement.' }] },
      { n: 2, date: '2026-12-30', stop: 'hcmc', title: 'Mekong Delta day trip', weather: '31 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'incl', t: 'Full-day excursion to the Mekong Delta with our guide: cruise on the Apricot barge, tropical fruit garden, coconut workshop.' },
          { k: 'incl', t: 'Village visit by bicycle or tuk-tuk, and a traditional rowing-boat trip through the canals.' },
          { k: 'incl', t: 'Vietnamese lunch.' },
          { k: 'move', t: 'Return to Ho Chi Minh City in the late afternoon.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch ✓', inc: true }, { t: 'Dinner: on our own' }],
        tips: [
          { h: 'What to bring', t: 'Sun hat, sunscreen, mosquito repellent, water, small notes for tips and a light long-sleeved shirt. Wear sandals you can get wet and clothes that can get a little muddy.' },
          { h: 'Tonight is our only real Saigon evening', t: 'This is the night for a proper dinner and a rooftop drink — we fly to Hue tomorrow. Book a table for about 19:30 before we leave in the morning.' },
          { h: 'Tipping', t: 'It is usual to tip the guide and the driver at the end of their time with us, and the boat rower a small note on the spot.' }] },
      { n: 3, date: '2026-12-31', stop: 'hue', title: 'Saigon → Hue · New Year’s Eve', weather: 'Saigon 32 °C → Hue 21 °C',
        alert: 'We do not have the flight time yet. Ask Voyage Privé — it decides whether the morning in Saigon is really free and when we reach Hue.',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel, then check out.' },
          { k: 'free', t: 'Morning in Saigon, depending on the flight time.' },
          { k: 'opt', t: 'Rickshaw (cyclo) sightseeing tour.' },
          { k: 'move', t: 'Domestic flight to Hue (about 1 h 25). Baggage: 20 kg checked + 7 kg cabin each.' },
          { k: 'incl', t: 'Transfer and check-in at Senna Hue Hotel.' },
          { k: 'free', t: 'New Year’s Eve in Hue.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Dinner: on our own — book ahead' }],
        tips: [
          { h: 'If the morning is free', t: 'Walk the classic loop: Notre-Dame Cathedral, the Central Post Office, Book Street, then the War Remnants Museum (allow 90 minutes; it is sobering). Or Ben Thanh market for a first look at souvenirs — do not buy much yet, Hoi An is better.' },
          { h: 'Pack for two climates today', t: 'Saigon is 32 °C, Hue about 21 °C and often wet. Keep a jumper and rain jacket in the cabin bag, and remember the 7 kg cabin limit.' }] },
      { n: 4, date: '2027-01-01', stop: 'hue', title: 'Hue — bridge, pagoda and street food', weather: '21 °C, possible drizzle',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'incl', t: 'Thanh Toan covered bridge in the countryside.' },
          { k: 'incl', t: 'Thien Mu Pagoda above the Perfume River.' },
          { k: 'incl', t: 'Evening street-food tour by traditional cyclo.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Evening street-food tour ✓', inc: true }, { t: 'Lunch: on our own' }],
        tips: [
          { h: 'Happy New Year', t: 'Expect a gentle start after last night. 1 January is a public holiday in Vietnam: sights are open but busier with local visitors.' },
          { h: 'Dress for the pagoda', t: 'Shoulders and knees covered, and shoes that slip off easily.' },
          { h: 'Keep lunch light', t: 'The evening food tour is a lot of food. A bowl of noodles at midday is enough.' }] },
      { n: 5, date: '2027-01-02', stop: 'hue', title: 'Hue — free day', weather: '21 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'free', t: 'Free day in Hue.' },
          { k: 'opt', t: 'Excursion: Imperial Citadel, traditional villages, countryside cycling and a cooking demonstration.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Do not leave Hue without the Citadel', t: 'The Imperial City is the reason to come to Hue and it is not in our included programme. Either take the optional excursion, or go on our own: it is a short taxi ride, the ticket is bought at the gate, and it takes two to three hours. Go at opening time, before the tour groups.' },
          { h: 'With more energy', t: 'In the afternoon take a taxi or Grab to one royal tomb — Tu Duc is the most atmospheric and closest, Khai Dinh the most ornate.' },
          { h: 'Evening', t: 'Walk the riverside promenade and cross the lit-up Truong Tien bridge after dark.' }] },
      { n: 6, date: '2027-01-03', stop: 'hoian', title: 'Hue → Hai Van Pass → Hoi An', weather: '21 °C',
        plan: [
          { k: 'incl', t: 'Breakfast, check out.' },
          { k: 'incl', t: 'Scenic drive over the Hai Van Pass and along Lang Co Bay.' },
          { k: 'incl', t: 'Marble handicraft village and the Cham Sculpture Museum in Da Nang.' },
          { k: 'incl', t: 'Arrive in Hoi An, check in at Anmira Resort & Spa.' },
          { k: 'idea', t: 'First tailor appointment today, so there is time for fittings.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'The pass', t: 'Sit on the right side of the car going south for the sea views. The top is often in cloud in January; the views lower down are the good ones.' },
          { h: 'Marble village', t: 'This is a shopping stop. Nothing needs to be bought, and anything heavy would have to fly home in a 20 kg bag.' },
          { h: 'Go to the tailor today', t: 'A suit needs two or three fittings over two to three days. Starting on the first evening means it is finished before we move to the beach, and small corrections can still be made.' },
          { h: 'First evening', t: 'Walk into the old town at dusk when the lanterns come on, cross the bridge to An Hoi island for the night market, and float a paper lantern on the river.' }] },
      { n: 7, date: '2027-01-04', stop: 'hoian', title: 'Hoi An — old town', weather: '22 °C, showers possible',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'free', t: 'Free day to explore Hoi An’s ancient town, old houses and markets.' },
          { k: 'opt', t: 'Excursion to My Son Sanctuary (UNESCO Cham temples), best early in the morning.' },
          { k: 'incl', t: '30-minute foot massage.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Old town ticket', t: 'The old town sells a ticket that covers entry to five sights of our choice (old houses, assembly halls, the Japanese Covered Bridge, museums). Buy it at one of the booths at the edge of the old town and keep it with you.' },
          { h: 'Best times', t: 'Early morning (before 9:00) the streets are empty and good for photos; from 15:00 the centre is closed to motorbikes; after dark the lanterns are lit.' },
          { h: 'My Son or not?', t: 'It is a half-day trip to atmospheric brick temple ruins in the jungle. Worth it if we like history; skip it if we would rather have a slow old-town day.' }] },
      { n: 8, date: '2027-01-05', stop: 'hoian', title: 'Hoi An — countryside and fittings', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'opt', t: 'Countryside cycling and traditional boat excursion through villages and rice fields.' },
          { k: 'idea', t: 'Tailor: first fittings.' },
          { k: 'opt', t: 'Teh Dar Vietnamese cultural show (bamboo circus) in the evening.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Cycle on our own', t: 'The hotel usually lends bicycles. The ride through the rice fields to Tra Que vegetable village and on to An Bang beach is flat and takes about 30 minutes each way.' },
          { h: 'At the fitting', t: 'Move in the clothes: sit, raise the arms, squat. Say clearly what is too tight or too loose and ask for another fitting — a good tailor expects it.' },
          { h: 'A cooking class', t: 'We have a group cooking class included in Hoi An — ask our guide which day it is planned for, so we do not book a second one.' }] },
      { n: 9, date: '2027-01-06', stop: 'beach', title: 'Move to the beach resort', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast, check out.' },
          { k: 'incl', t: 'Transfer to the Renaissance Hoi An Resort & Spa on Cua Dai beach.' },
          { k: 'free', t: 'Afternoon by the infinity pool or the beach.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Check the sea first', t: 'In January the sea here is often rough, with red flags on many days, and Cua Dai beach has lost sand to erosion. Swim only where the flags allow and treat the pool as the main swimming.' },
          { h: 'Ask at check-in', t: 'Whether there is a free shuttle to the old town and its times, and where the nearest swimmable stretch of beach is today.' },
          { h: 'From here on, slow down', t: 'Five nights in one place after a busy week: unpack fully and do the laundry (a laundry shop in town costs a fraction of the resort price).' }] },
      { n: 10, date: '2027-01-07', stop: 'beach', title: 'Beach day and fittings', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the resort.' },
          { k: 'free', t: 'Beach, pool, gym.' },
          { k: 'opt', t: 'Spa treatments.' },
          { k: 'idea', t: 'Tailor fitting in Hoi An, then an evening in the old town.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Getting to town', t: 'A Grab or taxi to the old town takes about 15 minutes and costs a few euros. Go around 16:30 for the fitting, stay for dinner, and take a Grab back.' },
          { h: 'Massage in town', t: 'A one-hour massage in a town spa costs about a third of the resort price.' }] },
      { n: 11, date: '2027-01-08', stop: 'beach', title: 'Marble Mountains', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the resort.' },
          { k: 'idea', t: 'Excursion to the Marble Mountains: caves, Buddhist temples and viewpoints.' },
          { k: 'idea', t: 'Optional stop in Da Nang.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'How to do it', t: 'The Marble Mountains are about 20 minutes north by Grab. Go at opening time, take the lift up to save the legs for the caves, and allow two hours. Wear shoes with grip — the steps are steep and slippery after rain.' },
          { h: 'Add Da Nang', t: 'From there it is 15 minutes on to Da Nang: My Khe beach promenade, a seafood lunch, and on Friday, Saturday and Sunday the Dragon Bridge breathes fire and water at 21:00. Today is a Friday.' }] },
      { n: 12, date: '2027-01-09', stop: 'beach', title: 'Pool day', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the resort.' },
          { k: 'free', t: 'Beach and pool.' },
          { k: 'opt', t: 'Cooking class or spa.' },
          { k: 'idea', t: 'Last tailor fittings if needed.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'A different beach', t: 'An Bang beach, 10 minutes north, has beach bars and restaurants with sunbeds — good for a long lazy lunch with our feet in the sand, even when it is too rough to swim.' },
          { h: 'A sunset idea', t: 'A basket-boat ride in the coconut palm forest at Cam Thanh is touristy but fun, about 45 minutes, best late in the afternoon.' }] },
      { n: 13, date: '2027-01-10', stop: 'beach', title: 'Last beach day and farewell to Hoi An', weather: '22 °C',
        plan: [
          { k: 'incl', t: 'Breakfast at the resort.' },
          { k: 'free', t: 'Final beach and pool day.' },
          { k: 'idea', t: 'Collect the finished clothes; souvenir shopping.' },
          { k: 'idea', t: 'Farewell dinner in the lantern-lit old town.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Before paying the tailor', t: 'Try everything on one last time in the shop and check seams, buttons and linings in daylight.' },
          { h: 'Pack tonight', t: 'Tomorrow is a flight with a 20 kg + 7 kg limit, and the new clothes add weight. Weigh the bags at the resort; if we are over, wear the heavy things or post a parcel home from Hoi An.' },
          { h: 'Hanoi is cold', t: 'Put the jumper, jacket and long trousers at the top of the bag.' }] },
      { n: 14, date: '2027-01-11', stop: 'hanoi', title: 'Hoi An → Da Nang → Hanoi', weather: 'Hanoi 17 °C',
        alert: 'We do not have the flight time yet — ask Voyage Privé.',
        plan: [
          { k: 'incl', t: 'Breakfast, check out, transfer to Da Nang airport (about 45 minutes).' },
          { k: 'move', t: 'Domestic flight Da Nang → Hanoi (about 1 h 20). 20 kg checked + 7 kg cabin.' },
          { k: 'incl', t: 'Temple of Literature.' },
          { k: 'incl', t: 'Old Quarter and Hoan Kiem Lake; a traditional egg coffee.' },
          { k: 'incl', t: 'Check in at The Q Hotel.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Water puppets', t: 'Our package includes a ticket to the water-puppet show in Hanoi (not the transfer to the theatre). Ask the guide which evening it is for.' },
          { h: 'First evening', t: 'Walk around Hoan Kiem Lake after dark — the red bridge to Ngoc Son temple is lit — and then into the Old Quarter for dinner.' }] },
      { n: 15, date: '2027-01-12', stop: 'hanoi', title: 'Hanoi — free day or Ninh Binh', weather: '17 °C, grey',
        plan: [
          { k: 'incl', t: 'Breakfast at the hotel.' },
          { k: 'free', t: 'Free day in Hanoi.' },
          { k: 'opt', t: 'Full-day excursion to Ninh Binh: Hoa Lu ancient capital and a rowing-boat trip through Tam Coc’s limestone hills and caves.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch and dinner: on our own' }],
        tips: [
          { h: 'Ninh Binh or Hanoi?', t: 'Ninh Binh is beautiful — “Ha Long Bay on land” — but it is two hours each way and we see similar limestone scenery on the cruise tomorrow. With only this one full day in Hanoi, we would stay in the city, unless the forecast is dry and we are keen.' },
          { h: 'A Hanoi day on foot', t: 'Morning: Ho Chi Minh Mausoleum area and the One Pillar Pagoda (the mausoleum itself is open mornings only and closed Mondays and Fridays), then the Temple of Literature if we want more time there. Afternoon: Hoa Lo Prison museum, Trang Tien street and the Opera House, then the Old Quarter’s streets by trade.' },
          { h: 'Pack a small bag tonight', t: 'Tomorrow we go to the boat for one night. Ask the hotel to store the big suitcases — we come back here on the 14th.' }] },
      { n: 16, date: '2027-01-13', stop: 'halong', title: 'Hanoi → Ha Long Bay cruise', weather: '16 °C, misty',
        plan: [
          { k: 'incl', t: 'Breakfast, then shared transfer from Hanoi to the harbour (about 2.5 hours).' },
          { k: 'incl', t: 'Board the Indochine Cruise around midday: welcome and lunch.' },
          { k: 'incl', t: 'Cruise among the limestone islands; guided excursions from the boat’s programme (usually a cave, kayaking or a bamboo boat).' },
          { k: 'incl', t: 'Sunset on deck, dinner and overnight on board.' }],
        meals: [{ t: 'Breakfast ✓', inc: true }, { t: 'Lunch ✓', inc: true }, { t: 'Dinner ✓', inc: true }],
        tips: [
          { h: 'What is not included', t: 'Drinks on board are normally extra and priced like a hotel bar. We have one free beer each and 20% off food, drinks and spa — remind the crew of it.' },
          { h: 'Dress warmly', t: 'It is cold on deck when the boat is moving. Bring the jacket, a jumper, long trousers and socks, plus swimwear in case the boat has a hot tub.' },
          { h: 'Kayaking', t: 'Take the dry bag for the phone, and expect wet feet.' }] },
      { n: 17, date: '2027-01-14', stop: 'hanoi', title: 'Ha Long Bay → Hanoi · last evening', weather: '17 °C',
        plan: [
          { k: 'incl', t: 'Sunrise over the bay; optional Tai Chi on deck.' },
          { k: 'incl', t: 'More cruising, then brunch on board.' },
          { k: 'incl', t: 'Disembark late morning; transfer back to Hanoi (about 2.5 hours).' },
          { k: 'incl', t: 'Check in again at The Q Hotel.' },
          { k: 'free', t: 'Final evening and farewell dinner in Hanoi.' }],
        meals: [{ t: 'Brunch ✓', inc: true }, { t: 'Dinner: on our own' }],
        tips: [
          { h: 'Check in for the flight', t: 'Turkish Airlines online check-in opens at 08:45 this morning. Do it on the phone and save the boarding passes offline.' },
          { h: 'This afternoon', t: 'Last shopping in the Old Quarter: coffee and a phin filter, lacquerware, silk, tea. Then pack completely and weigh the bags — 20 kg checked, 8 kg cabin.' },
          { h: 'Early night', t: 'The alarm is at 04:30. Settle the hotel bill tonight, order the breakfast box and confirm the 05:15 pickup. Spend the last dong, or keep a little for the airport.' }] },
      { n: 18, date: '2027-01-15', stop: 'hanoi', title: 'Fly home', weather: 'Vienna: about 0 °C',
        alert: 'The tour plan mentions breakfast and a free morning — with an 08:45 flight there is no time for either.',
        plan: [
          { k: 'incl', time: '05:15', t: 'Private transfer to Noi Bai airport (about 45 minutes). Breakfast box from the hotel.' },
          { k: 'move', time: '08:45', t: 'Flight TK253 to Istanbul, seats 28C and 28B. Arrive 15:35.' },
          { k: 'move', time: '21:35', t: 'Flight TK1889 to Vienna. Arrive 21:55.' }],
        meals: [{ t: 'Meals on board ✓', inc: true }],
        tips: [
          { h: 'At Hanoi airport', t: 'Mohsey shows the passport and the printed e-visa at exit immigration. Liquids over 100 ml go in the checked bag, power banks in the cabin bag.' },
          { h: 'Six hours in Istanbul', t: 'Too short to go into the city comfortably. Eat properly, walk the terminal, and nap — set an alarm.' },
          { h: 'Landing in winter', t: 'Keep a warm jacket, hat and closed shoes in the cabin bag: it is around freezing in Vienna at 22:00.' }] }
    ],

    practical: [
      { icon: '💵', t: 'Money', d: 'Cash is king for street food, markets and taxis. Withdraw from VPBank or ACB machines and decline the machine’s conversion. €1 is roughly 28,500 dong; the blue 500,000 and 20,000 notes look alike, so keep them apart.' },
      { icon: '🚕', t: 'Getting around on free time', d: 'Use Grab (card works) or Xanh SM electric taxis. Only get into the car whose number plate matches the app. Short city rides cost €1–4.' },
      { icon: '💧', t: 'Food and water', d: 'Never drink tap water; brush teeth with bottled water if our stomachs are sensitive. Busy stalls with high turnover are the safe ones. Ice in cylinders with a hole is factory-made and fine.' },
      { icon: '🦟', t: 'Mosquitoes', d: 'Dengue was high in the south in 2026 and its mosquitoes bite by day. Use repellent in Saigon and the Mekong especially.' },
      { icon: '🙏', t: 'Temples and pagodas', d: 'Cover shoulders and knees, take shoes off where others do, and do not point feet at altars.' },
      { icon: '🧳', t: 'Luggage on this tour', d: 'Turkish allows 20 kg + 8 kg cabin, the domestic flights 20 kg + 7 kg. Pack to 20 kg and 7 kg, and leave space for the tailor-made clothes.' },
      { icon: '🤝', t: 'Tipping', d: 'Tips are not compulsory but expected on guided tours: guides and drivers at the end of each region, porters and boat rowers a small note on the spot. Keep a stack of small notes.' },
      { icon: '🆘', t: 'If something goes wrong', d: 'Police 113, fire 114, ambulance 115. Call the tour’s local emergency number first — get it from Voyage Privé before we leave. Austrian Embassy Hanoi and British Embassy Hanoi both have 24-hour lines; save them in both phones.' }
    ],

    paid: [
      { t: 'Flights, Turkish Airlines', d: 'Vienna → Saigon and Hanoi → Vienna for two, including €472 for seats on the long flights', v: '€3,465.16' },
      { t: 'Tour, Voyage Privé', d: '17 nights in 4★ and 5★ hotels, guide, transfers, two domestic flights, excursions and some meals', v: '£2,742 (about €3,150)' },
      { t: 'E-visa for Mohsey', d: 'approved 30 November, valid 29 Dec – 15 Jan', v: '665,903 dong (about €23)' },
      { t: 'Total so far', d: 'for both of us', v: 'about €6,640' }
    ],

    checklist: [
      { t: 'Important — we must do these', d: 'Without these we may not be allowed to board or enter Vietnam, or we travel unprotected.', items: [
        { id: 'm-visa', done: true, t: 'Mohsey’s e-visa', when: 'approved ✓', d: 'Granted on 30 November for 29 Dec – 15 Jan, single entry. Sophie’s British passport is visa-free for 45 days.' },
        { id: 'm-visaprint', t: 'Print the e-visa twice', when: 'this week', d: 'One copy with the passport, one in the suitcase, and the PDF on both phones.' },
        { id: 'm-pass', done: true, t: 'Both passports valid until at least July 2027', when: 'checked ✓', d: 'Six months beyond arrival, with a blank page.' },
        { id: 'm-book', done: true, t: 'Flights and tour booked and paid', when: 'done ✓', d: 'Turkish Airlines and Voyage Privé.' },
        { id: 'm-vpfix', t: 'Correct Mohsey’s passport number in the Voyage Privé booking', when: 'this week', d: 'The contract shows it without the leading letter. The domestic flights are booked on it, so it must match the passport.' },
        { id: 'm-vpflights', t: 'Send Voyage Privé our flight details', when: 'this week', d: 'Arrival TK162 on 29 Dec at 16:30; departure TK253 on 15 Jan at 08:45. Ask for the pickup time on the last morning in writing (about 05:15) and a breakfast box.' },
        { id: 'm-vpdocs', t: 'Get the travel documents from Voyage Privé', when: 'by 15 December', d: 'Hotel vouchers, the two domestic e-tickets with times, the local agency’s name and 24-hour emergency number, and the day of the cooking class and the water-puppet show.' },
        { id: 'm-doc', t: 'Travel-medicine appointment for both of us', when: 'this week', d: 'Hepatitis A needs about two weeks to protect, so it must happen by about 12 December. Check tetanus, diphtheria, polio and measles; ask about typhoid.' },
        { id: 'm-ins1', t: 'Check Mohsey’s Erste Bank card insurance', when: 'this week', d: 'Does it cover medical treatment abroad and transport home, for 19 days, and only if the trip was paid with that card? Save the emergency number.' },
        { id: 'm-ins2', t: 'Travel insurance for Sophie', when: 'this week', d: 'Her own card or a separate policy, with medical cover and transport home.' },
        { id: 'm-arr', t: 'Fill in the free digital arrival card — both of us', when: '26–28 December', d: 'Within 72 hours before landing at prearrival.immigration.gov.vn. Save the QR codes on both phones. It is free — a payment page means a fake site.' },
        { id: 'm-checkin', t: 'Online check-in with Turkish Airlines', when: 'Sun 27 Dec, 16:30', d: 'Opens 24 hours before departure. Choose seats together on Vienna–Istanbul and save the boarding passes offline.' },
        { id: 'm-meds', t: 'Regular medicines in the hand luggage', when: 'packing day', d: 'In original packaging with a copy of the prescription, enough for the whole trip plus a few days.' }] },
      { icon: '📄', t: 'Documents to carry', items: [
        { id: 'd-pass', t: 'Passports', d: 'Mohsey travels on the Austrian passport only.' },
        { id: 'd-visa', t: 'Printed e-visa and the payment receipt', d: '' },
        { id: 'd-tk', t: 'Turkish Airlines e-ticket', d: 'Printed or offline in the app, with the booking code.' },
        { id: 'd-vp', t: 'Voyage Privé contract, vouchers and itinerary', d: 'Printed and as PDFs.' },
        { id: 'd-ins', t: 'Insurance details and emergency numbers', d: 'For both of us.' },
        { id: 'd-copies', t: 'Photos of both passports and the visa on both phones and in email', d: 'And one paper copy in each suitcase.' },
        { id: 'd-photos', t: 'Two spare passport photos each', d: 'Useful if a passport is lost.' },
        { id: 'd-cards', t: 'Two bank cards each, kept in different bags', d: 'Tell the banks we are travelling to Vietnam and passing through Türkiye.' }] },
      { icon: '📱', t: 'Phone and apps', items: [
        { id: 'p-esim', t: 'Activate the eSIM from Voyage Privé', d: 'A 3 GB eSIM each is included. Install it at home on Wi-Fi and switch it on after landing. Buy more data if 3 GB runs out — maps and video calls use it fast.' },
        { id: 'p-grab', t: 'Install Grab and add a card', d: 'Also Xanh SM as a backup.' },
        { id: 'p-maps', t: 'Download offline Google Maps', d: 'Ho Chi Minh City, Hue, Hoi An/Da Nang and Hanoi.' },
        { id: 'p-tr', t: 'Google Translate with Vietnamese offline', d: 'The camera mode reads menus.' },
        { id: 'p-tk', t: 'Turkish Airlines app, logged in to the booking', d: 'For check-in, boarding passes and delay messages.' },
        { id: 'p-wa', t: 'WhatsApp contact for the local guide', d: 'Ask Voyage Privé; guides in Vietnam mostly use WhatsApp or Zalo.' },
        { id: 'p-site', t: 'Save this page to the phone’s home screen', d: '' },
        { id: 'p-pb', t: 'Power bank and cables', d: 'Power banks must be in the cabin bag.' },
        { id: 'p-plug', t: 'Plug adapter for Sophie’s British plugs', d: 'Vietnam uses 220 V with two-pin sockets: Austrian plugs fit, British three-pin plugs do not.' }] },
      { icon: '💶', t: 'Money', items: [
        { id: 'c-cash', t: 'About €200 in cash as a reserve', d: 'Euros are easy to change in the cities.' },
        { id: 'c-limit', t: 'Raise the card limits for abroad if needed', d: 'And check the foreign fees of each card; use the cheapest one for ATMs.' },
        { id: 'c-tips', t: 'Plan a tipping budget', d: 'Guides, drivers, porters, boat crew over 18 days.' },
        { id: 'c-tailor', t: 'Decide the tailoring budget', d: 'A suit and a dress in Hoi An, plus anything else we fall for.' },
        { id: 'c-small', t: 'On arrival: break a large note early', d: 'Small notes for tips, street food and taxis.' }] },
      { icon: '👕', t: 'Clothes — three climates', d: 'Saigon is 32 °C, Hue and Hoi An about 21 °C with rain, Hanoi and the boat 12–18 °C.', items: [
        { id: 'k-hot', t: 'Hot weather: 4 T-shirts or tops, 2 shorts or skirts, a dress or linen trousers', d: 'For Saigon, the Mekong and warm days at the beach. Laundry is cheap, so pack for a week.' },
        { id: 'k-mid', t: 'Mild and wet: 2 long trousers, 2 long-sleeved tops, a light jumper', d: 'For Hue and Hoi An.' },
        { id: 'k-rain', t: 'Rain jacket that packs small', d: 'Central Vietnam is in its wet season. A small umbrella too.' },
        { id: 'k-cold', t: 'Cold: a warm jacket or light down jacket, a second jumper, socks, a scarf', d: 'For Hanoi and the deck of the boat. Many places are unheated.' },
        { id: 'k-temple', t: 'One outfit covering shoulders and knees', d: 'Pagodas, the Citadel, the mausoleum.' },
        { id: 'k-nye', t: 'Something nice for New Year’s Eve', d: 'Hue is cool in the evening: add a layer.' },
        { id: 'k-shoes', t: 'Walking shoes with grip, sandals, and closed shoes for the north', d: 'The Marble Mountains steps and wet cobbles are slippery.' },
        { id: 'k-swim', t: 'Two sets of swimwear each', d: '' },
        { id: 'k-plane', t: 'Warm layers for the flight and for landing in Vienna', d: '' }] },
      { icon: '🏖️', t: 'Beach, boat and sun', items: [
        { id: 'b-sun', t: 'Sunscreen SPF 50', d: 'Good sunscreen is expensive in Vietnam.' },
        { id: 'b-rep', t: 'Mosquito repellent (DEET or icaridin)', d: '' },
        { id: 'b-hat', t: 'Sun hat and sunglasses', d: '' },
        { id: 'b-dry', t: 'Dry bag or waterproof phone pouch', d: 'For the Mekong, kayaking in Ha Long and rainy days.' },
        { id: 'b-day', t: 'Small day bag that zips, worn across the body', d: '' },
        { id: 'b-bottle', t: 'Refillable water bottles', d: '' }] },
      { icon: '💊', t: 'Small pharmacy', items: [
        { id: 'h-ors', t: 'Rehydration salts and something for an upset stomach', d: '' },
        { id: 'h-pain', t: 'Painkillers, plasters, antiseptic', d: '' },
        { id: 'h-anti', t: 'Antihistamine cream or tablets for bites', d: '' },
        { id: 'h-motion', t: 'Motion-sickness tablets', d: 'For the Hai Van Pass, the boat and the flights.' },
        { id: 'h-san', t: 'Hand sanitiser and tissues', d: '' },
        { id: 'h-cold', t: 'Something for a cold', d: 'Air-conditioning and the change from 32 °C to 15 °C catch many people.' },
        { id: 'h-own', t: 'Contact-lens solution, tampons, any toiletries we are particular about', d: '' }] },
      { icon: '🧳', t: 'Packing and luggage', items: [
        { id: 'l-weigh', t: 'Weigh the bags: 20 kg checked, 7 kg cabin', d: 'The domestic flights are stricter than Turkish.' },
        { id: 'l-space', t: 'Leave 3–4 kg and some space free', d: 'For the tailor-made clothes and souvenirs.' },
        { id: 'l-over', t: 'Small overnight bag for the cruise', d: 'The big suitcases can stay at the hotel in Hanoi.' },
        { id: 'l-tags', t: 'Name tags on all bags, and a photo of each suitcase', d: '' },
        { id: 'l-liq', t: 'Liquids over 100 ml in the checked bag', d: '' },
        { id: 'l-carry', t: 'In the cabin bag: documents, medicines, chargers, a change of clothes, jumper', d: 'In case a suitcase arrives late.' }] },
      { icon: '🎆', t: 'To book or decide before we go', items: [
        { id: 'r-nye', t: 'New Year’s Eve dinner in Hue', when: 'by 15 December', d: 'Ask the hotel whether it holds a gala dinner and whether it is compulsory; otherwise reserve a restaurant for about 19:30.' },
        { id: 'r-citadel', t: 'Decide: Hue Citadel with the tour’s excursion or on our own', d: 'It is the one sight in Hue we should not miss.' },
        { id: 'r-myson', t: 'Decide: My Son Sanctuary', d: '' },
        { id: 'r-ninh', t: 'Decide: Ninh Binh day trip or a day in Hanoi', d: '' },
        { id: 'r-opt', t: 'Ask Voyage Privé for the prices of the optional excursions', d: 'Then compare with booking them locally.' },
        { id: 'r-saigon', t: 'Reserve dinner in Saigon for 30 December', d: 'Our one proper evening there.' },
        { id: 'r-tailor', t: 'Collect photos of the suit and dress we want', d: 'Front, back and details. Bring a favourite shirt to be copied.' }] },
      { icon: '🏠', t: 'Before leaving home', items: [
        { id: 'o-work', t: 'Out-of-office and handover at work', d: '' },
        { id: 'o-flat', t: 'Flat: heating low, windows shut, bins out, fridge emptied', d: '' },
        { id: 'o-plants', t: 'Someone for the plants and the post', d: '' },
        { id: 'o-key', t: 'Leave a spare key and our itinerary with someone', d: 'Our emergency contact has the dates and hotel names.' },
        { id: 'o-air', t: 'Plan the way to the airport for 28 December', d: 'Be there by 14:00 for the 16:30 flight.' },
        { id: 'o-taxi', t: 'Plan the way home on 15 January', d: 'We land at 21:55.' }] },
      { icon: '✈️', t: 'During the trip', items: [
        { id: 't-atm', t: 'Day 1: cash from an ATM at the airport or near the hotel', d: '' },
        { id: 't-guide', t: 'Day 1: ask the guide for the cooking-class and puppet-show days, and the domestic flight times', d: '' },
        { id: 't-tailor', t: 'Day 6: first tailor appointment', d: '' },
        { id: 't-laundry', t: 'Day 9: laundry in Hoi An', d: '' },
        { id: 't-pick', t: 'Day 13: collect the clothes, weigh the bags', d: '' },
        { id: 't-store', t: 'Day 15: ask The Q Hotel to store the suitcases during the cruise', d: '' },
        { id: 't-chk2', t: 'Day 17, 08:45: online check-in for the flight home', d: '' },
        { id: 't-last', t: 'Day 17 evening: settle the bill, order the breakfast box, confirm the 05:15 pickup', d: '' }] }
    ]
  };
})();
