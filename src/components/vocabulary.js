const words = [
    { en: 'To delay', ru: 'задерживать (рейс)' },
    { en: 'In advance', ru: 'заранее, заблаговременно' },
    { en: 'Reasonable', ru: 'разумный, приемлемый' },
    { en: 'Anxiety', ru: 'тревога, беспокойство' }
];

let currentIndex = 0;

let vocabTrainerBtnPrev, vocabTrainerBtnNext, flipCardFront, flipCardBack, flipCard, plug, vocabTrainerCount;

function updateCard() {
    if (words.length === 0) {
        plug.textContent = 'No words for today';
        vocabTrainerCount.textContent = `Daily Card ( ${currentIndex} of ${words.length} )`;

    } else if (words.length > 1) {
        vocabTrainerBtnPrev.classList.remove('disabled');
        vocabTrainerBtnNext.classList.remove('disabled');
        const currentWord = words[currentIndex];
        flipCardFront.textContent = currentWord.en;
        flipCardBack.textContent = currentWord.ru;
        flipCard.classList.remove('is-flipped');
        vocabTrainerCount.textContent = `Daily Card ( ${currentIndex + 1} of ${words.length} )`;
    }
}

// export function initVocabTrainer() {
//     vocabTrainerBtnPrev = document.getElementById('vocabPrev');
//     vocabTrainerBtnNext = document.getElementById('vocabNext');
//     flipCardFront = document.querySelector('.flip-card__front');
//     flipCardBack = document.querySelector('.flip-card__back');
//     flipCard = document.querySelector('.flip-card');
//     plug = flipCardFront.querySelector('span');
//     vocabTrainerCount = document.querySelector('.vocab-trainer__count');
//
//     vocabTrainerBtnNext.addEventListener('click', () => {
//         currentIndex += 1;
//         if (currentIndex === words.length) {
//             currentIndex = 0;
//         }
//         updateCard();
//     });
//
//     vocabTrainerBtnPrev.addEventListener('click', () => {
//         currentIndex -= 1;
//         if (currentIndex < 0) {
//             currentIndex = words.length - 1;
//         }
//         updateCard();
//     });
//
//     flipCard.addEventListener('click', () => {
//         flipCard.classList.toggle('is-flipped');
//     })
//
//     updateCard();
// }
