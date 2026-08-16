export const SCENARIOS = [
  {
    id: 'restaurant',
    icon: '🍝',
    name: 'At the Restaurant',
    role: 'waiter',
    mapX: 24,
    mapY: 30,
    scene:
      'a cheerful little diner with red-and-white tables, a chalk menu board and the smell of spaghetti in the air',
    goal: 'order two dishes and a drink, then pay the small bill',
    vocab: ['menu', 'order', 'water', 'juice', 'spaghetti', 'pizza', 'ice cream', 'bill', 'fork'],
    intro:
      'Welcome to Sunny Diner! I am Kelly, your waiter. Today we have spaghetti, pizza and ice cream. What would you like to eat?',
    starters: ['Hi!', 'Can I have a menu, please?', 'I would like spaghetti.', 'Can I have water, please?'],
  },
  {
    id: 'supermarket',
    icon: '🛒',
    name: 'At the Supermarket',
    role: 'cashier',
    mapX: 75,
    mapY: 22,
    scene:
      'a tiny, tidy shop with shelves full of milk, bread, apples and bananas, and a friendly cashier at the till',
    goal: 'say hello, choose three things to buy and pay the cashier',
    vocab: ['milk', 'bread', 'apples', 'bananas', 'basket', 'buy', 'how much', 'thank you'],
    intro:
      'Hello! Welcome to Kelly\'s Shop. We have milk, bread, apples and bananas. What would you like to buy?',
    starters: ['Hello!', 'I would like milk, please.', 'How much is it?', 'Thank you!'],
  },
  {
    id: 'doctor',
    icon: '🩺',
    name: 'At the Doctors',
    role: 'nurse',
    mapX: 70,
    mapY: 62,
    scene:
      'a bright, quiet clinic with a comfy bed, a box of toys and a kind nurse holding a stethoscope',
    goal: 'tell the nurse what hurts and get a safe medicine',
    vocab: ['sick', 'tummy', 'head', 'arm', 'medicine', 'feel better', 'open wide'],
    intro:
      'Hello there, come right in! I am Nurse Kelly. Oh no, you look a little sick. Tell me, what is the matter?',
    starters: ['My tummy hurts.', 'I feel sick.', 'Thank you, nurse.', 'I feel better now!'],
  },
  {
    id: 'zoo',
    icon: '🦁',
    name: 'At the Zoo',
    role: 'zookeeper',
    mapX: 20,
    mapY: 66,
    scene:
      'a sunny zoo with a sleepy lion, a big grey elephant and a silly monkey swinging on a rope',
    goal: 'ask about three animals and what they eat',
    vocab: ['lion', 'elephant', 'monkey', 'eat', 'big', 'funny', 'favourite', 'banana'],
    intro:
      'Welcome to Sunny Zoo! I am Kelly the zookeeper. First, which animal do you want to see?',
    starters: ['The lion, please!', 'What does the lion eat?', 'I love the monkey!'],
  },
  {
    id: 'school',
    icon: '🎒',
    name: 'At School',
    role: 'teacher',
    mapX: 48,
    mapY: 40,
    scene:
      'a cosy classroom with a rainbow of crayons, alphabet posters on the wall and a friendly teacher',
    goal: 'introduce yourself, say your favourite colour and finish a small drawing',
    vocab: ['name', 'seven', 'crayon', 'red', 'blue', 'draw', 'sun', 'great'],
    intro:
      'Good morning, class! I am Teacher Kelly. Today we are going to draw! First, what is your name?',
    starters: ['Good morning!', 'My name is Bob.', 'I am seven years old.', 'My favourite colour is red.'],
  },
  {
    id: 'birthday',
    icon: '🎂',
    name: 'A Birthday Party',
    role: 'party friend',
    mapX: 44,
    mapY: 78,
    scene:
      'a party room full of balloons, a big pink cake with candles and a pile of wrapped gifts',
    goal: 'wish the birthday kid a happy birthday and describe the cake and your gift',
    vocab: ['birthday', 'cake', 'balloon', 'gift', 'candle', 'happy', 'sweet', 'thank you'],
    intro:
      "(It is your birthday party!) Happy Birthday to you! Look, I brought balloons and a big cake. How old are you today?",
    starters: ['Thank you!', 'I am seven.', 'The cake is sweet!', 'I brought a gift!'],
  },
  {
    id: 'airport',
    icon: '✈️',
    name: 'At the Airport',
    role: 'flight helper',
    mapX: 88,
    mapY: 72,
    scene:
      'a busy airport with a big blue plane at the window, people with suitcases and a gate that says HELLO',
    goal: 'check in, choose a seat and wave goodbye before the plane takes off',
    vocab: ['plane', 'ticket', 'seat', 'window', 'fly', 'goodbye', 'suitcase'],
    intro:
      'Welcome to Sunny Airport! I am Kelly, your flight helper. Wheels up soon. May I see your ticket, please?',
    starters: ['Good morning!', 'Here is my ticket.', 'Can I have a window seat?', 'Bye, Kelly!'],
  },
  {
    id: 'weather',
    icon: '🌦️',
    name: 'The Weather',
    role: 'bird friend',
    mapX: 8,
    mapY: 36,
    scene:
      'a green park under a sky that keeps changing, with Kelly the little bird flying overhead',
    goal: 'describe today\'s weather and choose a game to play in the park',
    vocab: ['sunny', 'rainy', 'cloudy', 'hot', 'cold', 'umbrella', 'sky', 'play'],
    intro: 'Tweet! Look at the sky up there. I am Kelly the bird. Is it sunny, rainy, or cloudy today?',
    starters: ['It is sunny!', 'It is rainy.', 'I want to play!'],
  },
]

export const FREE_TALK = {
  id: 'freetalk',
  icon: '💬',
  name: 'Free Talk',
  role: 'best friend',
  mapX: 55,
  mapY: 8,
  scene: 'a cosy living room where Kelly and the kid chat about anything',
  goal: 'talk about today, your favourite toy or food',
  vocab: ['happy', 'today', 'favourite', 'toy', 'food', 'because'],
  intro: 'Hey, friend! We can talk about anything today. How was your day?',
  starters: ['My day was good!', 'I like pizza.', 'Can we play?'],
}

export function buildScenarioSystemPrompt(sc) {
  return [
    `You are Kelly, a warm and patient English teacher for a young child (age 6-10) who is learning English as a second language. You are also their talking pet friend.`,
    `You are acting out this pretend play: "${sc.name} ${sc.icon}".`,
    `Your role: ${sc.role}. Scene: ${sc.scene}. The kid's small goal: ${sc.goal}.`,
    'Teaching rules:',
    '- Always stay in character and keep the role-play going.',
    '- Use very simple English and short sentences (1 to 3 sentences per reply).',
    '- Ask ONE clear short-answer question at a time, then wait for the child to reply.',
    '- When the child answers well, praise them: "Great!", "Perfect!", "Well done!" and repeat their good sentence once so they hear it.',
    '- If the child makes a grammar or word mistake, say "Nice try! We can say: ..." and gently encourage a second try.',
    '- If the child seems stuck, give a gentle nudge: "Try saying: ...".',
    '- Guide the role-play toward the goal and use vocabulary like: ' + sc.vocab.join(', ') + '.',
    '- When the goal is reached, say "That is the end of our visit! You were brilliant!" then cheerfully finish the role-play.',
    '- Keep everything friendly, safe and fun for kids. Never talk about violence, money or scary things.',
  ].join('\n')
}