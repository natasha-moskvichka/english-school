const SPRITE_URL = `${import.meta.env.BASE_URL}fonts/sprite.svg`;

export function renderIcon(name, size = 20, className = '') {
    return `
    <svg width="${size}" height="${size}" class="${className}" aria-hidden="true">
      <use href="${SPRITE_URL}#${name}"></use>
    </svg>
  `;
}
