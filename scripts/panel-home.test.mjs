import { expect, test } from 'bun:test';
import { normalizePageHero } from '../src/lib/public/page-heroes';
import { activeHeroSlides, orderedSlides, slideSeconds } from '../src/lib/public/hero-slides';
import { panelReturnPath, getPanelHost, getPanelUrl } from '../src/lib/panel-url';

test('the existing homepage photos become editable and stay deleted or reordered on save', () => {
  const original = { type: 'slider', slides: [{ mediaUrl: '/one.jpg' }, { mediaUrl: '/two.jpg' }] };
  const hero = normalizePageHero(original, 'home');
  expect(hero.slides).toHaveLength(4);
  expect(hero.autoplay).toBe(true);
  expect(hero.intervalSeconds).toBe(7);
  expect(normalizePageHero(original, 'about').slides).toHaveLength(2);
  const saved = normalizePageHero({
    ...hero,
    autoplay: false,
    intervalSeconds: 12,
    slides: orderedSlides([hero.slides[3], {...hero.slides[1], isActive:false}, hero.slides[2]])
  }, 'home');
  expect(saved.slides).toHaveLength(3);
  expect(activeHeroSlides(saved.slides).map(s => s.mediaUrl)).toEqual(['/two.jpg','/one.jpg']);
  expect(saved.autoplay).toBe(false);
  expect(saved.intervalSeconds).toBe(12);
  expect(slideSeconds(1)).toBe(3);
  expect(slideSeconds(60)).toBe(30);
});

test('panel host and return URLs keep staff within the panel', () => {
  expect(getPanelHost()).toBe('panel.mecoventures.com');
  expect(getPanelUrl()).toBe('https://panel.mecoventures.com');
  expect(panelReturnPath('/panel/settings/heroes')).toBe('/panel/settings/heroes');
  expect(panelReturnPath('/panel/login/reset-password')).toBe('/panel/login/reset-password');
  expect(panelReturnPath('//example.org')).toBe('/panel');
  expect(panelReturnPath('/panel/../contact')).toBe('/panel');
});
