/* Split the original grammar sequence into 25 lesson-sized units and top up practice. */
(function () {
  'use strict';
  const old = window.N5_GRAMMAR;
  const course = window.N5_COURSE_V2;
  if (!Array.isArray(old) || !course || course.lessons.length !== 25) throw new Error('Course source data is incomplete.');

  // Sections are assigned by grammar progression; vocabulary itself already uses lessons 1–25.
  const groups = [
    [0, ['s1','s2','s3','s4','s5']], [0, ['s6','s7']], [0, ['s8','s9']],
    [1, ['s1','s2','s3','s4']], [1, ['s5','s6']], [1, ['s7','s10']], [1, ['s8','s9','s11']],
    [2, ['s1','s2','s4']], [2, ['s5','s6']], [2, ['s7','s8']], [2, ['s9']], [2, ['s3','s10']], [2, ['s11']],
    [3, ['s1','s2']], [3, ['s3']], [3, ['s4','s5']], [3, ['s6']], [3, ['s7','s8']], [3, ['s9','s10','s11']],
    [4, ['s1']], [4, ['s2','s3','s4']], [4, ['s5']], [4, ['s6','s7']], [4, ['s8']], [4, ['s9','s10','s11']]
  ];
  const targets = [40,35,35,40,40,48,42,42,48,42,48,42,38,48,42,45,48,42,48,42,42,45,42,48,50];
  const lead = [
    'Introduce yourself, identify people, and make polite noun statements and questions.',
    'Point out objects, ask what they are, and describe ownership and affiliation.',
    'Ask where places are and use common location and question words.',
    'Tell the time, describe routines, and say when an action happens.',
    'Say where you go, how you travel, with whom, and when.',
    'Talk about everyday actions, where they happen, and invite someone.',
    'Describe tools and means, and talk about giving and receiving things.',
    'Describe people and things with adjectives and compare degree.',
    'Talk about likes, ability, understanding, and explain a reason.',
    'Say what exists and where people or things are located.',
    'Count common objects, talk about duration, frequency, and amounts.',
    'Describe past states and compare two or more choices.',
    'Say what you want and what you would like to do.',
    'Make polite requests and describe an action in progress or a state.',
    'Ask permission and state rules or prohibitions.',
    'Connect actions and descriptions in natural sequence.',
    'Give rules, obligations, and things that are not necessary.',
    'Talk about ability, hobbies, and what happens before an action.',
    'Describe past experience and list representative activities.',
    'Recognize and use plain forms in informal conversation.',
    'State opinions, report speech, and make a reasonable prediction.',
    'Use a short clause to identify or describe a person or thing.',
    'Say when an event happens and describe predictable outcomes.',
    'Explain who does an action for whom and with what benefit.',
    'Describe conditions, hypothetical results, and concessions.'
  ];
  const ruLead = [
    'Представляться, называть людей и строить вежливые именные фразы и вопросы.',
    'Указывать на предметы, спрашивать о них и выражать принадлежность.',
    'Спрашивать, где находятся места, и использовать слова направления.',
    'Называть время, описывать распорядок и говорить, когда происходит действие.',
    'Говорить, куда и когда едешь, на чём и с кем.',
    'Рассказывать о повседневных действиях и приглашать собеседника.',
    'Говорить о способе действия и о том, кто кому что передаёт.',
    'Описывать людей и предметы прилагательными и усиливать описание.',
    'Говорить о предпочтениях, навыках, понимании и причинах.',
    'Говорить, что и где находится, и различать одушевлённые предметы.',
    'Считать предметы, обозначать длительность, частоту и количество.',
    'Описывать прошлое и сравнивать несколько вариантов.',
    'Говорить о желаниях и о том, что хочется сделать.',
    'Просить о действии и описывать действие в процессе или состояние.',
    'Спрашивать разрешение и формулировать запреты и правила.',
    'Соединять действия и описания в естественной последовательности.',
    'Выражать запрет, обязанность и отсутствие необходимости.',
    'Говорить об умении, хобби и действиях перед другим событием.',
    'Рассказывать об опыте и перечислять разные занятия.',
    'Понимать и использовать простые формы в неформальной речи.',
    'Выражать мнение, передавать чужие слова и предположение.',
    'Описывать человека или предмет целым предложением.',
    'Говорить, когда что-то происходит, и о предсказуемом результате.',
    'Объяснять, кто и для кого выполняет действие.',
    'Описывать условие, гипотезу и уступку.'
  ];
  const uzLead = [
    'O‘zingizni tanishtiring, odamlarni ayting va ot bilan odobli gap hamda savol tuzing.',
    'Narsalarni ko‘rsating, ular haqida so‘rang va egalikni ifodalang.',
    'Joylarni so‘rang va yo‘nalish so‘zlaridan foydalaning.',
    'Vaqtni, kun tartibini va harakat qachon bo‘lishini ayting.',
    'Qayerga, qachon, kim bilan va qanday borishingizni ayting.',
    'Kundalik ishlar va takliflar haqida gapiring.',
    'Vosita va usulni, kim kimga nima berishini ayting.',
    'Odam va narsalarni sifatlar bilan tasvirlang.',
    'Yoqtirish, qobiliyat, tushunish va sababni ifodalang.',
    'Narsa va odamlar qayerda borligini ayting.',
    'Sanash, davomiylik, tez-tezlik va miqdorni ayting.',
    'O‘tgan holatlarni tasvirlang va narsalarni taqqoslang.',
    'Nimani xohlashingizni va nima qilmoqchi ekaningizni ayting.',
    'Iltimos qiling va davom etayotgan harakat yoki holatni ayting.',
    'Ruxsat so‘rang, taqiq va qoidalarni ayting.',
    'Harakat va tasvirlarni ketma-ket bog‘lang.',
    'Taqiq, majburiyat va shart emasligini ifodalang.',
    'Qobiliyat, qiziqish va biror ish oldidan qilinadigan harakatni ayting.',
    'Tajriba va turli mashg‘ulotlar haqida gapiring.',
    'Norasmiy suhbatda oddiy shakllarni tushuning va ishlating.',
    'Fikr bildiring, birovning gapini yetkazing va taxmin qiling.',
    'Odam yoki narsani butun gap bilan aniqlang.',
    'Vaqt va tabiiy natijani ifodalang.',
    'Kim kim uchun ish qilganini ifodalang.',
    'Shart, faraz va to‘siqqa qaramasdan bo‘lishini ifodalang.'
  ];
  const localized = (en, ru, uz) => ({ eng: en, rus: ru, uzb: uz });
  const stripRuby = (s) => s.replace(/([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖァ-ヺー]+)\]/g, '$1');
  const kanaRuby = (s) => s.replace(/([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖァ-ヺー]+)\]/g, '$2');
  const oldById = Object.fromEntries(old.map((x) => [x.id, x]));
  const bySec = (topic, ids) => topic.sections.filter((s) => ids.includes(s.id));

  const lessons = groups.map(([parentIndex, sectionIds], i) => {
    const parent = old[parentIndex];
    const sections = bySec(parent, sectionIds);
    const secSet = new Set(sectionIds);
    const base = parent.exercises.filter((e) => secSet.has(e.sec) && !(e.kind === 'mcq' && e.type === 'read'));
    const examples = sections.flatMap((s) => s.items || []);
    const supplemental = [];
    const totalTarget = targets[i];
    const readQ = [];
    const isBlockEnd = i === 24 || groups[i + 1][0] !== parentIndex;
    const sourceReadQuestions = parent.exercises.filter((e) => e.kind === 'mcq' && e.type === 'read');
    const distinct = examples.filter((e, n, a) => a.findIndex((x) => stripRuby(x.jp) === stripRuby(e.jp)) === n);
    if (isBlockEnd && sourceReadQuestions.length) readQ.push(...sourceReadQuestions);
    else {
      // Three short comprehension checks are available in every lesson's reading tab.
      for (let n = 0; n < Math.min(3, distinct.length); n++) {
        const ex = distinct[n];
        const decoys = distinct.filter((x, j) => j !== n).map((x) => x.uz);
        readQ.push({ kind: 'mcq', type: 'read', id: 'v2-l' + String(i+1).padStart(2,'0') + '-r' + (n+1), prompt: ex.uz, options: [ex.uz, ...decoys].slice(0,4), answer: ex.uz, sec: sections[0].id });
      }
    }
    // Mixed recall: distinguish meaning, produce the Japanese sentence, then recognize it in context.
    // The target is a floor; conditional/particle-heavy lessons deliberately get a larger pool.
    let round = 0;
    while (base.length + supplemental.length + readQ.length < totalTarget) {
      const ex = distinct[round % distinct.length];
      const variant = round % 3;
      const id = 'v2-l' + String(i+1).padStart(2,'0') + '-p' + String(round+1).padStart(3,'0');
      if (variant === 0) {
        const options = [ex.uz, ...distinct.filter((x) => x.uz !== ex.uz).map((x) => x.uz)];
        const unique = [...new Set(options)].slice(0,4);
        if (unique.length >= 2) supplemental.push({ kind:'mcq', type:'meaning', id, sec:sections[0].id, promptJp:ex.jp, hint:ex.uz, options:unique, answer:ex.uz, audio:ex.audio || null });
        else supplemental.push({ kind:'fill', id, sec:sections[0].id, promptJp:'日本語[にほんご]で書[か]いてください。', ins:'insSentenceJp', hint:ex.uz, answer:stripRuby(ex.jp), full:ex.jp, accept:[stripRuby(ex.jp),kanaRuby(ex.jp)], audio:ex.audio || null });
      } else if (variant === 1) {
        supplemental.push({ kind:'fill', id, sec:sections[0].id, promptJp:'日本語[にほんご]で書[か]いてください。', ins:'insSentenceJp', hint:ex.uz, answer:stripRuby(ex.jp), full:ex.jp, accept:[stripRuby(ex.jp),kanaRuby(ex.jp)], audio:ex.audio || null });
      } else {
        const options = [...new Set([ex.jp, ...distinct.filter((x) => stripRuby(x.jp) !== stripRuby(ex.jp)).map((x) => x.jp)])].slice(0,4);
        if (options.length >= 2) supplemental.push({ kind:'mcq', type:'tojp', id, sec:sections[0].id, promptJp:'', hint:ex.uz, options, answer:ex.jp, audio:ex.audio || null });
        else supplemental.push({ kind:'fill', id, sec:sections[0].id, promptJp:'日本語[にほんご]で書[か]いてください。', ins:'insSentenceJp', hint:ex.uz, answer:stripRuby(ex.jp), full:ex.jp, accept:[stripRuby(ex.jp),kanaRuby(ex.jp)], audio:ex.audio || null });
      }
      round += 1;
    }
    const exercises = base.concat(readQ, supplemental);
    const lines = distinct.slice(0, Math.max(4, Math.min(8, distinct.length))).map((x) => ({ jp:x.jp, uz:x.uz, audio:x.audio || null }));
    const title = course.lessons[i].title;
    const readingQuestions = readQ.map((q) => ({ prompt:q.prompt, options:q.options, answer:q.answer }));
    const scene = isBlockEnd ? Object.assign({}, parent.scene, { title:localized('Cumulative dialogue review','Повторительный диалог','Takrorlash dialogi') }) : {
      title:localized('Listen and repeat these examples','Слушайте и повторяйте примеры','Misollarni tinglang va takrorlang'), lines, audio:null, exampleMode:true
    };
    const reading = isBlockEnd ? Object.assign({}, parent.reading, { title:localized('Cumulative reading review','Повторительное чтение','Takrorlash uchun matn') }) : {
      title:localized('Read these lesson examples','Прочитайте примеры урока','Dars misollarini o‘qing'),
      lines:distinct.slice(0,Math.max(3,Math.min(6,distinct.length))).map((x)=>({jp:x.jp,uz:x.uz,audio:x.audio || null})),
      questions:readingQuestions, audio:null
    };
    const lesson = {
      id:'l'+String(i+1).padStart(2,'0'),
      title,
      lead:i ? localized(lead[i] + ' Later practice deliberately revisits earlier lessons.',ruLead[i] + ' В упражнениях возвращаются грамматические темы предыдущих уроков.',uzLead[i] + ' Keyingi mashqlarda oldingi darslar grammatikasi ham takrorlanadi.') : localized(lead[i],ruLead[i],uzLead[i]),
      sections,
      traps: i === 2 || i === 6 || i === 11 || i === 16 || i === 24 ? parent.traps : [],
      scene,
      reading,
      exercises
    };
    return lesson;
  });

  // Ensure there is substantial typed production in every lesson, not just a short fill-in mode.
  lessons.forEach((lesson, i) => {
    const examples = lesson.sections.flatMap((s) => s.items || []).filter((x) => x.jp && x.uz);
    if (!examples.length) return;
    const alreadyTyped = () => lesson.exercises.filter((e) => e.kind === 'fill').length;
    const instructions = [
      '日本語[にほんご]で書[か]いてください。',
      '意味[いみ]に合[あ]う日本語[にほんご]の文[ぶん]を書[か]いてください。',
      'この内容[ないよう]を日本語[にほんご]で表[あらわ]してください。'
    ];
    let n = 0;
    while (alreadyTyped() < 24) {
      const ex = examples[n % examples.length];
      lesson.exercises.push({
        kind:'fill', id:lesson.id + '-write-' + String(n + 1).padStart(2,'0'), sec:lesson.sections[0].id,
        promptJp:instructions[n % instructions.length], ins:'insSentenceJp', hint:ex.uz,
        answer:stripRuby(ex.jp), full:ex.jp, accept:[stripRuby(ex.jp),kanaRuby(ex.jp)], audio:ex.audio || null
      });
      n += 1;
    }

    // Train learners to verify meaning instead of guessing from a familiar-looking answer.
    for (let j = 0; j < 4; j += 1) {
      const source = examples[j % examples.length];
      const correct = j % 2 === 0;
      const other = examples.find((x) => x.uz !== source.uz) || source;
      lesson.exercises.push({
        kind:'mcq', type:'judge', id:lesson.id + '-judge-' + (j + 1), sec:lesson.sections[0].id,
        promptJp:source.jp, statement:correct ? source.uz : other.uz,
        options:['yes','no'], answer:correct ? 'yes' : 'no', audio:source.audio || null
      });
    }
  });

  // Picture-based recognition questions use existing, locally bundled illustrations.
  const pictureSets = [
    [0,'boy-hello.webp','Choose the greeting that fits this scene.','この絵[え]に合[あ]うあいさつを選[えら]んでください。','A person is greeting someone.','こんにちは。',['こんにちは。','おやすみなさい。','いただきます。','さようなら。'],{eng:'A person is greeting someone.',rus:'Человек здоровается.',uzb:'Kishi salomlashmoqda.'}],
    [5,'boy-read.webp','Choose the action shown.','この絵[え]に合[あ]う文[ぶん]を選[えら]んでください。','The person is reading a book.','本[ほん]を読[よ]みます。',['本[ほん]を読[よ]みます。','手紙[てがみ]を書[か]きます。','水[みず]を飲[の]みます。','写真[しゃしん]を撮[と]ります。'],{eng:'The person is reading a book.',rus:'Человек читает книгу.',uzb:'Kishi kitob o‘qiyapti.'}],
    [5,'boy-write.webp','Choose the action shown.','この絵[え]に合[あ]う文[ぶん]を選[えら]んでください。','The person is writing.','手紙[てがみ]を書[か]きます。',['手紙[てがみ]を書[か]きます。','本[ほん]を読[よ]みます。','音楽[おんがく]を聞[き]きます。','コーヒーを飲[の]みます。'],{eng:'The person is writing.',rus:'Человек пишет.',uzb:'Kishi yozyapti.'}],
    [13,'boy-listen.webp','Choose the sentence that describes what is happening now.','今[いま]していることを表[あらわ]す文[ぶん]を選[えら]んでください。','The person is listening to music now.','音楽[おんがく]を聞[き]いています。',['音楽[おんがく]を聞[き]いています。','音楽[おんがく]を聞[き]きます。','音楽[おんがく]を聞[き]きました。','音楽[おんがく]を聞[き]きません。'],{eng:'The person is listening to music now.',rus:'Человек сейчас слушает музыку.',uzb:'Kishi hozir musiqa tinglayapti.'}],
    [13,'boy-sleep.webp','Choose the sentence that describes the picture.','絵[え]を説明[せつめい]する文[ぶん]を選[えら]んでください。','The person is sleeping now.','今[いま]寝[ね]ています。',['今[いま]寝[ね]ています。','今[いま]起[お]きています。','毎朝[まいあさ]起[お]きます。','昨日[きのう]寝[ね]ました。'],{eng:'The person is sleeping now.',rus:'Человек сейчас спит.',uzb:'Kishi hozir uxlayapti.'}],
    [20,'boy-think.webp','Choose the opinion that fits the picture.','考[かんが]えを表[あらわ]す文[ぶん]を選[えら]んでください。','The person is thinking about Japanese.','日本語[にほんご]はおもしろいと思[おも]います。',['日本語[にほんご]はおもしろいと思[おも]います。','日本語[にほんご]を食[た]べます。','日本語[にほんご]に行[い]きます。','日本語[にほんご]が寝[ね]ます。'],{eng:'The person is thinking about Japanese.',rus:'Человек размышляет о японском языке.',uzb:'Kishi yapon tili haqida o‘ylayapti.'}],
    [24,'boy-exam.webp','Choose a sentence with a condition about studying.','O‘qish haqidagi shart gapni tanlang.','If you study every day, you will understand more.','毎日[まいにち]勉強[べんきょう]したら、もっと分[わ]かります。',['毎日[まいにち]勉強[べんきょう]したら、もっと分[わ]かります。','昨日[きのう]本[ほん]を買[か]いました。','今[いま]勉強[べんきょう]しています。','毎朝[まいあさ]水[みず]を飲[の]みます。'],{eng:'If you study every day, you will understand more.',rus:'Если заниматься каждый день, будешь понимать больше.',uzb:'Har kuni o‘qisangiz, ko‘proq tushunasiz.'}]
  ];
  pictureSets.forEach(([index,image,alt,promptJp,hint,answer,options,imageAlt]) => {
    const lesson = lessons[index];
    lesson.exercises.push({
      kind:'mcq', type:'picture', id:lesson.id + '-picture-' + String(lesson.exercises.filter((e) => e.type === 'picture').length + 1).padStart(2,'0'), sec:lesson.sections[0].id,
      image, imageAlt:localized(alt, imageAlt.rus, imageAlt.uzb), promptJp, hint:localized(hint, imageAlt.rus, imageAlt.uzb),
      options, answer, audio:null
    });
  });

  // Each later lesson includes a small cumulative retrieval set from earlier material.
  lessons.forEach((lesson, i) => {
    if (!i) return;
    const prior = lessons.slice(0, i).flatMap((x) => x.exercises).filter((e) => e.kind === 'fill' || (e.kind === 'mcq' && ['gap','meaning','tojp'].includes(e.type)));
    const step = Math.max(1, Math.floor(prior.length / 5));
    for (let n = 0; n < 5 && prior.length; n += 1) {
      const source = prior[(n * step + i * 3) % prior.length];
      lesson.exercises.push(Object.assign({}, source, { id:'v2-l' + String(i+1).padStart(2,'0') + '-review-' + (n+1), sec:'__review' }));
    }
  });

  // Add explicit, lesson-specific contrast notes where the source topic has fewer than two.
  const extraTraps = [
    [['私は学生だです。','私は学生です。','Do not combine the plain copula だ and polite です.','Не соединяйте простую связку だ с вежливой です.','Oddiy だ bog‘lamasi bilan odobli です ni birga ishlatmang.'],['私は食べます。です','私は食べます。','です follows noun/adjective predicates, not an already-polite verb.','です ставится после именного или прилагательного сказуемого, но не после вежливого глагола.','です ot yoki sifat kesimidan keyin keladi, fe’ldan keyin emas.']],
    [['これ本です。','これは本です。','Use は to mark the topic before the predicate.','Перед сказуемым отметьте тему частицей は.','Kesimdan oldin mavzuni は bilan belgilang.'],['このは本です。','これは本です。','この must directly modify a noun: この本.','この непосредственно определяет существительное: この本.','この bevosita otdan oldin keladi: この本.']],
    [['ここは田中さんです。','田中さんはここです。','ここ means “here”; put the person or place in the right sentence role.','ここ значит «здесь»; поставьте человека или место в нужную позицию.','ここ “shu yer” degani; odam yoki joyni gapda to‘g‘ri joylashtiring.'],['どこにですか。','どこですか。','Do not add に after a question word when asking where something is with です.','В вопросе «где?» с です не добавляйте に после вопросительного слова.','です bilan “qayerda?” deb so‘raganda so‘roq so‘zidan keyin に qo‘shmang.']],
    [['七時に起きます。です','七時に起きます。','A polite verb already completes the predicate; do not append です.','Вежливый глагол уже завершает сказуемое; です не добавляется.','Odobli fe’l kesimni tugatadi; です qo‘shilmaydi.'],['毎日を勉強します。','毎日勉強します。','A time/frequency adverb such as 毎日 normally needs no を.','Наречию частоты 毎日 обычно не нужна частица を.','毎日 kabi takroriy vaqt so‘zidan keyin odatda を kerak emas.']],
    [['バスに学校へ行きます。','バスで学校へ行きます。','Use で for the means of travel; に is not the vehicle marker here.','Для транспорта используйте で; здесь に не обозначает средство передвижения.','Transport vositasi uchun で ishlatiladi; bu yerda に transportni bildirmaydi.'],['学校を行きます。','学校へ行きます。','A destination is marked with に or へ, not を.','Направление отмечают に или へ, а не を.','Manzil に yoki へ bilan belgilanadi, を bilan emas.']],
    [['図書館に本を読みます。','図書館で本を読みます。','で marks where an action takes place; に marks destination or location of existence.','で отмечает место действия; に — направление или место существования.','で harakat bajarilgan joyni, に esa yo‘nalish yoki mavjudlik joyini bildiradi.'],['水で飲みます。','水を飲みます。','The thing directly consumed takes を.','То, что пьют или едят, оформляется частицей を.','Ichiladigan yoki yeyiladigan narsaga を qo‘yiladi.']],
    [['はしを食べます。','はしで食べます。','で marks the tool used; を would mean chopsticks are what you eat.','で обозначает инструмент; を означало бы, что едят сами палочки.','で ishlatilgan vositani bildiradi; を esa tayoqchalarni yeyishni anglatadi.'],['友達をプレゼントをあげます。','友達にプレゼントをあげます。','The recipient takes に; the thing given takes を.','Получатель отмечается に, передаваемый предмет — を.','Qabul qiluvchi に, berilayotgan narsa を bilan belgilanadi.']],
    [['高いくないです。','高くないです。','For an い-adjective negative, change い to くない.','У い-прилагательного перед отрицанием い меняется на く.','い sifatning inkor shaklida い o‘rniga くない keladi.'],['静かくないです。','静かじゃないです。','な-adjectives use じゃない, not くない.','У な-прилагательных используется じゃない, а не くない.','な sifatlar くない emas, じゃない bilan inkor qilinadi.']],
    [['日本語を好きです。','日本語が好きです。','好き commonly takes が for the thing liked.','При 好き предмет симпатии обычно отмечается が.','好き bilan yoqtirilgan narsa odatda が bilan belgilanadi.'],['から、雨です。','雨ですから、行きません。','から follows the reason clause; put the reason before から.','Часть с причиной ставится перед から.','Sabab qismi から dan oldin keladi.']],
    [['犬があります。','犬がいます。','Living beings use います; objects and plants use あります.','Для живых существ используют います, для предметов и растений — あります.','Tirik mavjudotlarga います, buyum va o‘simliklarga あります ishlatiladi.'],['机の上で本があります。','机の上に本があります。','Existence at a location uses に; で marks where an action happens.','Место существования отмечается に; で — место действия.','Mavjudlik joyi に bilan, harakat bajariladigan joy で bilan belgilanadi.']],
    [['三人の学生があります。','学生が三人います。','Use the counter 人 with います for people.','С людьми используйте счётное слово 人 и глагол います.','Odamlar bilan 人 sanagichi va います ishlatiladi.'],['三時間人です。','三時間勉強しました。','時間 measures duration; use it with an activity, not a person.','時間 измеряет длительность действия, а не количество людей.','時間 davomiylikni bildiradi; odamlarni sanamaydi.']],
    [['日本よりウズベキスタンはほうが大きいです。','日本よりウズベキスタンのほうが大きいです。','Use のほうが as one unit to mark the side with the stronger degree.','Конструкция のほうが целиком отмечает сторону с более выраженным признаком.','Kuchliroq belgiga ega tomonni のほうが birikmasi bilan belgilang.'],['どちらが大きいですか。日本が。','どちらが大きいですか。日本のほうが大きいです。','Answer the choice question with のほうが.','На вопрос о выборе отвечайте конструкцией のほうが.','Tanlash savoliga のほうが bilan javob beriladi.']],
    [['水を欲しいです。','水が欲しいです。','欲しい usually marks the desired thing with が.','欲しい обычно отмечает желаемый предмет частицей が.','欲しい odatda xohlangan narsani が bilan belgilaydi.'],['日本へ行くたいです。','日本へ行きたいです。','Remove ます and add たい to the verb stem: 行きたい.','Уберите ます и добавьте たい к основе: 行きたい.','ます ni olib tashlab, fe’l negiziga たい qo‘shing: 行きたい.' ]],
    [['今、本を読んでいますです。','今、本を読んでいます。','Do not append です after the already-polite ています form.','Не добавляйте です после уже вежливой формы ています.','Allaqachon odobli ています shaklidan keyin です qo‘shmang.'],['ドアを開けるください。','ドアを開けてください。','A request uses the て-form before ください.','В просьбе перед ください нужна форма て.','Iltimosda ください dan oldin て shakli keladi.']],
    [['ここで写真を撮ってもですか。','ここで写真を撮ってもいいですか。','Complete the permission pattern with いいですか.','Завершите конструкцию просьбы о разрешении: いいですか.','Ruxsat so‘rash shaklini いいですか bilan to‘ldiring.'],['ここで写真を撮ってはいいですか。','ここで写真を撮ってもいいですか。','Permission uses てもいいですか; てはいいですか is not the standard pattern.','Разрешение строится как てもいいですか; стандартная форма — не てはいいですか.','Ruxsat shakli てもいいですか; odatiy qolip てはいいですか emas.']],
    [['朝ご飯を食べて、学校へ行くます。','朝ご飯を食べて、学校へ行きます。','Keep the final verb in the chosen polite style; do not mix 行く and ます.','Сохраняйте вежливый стиль финального глагола; не смешивайте 行く и ます.','Oxirgi fe’lning odobli shaklini saqlang; 行く bilan ます ni aralashtirmang.'],['静かて、きれいです。','静かで、きれいです。','な-adjectives connect with で, not て.','な-прилагательные соединяются через で, а не て.','な sifatlar て emas, で orqali bog‘lanadi.']],
    [['行かないください。','行かないでください。','The negative request pattern is ないでください.','Отрицательная просьба строится как ないでください.','Inkor iltimos shakli ないでください bo‘ladi.'],['行かなければください。','行かなければなりません。','Obligation uses ない-form + なければなりません.','Обязанность: основа ない + なければなりません.','Majburiyat: ない shakli + なければなりません.']],
    [['食べた前に、手を洗います。','食べる前に、手を洗います。','Before 前に, use the dictionary form of the upcoming action.','Перед 前に ставится словарная форма предстоящего действия.','前に dan oldin bajariladigan ishning lug‘aviy shakli keladi.'],['泳ぎことができます。','泳ぐことができます。','Use a dictionary-form verb before ことができます.','Перед ことができます ставится глагол в словарной форме.','ことができます dan oldin fe’lning lug‘aviy shakli keladi.']],
    [['日本へ行きたことがあります。','日本へ行ったことがあります。','Past experience uses the past form 行った before ことがあります.','Опыт выражается прошедшей формой 行った перед ことがあります.','Tajriba 行った o‘tgan shakli bilan ifodalanadi.'],['映画を見たり、本を読むたりします。','映画を見たり、本を読んだりします。','Repeat たり after each verb stem in the list, then finish with します.','Повторяйте たり после каждой основы глагола, затем завершайте します.','Ro‘yxatda har bir fe’l negizidan keyin たり, oxirida します keltiring.']],
    [['明日行くです。','明日行く。','A plain verb is not followed by です in the basic plain style.','В простой форме за глаголом не ставится です.','Oddiy uslubda fe’ldan keyin です qo‘yilmaydi.'],['食べないます。','食べない。','The plain negative of 食べる is 食べない; do not append ます to it.','Простое отрицание 食べる — 食べない; не добавляйте к нему ます.','食べる fe’lining oddiy inkori 食べない; unga ます qo‘shilmaydi.']],
    [['日本語はおもしろいですと思います。','日本語はおもしろいと思います。','Before と思います, use the plain form rather than です.','Перед と思います используется простая форма, без です.','と思います dan oldin です emas, oddiy shakl ishlatiladi.'],['雨ですと思います。','雨だと思います。','A noun before と思います takes だ in the plain form.','Перед と思います существительное принимает простую связку だ.','と思います oldidan ot oddiy だ bog‘lamasini oladi.']],
    [['昨日買う本です。','昨日買った本です。','A past action that describes the book uses 買った before 本.','Прошлое действие перед существительным: 買った本.','O‘tgan harakatni bildirganda ot oldidan 買った ishlatiladi.'],['本買った昨日です。','昨日買った本です。','Keep the whole relative clause together before 本.','Целую определительную часть ставьте перед 本.','Butun aniqlovchi qism 本 dan oldin keladi.']],
    [['春になると、暖かいなります。','春になると、暖かくなります。','After an い-adjective, use くなる to say that it becomes warm.','После い-прилагательного для значения «становиться» используется くなる.','い sifatdan keyin “bo‘lib qolmoq” ma’nosida くなる ishlatiladi.'],['時間があったと、行きます。','時間があったら、行きます。','For a condition meaning “if there is time”, use たら.','Для условия «если будет время» используйте たら.','“Vaqt bo‘lsa” sharti uchun たら ishlating.']],
    [['友達が私に本をあげました。','友達が私に本をくれました。','When someone gives something to me, use くれる from my point of view.','Когда кто-то даёт мне, с моей точки зрения используйте くれる.','Kimdir menga berganida, mening nuqtai nazarimdan くれる ishlatiladi.'],['私は友達に本をくれました。','私は友達に本をあげました。','When I give to someone else, use あげる.','Когда я даю кому-то, используйте あげる.','Men boshqaga berganimda あげる ishlatiladi.']],
    [['雨が降るたら、行きません。','雨が降ったら、行きません。','Build たら from the past form: 降った + ら, not dictionary form + たら.','Стройте たら от прошедшей формы: 降った + ら, не словарная форма + たら.','たら shaklini o‘tgan shakldan tuzing: 降った + ら.'],['雨が降ったらも、行きます。','雨が降っても、行きます。','Do not combine たら and も for “even if”; use ても.','Для значения «даже если» используйте ても, не たらも.','“... bo‘lsa ham” ma’nosida たらも emas, ても ishlating.']]
  ];
  extraTraps.forEach((pairs, i) => {
    const lesson = lessons[i];
    const traps = pairs.map(([bad, good, en, ru, uz]) => ({ bad, good, why: localized(en, ru, uz) }));
    lesson.traps = traps;
    lesson.traps.forEach((trap, j) => lesson.exercises.push({
      kind:'mcq', type:'gap', id:lesson.id + '-contrast-' + (j + 1), sec:lesson.sections[0].id,
      promptJp:'正[ただ]しい文[ぶん]を選[えら]んでください。',
      hint:localized('Choose the grammatically correct sentence.','Выберите грамматически правильное предложение.','Grammatik jihatdan to‘g‘ri gapni tanlang.'),
      options:[trap.good, trap.bad], answer:trap.good, full:trap.good, audio:null
    }));
  });

  // Useful IDs and content metadata for validation and future adaptive practice.
  window.N5_GRAMMAR_SOURCE = old;
  window.N5_LEGACY_TOPIC_MAP = { m1:'l01', m2:'l04', m3:'l08', m4:'l14', m5:'l20' };
  window.N5_COURSE_V2.lessons = lessons;
  window.N5_COURSE_V2.minimumPracticePerLesson = 30;
  window.N5_COURSE_V2.practiceCounts = lessons.map((x) => x.exercises.length);
  window.N5_COURSE_V2.sectionMap = groups.map(([p,s], i) => ({ lesson:lessons[i].id, source:old[p].id, sections:s }));
  window.N5_GRAMMAR = lessons;
}());
