/* Independent 25-lesson course roadmap following the broad progression of Minna no Nihongo Shokyu I. */
(function () {
  'use strict';
  const titles = [
    ['First introductions', 'Birinchi tanishuv', 'Первое знакомство'],
    ['Things around us', 'Atrofimizdagi narsalar', 'Вещи вокруг нас'],
    ['Places and directions', 'Joylar va yo‘nalishlar', 'Места и направления'],
    ['Time and daily routine', 'Vaqt va kun tartibi', 'Время и распорядок дня'],
    ['Going, coming, returning', 'Borish, kelish, qaytish', 'Идти, приходить, возвращаться'],
    ['Everyday actions and invitations', 'Kundalik ishlar va takliflar', 'Повседневные действия и приглашения'],
    ['Tools and giving', 'Vosita va berish', 'Средства действия и передача вещей'],
    ['Describing people and things', 'Odamlar va narsalarni tasvirlash', 'Описываем людей и предметы'],
    ['Likes, skills and reasons', 'Yoqtirish, qobiliyat va sabab', 'Предпочтения, умения и причины'],
    ['Where things and people are', 'Narsa va odamlarning joylashuvi', 'Где находятся предметы и люди'],
    ['Numbers and amounts', 'Sonlar va miqdor', 'Числа и количество'],
    ['Past descriptions and comparisons', 'O‘tgan zamondagi tasvir va taqqoslash', 'Прошлые состояния и сравнения'],
    ['Wants and plans', 'Istak va rejalar', 'Желания и планы'],
    ['Requests and ongoing actions', 'Iltimos va davom etayotgan ish', 'Просьбы и текущие действия'],
    ['Permission and rules', 'Ruxsat va qoidalar', 'Разрешение и запреты'],
    ['Connecting actions', 'Harakatlarni bog‘lash', 'Связываем действия'],
    ['The ない form: rules and choices', 'ない shakli: qoida va tanlov', 'Форма ない: правила и возможность выбора'],
    ['Ability and before doing something', 'Qobiliyat va biror ish qilishdan oldin', 'Умение и действие перед чем-то'],
    ['Experience and doing various things', 'Tajriba va turli ishlar', 'Опыт и разные занятия'],
    ['Informal speech', 'Norasmiy nutq', 'Неформальная речь'],
    ['Opinions and reported speech', 'Fikr va birovning gapini yetkazish', 'Мнения и передача чужих слов'],
    ['Describing a noun with a sentence', 'Otni gap bilan aniqlash', 'Определяем предмет целым предложением'],
    ['When something happens', 'Biror ish qachon bo‘lishi', 'Когда что-то происходит'],
    ['Doing something for someone', 'Birov uchun ish qilish', 'Действия для другого человека'],
    ['Conditions and “even if”', 'Shart va «… bo‘lsa ham»', 'Условия и «даже если»']
  ];
  window.N5_COURSE_V2 = {
    version: 1,
    inspiration: 'Minna no Nihongo Shokyu I, Second Edition: broad lesson progression only. Independent material; not affiliated with or endorsed by the publisher.',
    policy: { minimumPracticePerLesson: 30, flexibleAboveMinimum: true, cumulativeReview: true },
    lessons: titles.map((title, i) => ({ id: 'l' + String(i + 1).padStart(2, '0'), number: i + 1, title: { eng: title[0], uzb: title[1], rus: title[2] } }))
  };
}());
