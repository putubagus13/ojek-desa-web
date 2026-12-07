import { changedValues, fieldName, groupSchema, type Setting } from './settings.rules';

const setting = (key: string, value: Setting['value']): Setting => ({
  key,
  value,
  group: 'dispatch',
  unit: null,
  description: '',
});

const items = [setting('dispatch.windowSec', 30), setting('service.openAt', '05:30')];

describe('fieldName', () => {
  it('menghilangkan titik, yang oleh react-hook-form dibaca sebagai objek bersarang', () => {
    expect(fieldName('dispatch.windowSec')).toBe('dispatch__windowSec');
  });
});

describe('groupSchema', () => {
  it('membaca angka sebagai angka dan teks apa adanya', () => {
    const parsed = groupSchema(items).parse({
      dispatch__windowSec: '45',
      service__openAt: '06:00',
    });

    expect(parsed).toEqual({ dispatch__windowSec: 45, service__openAt: '06:00' });
  });

  it.each(['', '4,5', '-1', 'tiga'])('menolak angka "%s"', (text) => {
    const result = groupSchema(items).safeParse({
      dispatch__windowSec: text,
      service__openAt: '06:00',
    });

    expect(result.success).toBe(false);
  });
});

describe('changedValues', () => {
  it('hanya mengirim yang berubah, dengan kunci aslinya', () => {
    const values = { dispatch__windowSec: 45, service__openAt: '05:30' };

    expect(changedValues(items, values)).toEqual({ 'dispatch.windowSec': 45 });
  });
});
