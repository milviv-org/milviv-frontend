import type { LocationQueryRaw } from 'vue-router'

const HOME = '/'

/** Параметры страницы входа: куда вернуть пользователя. Главная открывается и без подсказки. */
export function returnQuery(address: string): LocationQueryRaw {
  return address === HOME ? {} : { returnTo: address }
}

/**
 * Куда перейти после входа. Ссылку на страницу входа мог прислать кто угодно, поэтому чужой адрес
 * заменяем главной, а из своего берём только путь и параметры.
 */
export function returnAddress(returnTo: unknown, origin: string = location.origin): string {
  if (typeof returnTo !== 'string' || !URL.canParse(returnTo, origin)) return HOME

  const url = new URL(returnTo, origin)
  if (url.origin !== origin) return HOME
  // `//evil.ru` в начале пути браузер поймёт как другой сайт.
  return `/${url.pathname.replace(/^\/+/, '')}${url.search}`
}
