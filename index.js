
const TelegramBot = require('node-telegram-bot-api');

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  throw new Error('Не задан TELEGRAM_BOT_TOKEN');
}

const bot = new TelegramBot(token, { polling: true });

const quotes = {
  деньги: [
    'Деньги не главное. Главное — чтобы их было достаточно. — Стейтем',
    'Если деньги не решают проблему, значит, их пока недостаточно.'
  ],
  любовь: [
    'Любовь — это когда она знает твой пароль, но уважает твой сейф.',
    'Сердце должно быть горячим, а голова — холодной. Особенно на первом свидании.'
  ],
  работа: [
    'Работа не волк. Но если не работать, волком станешь ты.',
    'Я не опаздываю. Я появляюсь тогда, когда сюжет готов.'
  ],
  жизнь: [
    'Жизнь коротка. Не трать её на длинные объяснения.',
    'Если жизнь подкинула лимон — сделай лицо, будто так и задумано.'
  ],
  успех: [
    'Успех любит тишину. Поэтому я даже победы отмечаю без лишнего шума.',
    'Пока другие ищут мотивацию, я уже закончил.'
  ],
  машина: [
    'Машина должна заводиться с пол-оборота. Как и характер.',
    'Настоящий мужчина не спорит с навигатором. Он просто выбирает другой маршрут.'
  ]
};

const fallback = [
  'Я бы объяснил, но проще показать на примере.',
  'Слова — это хорошо. Но результат звучит убедительнее.',
  'Спокойствие. Даже кирпич не становится стеной за секунду.'
];

const keyboard = {
  reply_markup: {
    inline_keyboard: [
      [{ text: 'Ещё цитату 🔄', callback_data: 'more' }],
      [{ text: 'Случайная цитата 🎲', callback_data: 'random' }]
    ]
  }
};

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getQuote(text) {
  const word = text.toLowerCase();
  for (const [key, variants] of Object.entries(quotes)) {
    if (word.includes(key)) return randomItem(variants);
  }
  return randomItem(fallback);
}

function sendQuote(chatId, quote) {
  bot.sendMessage(chatId, quote, keyboard);
}

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    'Привет! Я Стейтем Цитатник 😎\n\nНапиши слово, например: деньги, любовь, работа, жизнь, успех или машина.',
    keyboard
  );
});

bot.on('message', (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  sendQuote(msg.chat.id, getQuote(msg.text));
});

bot.on('callback_query', (query) => {
  const chatId = query.message.chat.id;
  const quote = query.data === 'random'
    ? randomItem(Object.values(quotes).flat().concat(fallback))
    : randomItem(Object.values(quotes).flat().concat(fallback));

  bot.answerCallbackQuery(query.id);
  sendQuote(chatId, quote);
});

console.log('Стейтем Цитатник запущен!');
