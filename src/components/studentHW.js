import { initVocabTrainer } from "./vocabulary.js";
import { initAudioTrainer } from "./homework.js";

export function studentHW() {
    setTimeout(() => initVocabTrainer(), 0);
    setTimeout(() => initAudioTrainer(), 0);

    return `
    <section class="dashboard__card homework">
        <h4 class="dashboard__section-title">Current Homework Assignment</h4>
        <div class="homework__container">
            <!-- Задание 1: Аудирование + Тест -->
            <div class="homework__task-block">
                <div class="homework__task-meta">
                    <span class="homework__task-tag">Listening & Grammar</span>
                    <span class="homework__task-status homework__task-status--new">New</span>
                </div>
                <h5 class="homework__task-title">Audio: "My Ideal Vacation"</h5>
                <p class="homework__task-desc">Listen to the speaker talking about their recent road trip and choose the
                    correct answer below.</p>

                <audio class="homework__audio" controls src="audio/b1-travel-story.mp3"></audio>

                <div class="homework__quiz">
                    <p class="homework__question">1. What was the highlight of the speaker's road trip?</p>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="towns"> Exploring historical towns and tasting local food.
                    </label>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="camping"> Camping near a beautiful lake without Wi-Fi.
                    </label>
                    <label class="homework__answer-option">
                        <input type="radio" name="q1" value="spain"> Visiting Spain to practice the language.
                    </label>
                </div>

            </div>
            
            <!--  Задание 2. ТРЕНАЖЕР И АРХИВ СЛОВАРЯ -->
            <div class="dashboard__card vocabulary-section" style="border: 1px solid greenyellow">
            <h4 class="dashboard__section-title">Vocabulary Practice</h4>
            <div class="vocabulary-container">
                <!-- Интерактивная карточка (Тренажер) -->
                <div class="vocab-trainer">
                    <p class="vocab-trainer__subtitle">
                        <span class="vocab-trainer__count"></span>
                    </p>
                    <div class="flip-card">
                        <div class="flip-card__inner">
                            <div class="flip-card__front">
                                <span></span>
                            </div>
                            <div class="flip-card__back">
                                <p></p>
                            </div>
                        </div>
                    </div>
                    <p class="dashboard__hint">💡 Click the card to flip and see translation</p>
                    <div class="vocab-trainer__nav">
                        <button class="vocab-trainer__nav-btn disabled" id="vocabPrev">← Prev</button>
                        <button class="vocab-trainer__nav-btn disabled" id="vocabNext">Next →</button>
                    </div>
            </div>

            <!-- Архив личного словаря ученика -->
                <div class="vocab-archive">
                    <h5 class="vocab-archive__title">Your Dictionary (B1 Words)</h5>
                    <div class="vocab-archive__list">
                        <div class="vocab-archive__item">
                            <strong class="vocab-archive__word">Anxiety</strong>
                            <span class="vocab-archive__translation">— тревога, беспокойство</span>
                        </div>
                        <div class="vocab-archive__item">
                            <strong class="vocab-archive__word">To delayed</strong>
                            <span class="vocab-archive__translation">— задерживать (рейс)</span>
                        </div>
                        <div class="vocab-archive__item">
                            <strong class="vocab-archive__word">In advance</strong>
                            <span class="vocab-archive__translation">— заранее, заблаговременно</span>
                        </div>
                        <div class="vocab-archive__item">
                            <strong class="vocab-archive__word">Reasonable</strong>
                            <span class="vocab-archive__translation">— разумный, приемлемый</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

            <!-- Задание 3: Письменная работа (Вместо PDF) -->
            <div class="homework__task-block">
                <div class="homework__task-meta">
                    <span class="homework__task-tag">Writing Practice</span>
                </div>
                <h5 class="homework__task-title">Your Story: "An Unexpected Travel Experience"</h5>
                <p class="homework__task-desc">Write a short paragraph (80–120 words) about a time you had a problem
                    while travelling. Use past tenses (Past Simple / Past Continuous).
                </p>
    
                <textarea class="homework__textarea" placeholder="Last year, while I was travelling to..."></textarea>
            </div>

            <button class="homework__submit-btn" id="submitHomeworkBtn">Submit Homework to Teacher</button>
        </div>
    </section>
   `
}
