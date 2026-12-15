const SPRITE_URL = `${import.meta.env.BASE_URL}fonts/sprite.svg`;

export function renderIcon(name, size = 20, className = '') {
    return `
    <svg width="${size}" height="${size}" class="${className}" aria-hidden="true">
      <use href="${SPRITE_URL}#${name}"></use>
    </svg>
  `;
}

export function renderLoader(text = 'Загрузка данных...') {
    return `
        <div class="loader-box">
            <span class="loader-box__spinner"></span>
            <span class="loader-box__text">${text}</span>
        </div>
    `;
}
